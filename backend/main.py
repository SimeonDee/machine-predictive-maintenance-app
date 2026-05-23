import os
import re
import json
import numpy as np
from contextlib import asynccontextmanager
from typing import List, Optional

import joblib
import tensorflow as tf
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, field_validator
from scipy.stats import kurtosis as scipy_kurtosis

from database import init_db, save_prediction, get_history

# ---------------------------------------------------------------------------
# Paths (relative to project root — run from project root or backend/)
# ---------------------------------------------------------------------------
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "models")
REGISTRY_PATH = os.path.join(MODELS_DIR, "registry.json")

# ---------------------------------------------------------------------------
# Global model references + active version tracking
# ---------------------------------------------------------------------------
lstm_model = None
rf_model = None
iso_model = None
scaler = None
active_version: str = "v2"

# ---------------------------------------------------------------------------
# Version validation helper
# ---------------------------------------------------------------------------
VERSION_PATTERN = re.compile(r"^[a-zA-Z0-9_]+$")


def _validate_version(version: str) -> str:
    """Sanitize version string to prevent path traversal."""
    if not VERSION_PATTERN.match(version):
        raise HTTPException(
            status_code=400,
            detail="Invalid version format. Only alphanumeric and underscore allowed.",
        )
    return version


# ---------------------------------------------------------------------------
# Registry helpers
# ---------------------------------------------------------------------------


def _read_registry() -> dict:
    if not os.path.exists(REGISTRY_PATH):
        raise HTTPException(status_code=404, detail="registry.json not found")
    with open(REGISTRY_PATH, "r") as f:
        return json.load(f)


def _write_registry(registry: dict):
    with open(REGISTRY_PATH, "w") as f:
        json.dump(registry, f, indent=2)


def _get_active_version() -> str:
    registry = _read_registry()
    for v in registry.get("versions", []):
        if v.get("is_active"):
            return v["version"]
    # Fallback: last version
    versions = registry.get("versions", [])
    return versions[-1]["version"] if versions else "v1"


# ---------------------------------------------------------------------------
# Model loading
# ---------------------------------------------------------------------------


def _load_models_for_version(version: str):
    """Load all models from models/{version}/ directory."""
    global lstm_model, rf_model, iso_model, scaler, active_version
    version = _validate_version(version)
    version_dir = os.path.join(MODELS_DIR, version)
    if not os.path.isdir(version_dir):
        raise HTTPException(
            status_code=404, detail=f"Model version '{version}' directory not found"
        )

    lstm_model = tf.keras.models.load_model(
        os.path.join(version_dir, "lstm_rul_model.keras")
    )
    rf_model = joblib.load(os.path.join(version_dir, "rf_health_model.joblib"))
    iso_model = joblib.load(os.path.join(version_dir, "isolation_forest_model.joblib"))
    scaler = joblib.load(os.path.join(version_dir, "scaler.joblib"))
    active_version = version


def _get_temp_models(version: str):
    """Load models for a specific version without changing global state. Returns (lstm, rf, iso, sc)."""
    version = _validate_version(version)
    version_dir = os.path.join(MODELS_DIR, version)
    if not os.path.isdir(version_dir):
        raise HTTPException(
            status_code=404, detail=f"Model version '{version}' directory not found"
        )

    lstm = tf.keras.models.load_model(os.path.join(version_dir, "lstm_rul_model.keras"))
    rf = joblib.load(os.path.join(version_dir, "rf_health_model.joblib"))
    iso = joblib.load(os.path.join(version_dir, "isolation_forest_model.joblib"))
    sc = joblib.load(os.path.join(version_dir, "scaler.joblib"))
    return lstm, rf, iso, sc


# ---------------------------------------------------------------------------
# Lifespan — load active models at startup
# ---------------------------------------------------------------------------


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    version = _get_active_version()
    _load_models_for_version(version)
    yield


# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------
app = FastAPI(
    title="Predictive Maintenance API",
    description="Inference API for NASA C-MAPSS turbofan engine degradation models",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Request / Response schemas
# ---------------------------------------------------------------------------


class SensorInput(BaseModel):
    sensor_readings: List[List[float]]

    @field_validator("sensor_readings")
    @classmethod
    def validate_readings(cls, v):
        if len(v) < 5:
            raise ValueError(
                "Need at least 5 timesteps for rolling feature computation (window=5)"
            )
        if len(v) > 30:
            raise ValueError("Maximum 30 timesteps allowed")
        for i, row in enumerate(v):
            if len(row) != 16:
                raise ValueError(
                    f"Timestep {i} has {len(row)} values; expected 16 "
                    "(14 sensors + 2 op_settings)"
                )
        return v


class RULResponse(BaseModel):
    rul: float
    unit: str = "cycles"
    model_version: str = ""


class HealthResponse(BaseModel):
    status: str
    confidence: float
    model_version: str = ""


class AnomalyResponse(BaseModel):
    is_anomaly: bool
    score: float
    model_version: str = ""


# ---------------------------------------------------------------------------
# Feature engineering helper — mirrors preprocessing notebook logic
# ---------------------------------------------------------------------------

SENSOR_INDICES = list(range(14))  # first 14 cols = sensors
WINDOW = 5


def _compute_rolling_features(raw: np.ndarray) -> np.ndarray:
    """
    raw shape: (timesteps, 16)  →  14 sensors + 2 op_settings
    Returns: (timesteps, 58)  →  16 raw + 42 rolling (std, rms, kurtosis per sensor)
    """
    n_steps = raw.shape[0]
    sensors = raw[:, SENSOR_INDICES]  # (T, 14)
    rolling_std = np.zeros_like(sensors)
    rolling_rms = np.zeros_like(sensors)
    rolling_kurt = np.zeros_like(sensors)

    for t in range(n_steps):
        start = max(0, t - WINDOW + 1)
        window_data = sensors[start : t + 1]
        rolling_std[t] = np.std(window_data, axis=0, ddof=0)
        rolling_rms[t] = np.sqrt(np.mean(window_data**2, axis=0))
        if window_data.shape[0] >= 4:
            rolling_kurt[t] = scipy_kurtosis(
                window_data, axis=0, fisher=True, bias=False
            )
        else:
            rolling_kurt[t] = 0.0

    features = np.hstack([raw, rolling_std, rolling_rms, rolling_kurt])  # (T, 58)
    return features


def _prepare_input(sensor_readings: List[List[float]], sc=None) -> np.ndarray:
    """
    Process raw 16-value timesteps → scaled 58-feature sequence of length 30.
    Returns array of shape (1, 30, 58) ready for LSTM.
    """
    use_scaler = sc if sc is not None else scaler
    raw = np.array(sensor_readings, dtype=np.float64)  # (T, 16)
    features = _compute_rolling_features(raw)  # (T, 58)
    features = use_scaler.transform(features)  # scale each row

    # Pad or trim to exactly 30 timesteps
    n = features.shape[0]
    if n < 30:
        pad = np.zeros((30 - n, 58))
        features = np.vstack([pad, features])
    else:
        features = features[-30:]

    return features.reshape(1, 30, 58)


def _resolve_models(model_version: Optional[str]):
    """Return (lstm, rf, iso, sc, version_tag) for the requested version."""
    if model_version and model_version != active_version:
        v = _validate_version(model_version)
        lstm, rf, iso, sc = _get_temp_models(v)
        return lstm, rf, iso, sc, v
    return lstm_model, rf_model, iso_model, scaler, active_version


def _prepare_tree_features(X_seq: np.ndarray) -> np.ndarray:
    """
    Prepare features for tree-based models from the (1, 30, 58) sequence.
    v1 models expect 58 features (last timestep only).
    v2 models expect 174 features (last_step + window_mean + window_std).
    Returns (1, 174) to cover both — v1 RF just ignores extra columns harmlessly?
    No — we must match the training shape. We always compute 174 and let the model use what it needs.
    """
    last_step = X_seq[0, -1, :].reshape(1, -1)       # (1, 58)
    window_mean = X_seq[0].mean(axis=0).reshape(1, -1)  # (1, 58)
    window_std = X_seq[0].std(axis=0).reshape(1, -1)    # (1, 58)
    enhanced = np.hstack([last_step, window_mean, window_std])  # (1, 174)
    return enhanced, last_step


# ---------------------------------------------------------------------------
# Prediction Endpoints
# ---------------------------------------------------------------------------


@app.post("/predict/rul", response_model=RULResponse)
async def predict_rul(
    body: SensorInput,
    model_version: Optional[str] = Query(
        default=None, description="Model version to use"
    ),
):
    lstm, rf, iso, sc, ver = _resolve_models(model_version)
    X = _prepare_input(body.sensor_readings, sc)
    pred = float(lstm.predict(X, verbose=0)[0, 0])
    rul_value = max(0.0, round(pred, 2))

    save_prediction(
        endpoint="/predict/rul",
        input_summary=f"{len(body.sensor_readings)} timesteps",
        rul_prediction=rul_value,
        model_version=ver,
    )
    return RULResponse(rul=rul_value, model_version=ver)


HEALTH_LABELS = ["Healthy", "Warning", "Critical"]


@app.post("/predict/health", response_model=HealthResponse)
async def predict_health(
    body: SensorInput,
    model_version: Optional[str] = Query(
        default=None, description="Model version to use"
    ),
):
    lstm, rf, iso, sc, ver = _resolve_models(model_version)
    X = _prepare_input(body.sensor_readings, sc)
    enhanced, last_step = _prepare_tree_features(X)

    # Use enhanced (174) or last_step (58) based on what the model expects
    try:
        n_expected = rf.n_features_in_
    except AttributeError:
        n_expected = 58
    tree_input = enhanced if n_expected > 58 else last_step

    pred = rf.predict(tree_input)[0]
    proba = rf.predict_proba(tree_input)[0]
    confidence = float(round(np.max(proba), 4))
    status = HEALTH_LABELS[int(pred)]

    save_prediction(
        endpoint="/predict/health",
        input_summary=f"{len(body.sensor_readings)} timesteps",
        health_status=status,
        health_confidence=confidence,
        model_version=ver,
    )
    return HealthResponse(status=status, confidence=confidence, model_version=ver)


@app.post("/detect/anomaly", response_model=AnomalyResponse)
async def detect_anomaly(
    body: SensorInput,
    model_version: Optional[str] = Query(
        default=None, description="Model version to use"
    ),
):
    lstm, rf, iso, sc, ver = _resolve_models(model_version)
    X = _prepare_input(body.sensor_readings, sc)
    enhanced, last_step = _prepare_tree_features(X)

    # Use enhanced (174) or last_step (58) based on what the model expects
    try:
        n_expected = iso.n_features_in_
    except AttributeError:
        n_expected = 58
    tree_input = enhanced if n_expected > 58 else last_step

    pred = iso.predict(tree_input)[0]  # 1 = normal, -1 = anomaly
    score = float(round(iso.decision_function(tree_input)[0], 4))
    is_anomaly = bool(pred == -1)

    save_prediction(
        endpoint="/detect/anomaly",
        input_summary=f"{len(body.sensor_readings)} timesteps",
        anomaly_flag=is_anomaly,
        anomaly_score=score,
        model_version=ver,
    )
    return AnomalyResponse(is_anomaly=is_anomaly, score=score, model_version=ver)


# ---------------------------------------------------------------------------
# History
# ---------------------------------------------------------------------------


@app.get("/history")
async def prediction_history(limit: int = Query(default=100, ge=1, le=1000)):
    return get_history(limit)


# ---------------------------------------------------------------------------
# Model Registry & Versioning Endpoints
# ---------------------------------------------------------------------------


@app.get("/model/versions")
async def model_versions():
    """Return full registry from models/registry.json."""
    return _read_registry()


@app.get("/model/active")
async def model_active():
    """Return currently active model version info."""
    registry = _read_registry()
    for v in registry.get("versions", []):
        if v.get("is_active"):
            return v
    raise HTTPException(status_code=404, detail="No active version found")


@app.put("/model/active/{version}")
async def set_active_version(version: str):
    """Switch the active model version — updates registry.json and reloads models."""
    version = _validate_version(version)
    registry = _read_registry()

    # Verify version exists in registry
    found = False
    for v in registry.get("versions", []):
        if v["version"] == version:
            found = True
            break
    if not found:
        raise HTTPException(
            status_code=404, detail=f"Version '{version}' not in registry"
        )

    # Verify model directory exists
    version_dir = os.path.join(MODELS_DIR, version)
    if not os.path.isdir(version_dir):
        raise HTTPException(
            status_code=404, detail=f"Model directory '{version}' not found"
        )

    # Update is_active flags
    for v in registry["versions"]:
        v["is_active"] = v["version"] == version
    _write_registry(registry)

    # Hot-swap: reload models
    _load_models_for_version(version)

    return {
        "message": f"Active version switched to {version}",
        "active_version": version,
    }


@app.get("/model/compare")
async def model_compare():
    """Return metrics for ALL versions for comparison charts."""
    registry = _read_registry()
    result = []
    for v in registry.get("versions", []):
        ver = v["version"]
        metrics_path = os.path.join(MODELS_DIR, ver, "metrics.json")
        metrics = None
        if os.path.exists(metrics_path):
            with open(metrics_path, "r") as f:
                metrics = json.load(f)
        result.append(
            {
                "version": ver,
                "name": v.get("name", ""),
                "description": v.get("description", ""),
                "date": v.get("date", ""),
                "is_active": v.get("is_active", False),
                "metrics": metrics,
            }
        )
    return result


@app.get("/model/metrics")
async def model_metrics():
    """Metrics for the active version."""
    metrics_path = os.path.join(MODELS_DIR, active_version, "metrics.json")
    if not os.path.exists(metrics_path):
        raise HTTPException(
            status_code=404, detail="metrics.json not found for active version"
        )
    with open(metrics_path, "r") as f:
        return json.load(f)


@app.get("/model/metrics/{version}")
async def model_metrics_version(version: str):
    """Metrics for a specific version."""
    version = _validate_version(version)
    metrics_path = os.path.join(MODELS_DIR, version, "metrics.json")
    if not os.path.exists(metrics_path):
        raise HTTPException(
            status_code=404, detail=f"metrics.json not found for version '{version}'"
        )
    with open(metrics_path, "r") as f:
        return json.load(f)


@app.get("/model/training-history")
async def training_history():
    """Training history for the active version."""
    history_path = os.path.join(MODELS_DIR, active_version, "training_history.json")
    if not os.path.exists(history_path):
        raise HTTPException(
            status_code=404, detail="training_history.json not found for active version"
        )
    with open(history_path, "r") as f:
        return json.load(f)


@app.get("/model/training-history/{version}")
async def training_history_version(version: str):
    """Training history for a specific version."""
    version = _validate_version(version)
    history_path = os.path.join(MODELS_DIR, version, "training_history.json")
    if not os.path.exists(history_path):
        raise HTTPException(
            status_code=404,
            detail=f"training_history.json not found for version '{version}'",
        )
    with open(history_path, "r") as f:
        return json.load(f)


@app.get("/model/plots/{plot_name}")
async def get_plot(plot_name: str):
    """Serve plot from active version's plots/ directory."""
    if "/" in plot_name or "\\" in plot_name or ".." in plot_name:
        raise HTTPException(status_code=400, detail="Invalid plot name")
    path = os.path.join(MODELS_DIR, active_version, "plots", plot_name)
    if not os.path.isfile(path):
        raise HTTPException(status_code=404, detail=f"Plot '{plot_name}' not found")
    return FileResponse(path)


@app.get("/model/plots/{version}/{plot_name}")
async def get_plot_version(version: str, plot_name: str):
    """Serve plot from a specific version's plots/ directory."""
    version = _validate_version(version)
    if "/" in plot_name or "\\" in plot_name or ".." in plot_name:
        raise HTTPException(status_code=400, detail="Invalid plot name")
    path = os.path.join(MODELS_DIR, version, "plots", plot_name)
    if not os.path.isfile(path):
        raise HTTPException(
            status_code=404,
            detail=f"Plot '{plot_name}' not found for version '{version}'",
        )
    return FileResponse(path)


# ---------------------------------------------------------------------------
# Health Check
# ---------------------------------------------------------------------------


@app.get("/health")
async def health_check():
    return {"status": "ok", "active_model_version": active_version}
