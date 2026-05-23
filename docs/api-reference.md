# API Reference

> Complete reference for all REST API endpoints exposed by the Predictive Maintenance backend.

**Base URL**: `http://localhost:8000`

---

## Table of Contents

- [Health Check](#health-check)
- [Prediction Endpoints](#prediction-endpoints)
  - [Predict RUL](#predict-rul)
  - [Predict Health Status](#predict-health-status)
  - [Detect Anomaly](#detect-anomaly)
- [History](#prediction-history)
- [Model Management](#model-management)
  - [List Model Versions](#list-model-versions)
  - [Get Active Model](#get-active-model)
  - [Set Active Model](#set-active-model)
  - [Compare Models](#compare-models)
  - [Get Metrics](#get-metrics)
  - [Get Training History](#get-training-history)
  - [Get Plot Image](#get-plot-image)
- [Request/Response Schemas](#requestresponse-schemas)
- [Error Handling](#error-handling)

---

## Health Check

### `GET /health`

Returns the API status and currently active model version.

**Response** `200 OK`

```json
{
  "status": "ok",
  "active_model_version": "v2"
}
```

---

## Prediction Endpoints

All prediction endpoints accept the same request body and support an optional `model_version` query parameter to override the active model.

### Request Body Schema: `SensorInput`

```json
{
  "sensor_readings": [
    [0.0023, 0.0003, 641.82, 1589.70, 1400.60, 554.36, 2388.06, 9046.19, 47.47, 521.66, 2388.02, 8138.62, 8.4195, 392.0, 39.06, 23.419],
    // ... more timesteps (5–30 rows, each with exactly 16 values)
  ]
}
```

**Validation Rules**:
- Minimum **5 timesteps** (rows) required for rolling feature computation
- Maximum **30 timesteps** allowed
- Each timestep must have exactly **16 values**: 14 sensor readings + 2 operational settings

**Sensor Field Order** (per timestep):

| Index | Field | Description |
|-------|-------|-------------|
| 0 | `sensor_2` | Total temperature at LPC outlet (°R) |
| 1 | `sensor_3` | Total temperature at HPC outlet (°R) |
| 2 | `sensor_4` | Total temperature at LPT outlet (°R) |
| 3 | `sensor_7` | Total pressure at HPC outlet (psia) |
| 4 | `sensor_8` | Physical fan speed (rpm) |
| 5 | `sensor_9` | Physical core speed (rpm) |
| 6 | `sensor_11` | Static pressure at HPC outlet (psia) |
| 7 | `sensor_12` | Ratio of fuel flow to Ps30 |
| 8 | `sensor_13` | Corrected fan speed (rpm) |
| 9 | `sensor_14` | Corrected core speed (rpm) |
| 10 | `sensor_15` | Bypass ratio |
| 11 | `sensor_17` | Bleed enthalpy |
| 12 | `sensor_20` | HPT coolant bleed (lbm/s) |
| 13 | `sensor_21` | LPT coolant bleed (lbm/s) |
| 14 | `op_setting_1` | Operational setting 1 |
| 15 | `op_setting_2` | Operational setting 2 |

---

### Predict RUL

### `POST /predict/rul`

Predicts the Remaining Useful Life (cycles until failure).

**Query Parameters**:

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `model_version` | string | No | Model version to use (e.g., `v1`, `v2`). Defaults to active version. |

**Response** `200 OK`

```json
{
  "rul": 85.42,
  "unit": "cycles",
  "model_version": "v2"
}
```

---

### Predict Health Status

### `POST /predict/health`

Classifies the equipment health status.

**Query Parameters**: Same as Predict RUL.

**Response** `200 OK`

```json
{
  "status": "Healthy",
  "confidence": 0.9234,
  "model_version": "v2"
}
```

| Status | Description |
|--------|-------------|
| `Healthy` | Equipment in good condition (RUL > threshold) |
| `Warning` | Degradation detected, schedule maintenance |
| `Critical` | Imminent failure, urgent action required |

---

### Detect Anomaly

### `POST /detect/anomaly`

Detects anomalous sensor patterns using Isolation Forest.

**Query Parameters**: Same as Predict RUL.

**Response** `200 OK`

```json
{
  "is_anomaly": false,
  "score": 0.1523,
  "model_version": "v2"
}
```

| Field | Description |
|-------|-------------|
| `is_anomaly` | `true` if sensor readings are anomalous |
| `score` | Isolation Forest decision function score (higher = more normal) |

---

## Prediction History

### `GET /history`

Returns past prediction records stored in the SQLite database.

**Query Parameters**:

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `limit` | integer | No | 100 | Number of records to return (1–1000) |

**Response** `200 OK`

```json
[
  {
    "id": 42,
    "timestamp": "2026-05-22T15:30:00.000000",
    "endpoint": "/predict/rul",
    "input_summary": "30 timesteps",
    "rul_prediction": 85.42,
    "health_status": null,
    "health_confidence": null,
    "anomaly_flag": null,
    "anomaly_score": null,
    "model_version": "v2"
  }
]
```

---

## Model Management

### List Model Versions

### `GET /model/versions`

Returns the full model registry.

**Response** `200 OK`

```json
{
  "versions": [
    {
      "version": "v1",
      "name": "Baseline",
      "description": "Initial models with default hyperparameters",
      "date": "2026-05-21",
      "metrics": {
        "lstm_mae": 10.346,
        "lstm_rmse": 13.9756,
        "rf_accuracy": 0.6641,
        "rf_f1": 0.6665
      },
      "is_active": false
    },
    {
      "version": "v2",
      "name": "Improved",
      "description": "XGBoost + BiLSTM + re-derived health labels",
      "date": "2026-05-22",
      "metrics": {
        "lstm_mae": 5.525,
        "lstm_rmse": 8.4148,
        "rf_accuracy": 0.9161,
        "rf_f1": 0.9153
      },
      "is_active": true
    }
  ]
}
```

---

### Get Active Model

### `GET /model/active`

Returns metadata for the currently active model version.

**Response** `200 OK` — Same schema as a single version entry from the registry.

---

### Set Active Model

### `PUT /model/active/{version}`

Switches the active model version. This updates `registry.json` and hot-reloads all model artifacts in memory.

**Path Parameters**:

| Parameter | Type | Description |
|-----------|------|-------------|
| `version` | string | Version identifier (e.g., `v1`, `v2`). Alphanumeric + underscore only. |

**Response** `200 OK`

```json
{
  "message": "Active version switched to v2",
  "active_version": "v2"
}
```

**Error Responses**:
- `400` — Invalid version format
- `404` — Version not found in registry or model directory missing

---

### Compare Models

### `GET /model/compare`

Returns metrics for all registered versions for side-by-side comparison.

**Response** `200 OK`

```json
[
  {
    "version": "v1",
    "name": "Baseline",
    "description": "...",
    "date": "2026-05-21",
    "is_active": false,
    "metrics": {
      "lstm_rul": { "mae": 10.346, "rmse": 13.9756 },
      "random_forest_health": { "accuracy": 0.6641, "f1_weighted": 0.6665, "classification_report": {} },
      "isolation_forest": { "anomaly_ratio": 0.0207, "n_anomalies": 211, "n_normal": 9985 }
    }
  }
]
```

---

### Get Metrics

### `GET /model/metrics`

Returns evaluation metrics for the **active** model version.

### `GET /model/metrics/{version}`

Returns evaluation metrics for a **specific** version.

**Response** `200 OK`

```json
{
  "lstm_rul": { "mae": 5.525, "rmse": 8.4148 },
  "random_forest_health": {
    "accuracy": 0.9161,
    "f1_weighted": 0.9153,
    "classification_report": {
      "Healthy": { "precision": 0.73, "recall": 0.65, "f1-score": 0.69, "support": 5132 },
      "Warning": { "precision": 0.58, "recall": 0.69, "f1-score": 0.63, "support": 4178 },
      "Critical": { "precision": 0.85, "recall": 0.59, "f1-score": 0.70, "support": 886 }
    }
  },
  "isolation_forest": { "anomaly_ratio": 0.0207, "n_anomalies": 211, "n_normal": 9985 }
}
```

---

### Get Training History

### `GET /model/training-history`

Returns epoch-level training/validation loss for the **active** version.

### `GET /model/training-history/{version}`

Returns training history for a **specific** version.

**Response** `200 OK`

```json
{
  "loss": [3420.72, 1754.78, 1149.57, ...],
  "val_loss": [1794.48, 1765.83, 412.79, ...]
}
```

---

### Get Plot Image

### `GET /model/plots/{plot_name}`

Serves a plot image (PNG) from the **active** version's `plots/` directory.

### `GET /model/plots/{version}/{plot_name}`

Serves a plot image from a **specific** version.

**Available Plots**:
- `lstm_training_loss.png`
- `rf_confusion_matrix.png`
- `isolation_forest_results.png`
- `feature_importance.png`

**Response**: `200 OK` with `image/png` content type.

---

## Request/Response Schemas

### Input Schemas

| Schema | Fields | Used By |
|--------|--------|---------|
| `SensorInput` | `sensor_readings: List[List[float]]` | All prediction endpoints |

### Output Schemas

| Schema | Fields |
|--------|--------|
| `RULResponse` | `rul`, `unit`, `model_version` |
| `HealthResponse` | `status`, `confidence`, `model_version` |
| `AnomalyResponse` | `is_anomaly`, `score`, `model_version` |

---

## Error Handling

All errors return a JSON body with a `detail` field.

| Status Code | Scenario |
|-------------|----------|
| `400` | Invalid version format, invalid plot name |
| `404` | Model version not found, metrics file missing, plot not found |
| `422` | Validation error (wrong number of timesteps, wrong feature count) |
| `500` | Internal server error |

**Example Error Response**:

```json
{
  "detail": "Timestep 0 has 14 values; expected 16 (14 sensors + 2 op_settings)"
}
```

---

## Interactive API Docs

FastAPI provides auto-generated interactive documentation:

- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`
