# Model Documentation

> Detailed documentation of all machine learning models, training procedures, versioning, and evaluation metrics.

## Table of Contents

- [Model Overview](#model-overview)
- [Model 1: LSTM — RUL Prediction](#model-1-lstm--rul-prediction)
- [Model 2: Random Forest — Health Classification](#model-2-random-forest--health-classification)
- [Model 3: Isolation Forest — Anomaly Detection](#model-3-isolation-forest--anomaly-detection)
- [Model Versioning](#model-versioning)
- [Version Comparison](#version-comparison)
- [Model Artifacts](#model-artifacts)
- [Retraining Guide](#retraining-guide)

---

## Model Overview

The system uses three complementary models to provide a comprehensive equipment health assessment:

```
Sensor Data ──► LSTM ──────────► RUL (cycles remaining)
            ──► Random Forest ──► Health Status (Healthy/Warning/Critical)
            ──► Isolation Forest ► Anomaly Detection (Normal/Anomalous)
```

| Model | Type | Task | Framework |
|-------|------|------|-----------|
| LSTM | Supervised Deep Learning | RUL Regression | TensorFlow/Keras |
| Random Forest | Supervised Ensemble | Health Classification | scikit-learn |
| Isolation Forest | Unsupervised | Anomaly Detection | scikit-learn |

---

## Model 1: LSTM — RUL Prediction

### Architecture

The LSTM (Long Short-Term Memory) network processes temporal sensor sequences to predict the Remaining Useful Life.

**v1 Architecture**:
- LSTM layer: 64 units, input shape (30, 58)
- Dense output: 1 unit (linear activation)
- Optimizer: Adam
- Loss: Mean Squared Error (MSE)
- Epochs: 20

**v2 Architecture**:
- Bidirectional LSTM with enhanced architecture
- RUL clipped at 100 cycles (vs 125 in v1)

### Input/Output

- **Input**: (1, 30, 58) — 30 timesteps of 58 scaled features
- **Output**: Scalar float — predicted RUL in cycles

### Evaluation Metrics

| Metric | v1 | v2 | Improvement |
|--------|----|----|-------------|
| MAE | 10.346 | 5.525 | -46.6% |
| RMSE | 13.976 | 8.415 | -39.8% |

### Training Details

- **Training samples**: 17,731 sequences
- **Test samples**: 10,196 sequences
- **RUL clipping**: Applied to cap max RUL (prevents overweighting early degradation)
- **Early stopping**: Monitored val_loss

---

## Model 2: Random Forest — Health Classification

### Architecture

A Random Forest classifier categorizes equipment into three health states based on engineered features.

**v1**: 100 trees, trained on last-timestep features (58 features)

**v2**: Enhanced feature set with window statistics (174 features):
- Last timestep values (58)
- Window mean across 30 timesteps (58)
- Window standard deviation across 30 timesteps (58)

### Health Categories

| Label | Index | v1 Threshold | v2 Threshold |
|-------|-------|-------------|-------------|
| Healthy | 0 | RUL > 125 | RUL > 80 |
| Warning | 1 | 50 < RUL ≤ 125 | 30 < RUL ≤ 80 |
| Critical | 2 | RUL ≤ 50 | RUL ≤ 30 |

### Evaluation Metrics

| Metric | v1 | v2 | Improvement |
|--------|----|----|-------------|
| Accuracy | 66.4% | 91.6% | +37.9% |
| F1 Score (weighted) | 66.7% | 91.5% | +37.3% |

### v1 Classification Report

| Class | Precision | Recall | F1-Score | Support |
|-------|-----------|--------|----------|---------|
| Healthy | 73.1% | 65.5% | 69.1% | 5,132 |
| Warning | 58.0% | 69.2% | 63.1% | 4,178 |
| Critical | 84.8% | 59.0% | 69.6% | 886 |

---

## Model 3: Isolation Forest — Anomaly Detection

### Architecture

An unsupervised Isolation Forest algorithm detects novel failure patterns that weren't in the training data.

- **Algorithm**: Isolation Forest (scikit-learn)
- **Contamination**: 0.1 (expected proportion of anomalies)
- **Feature input**: Same as Random Forest (58 or 174 features depending on version)

### Output

- **Prediction**: 1 (normal) or -1 (anomaly)
- **Decision score**: Higher values indicate more normal patterns

### Evaluation Metrics

| Metric | v1 | v2 |
|--------|----|----|
| Anomaly Ratio | 2.07% | varies |
| Anomalies Detected | 211 | varies |
| Normal Samples | 9,985 | varies |

---

## Model Versioning

Models are stored in versioned directories under `models/`:

```
models/
├── v1/                              # Baseline
│   ├── lstm_rul_model.keras
│   ├── rf_health_model.joblib
│   ├── isolation_forest_model.joblib
│   ├── scaler.joblib
│   ├── metrics.json
│   ├── training_history.json
│   └── plots/
├── v2/                              # Improved
│   ├── lstm_rul_model.keras
│   ├── rf_health_model.joblib
│   ├── isolation_forest_model.joblib
│   ├── scaler.joblib
│   ├── metrics.json
│   ├── training_history.json
│   ├── rul_clip.json
│   └── plots/
└── registry.json                    # Version metadata
```

### Registry Schema (`registry.json`)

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
    }
  ]
}
```

### Version Switching

The active model version can be switched at runtime via the API:

```bash
curl -X PUT http://localhost:8000/model/active/v2
```

This performs a **hot-swap**: all model artifacts are reloaded from the new version's directory without restarting the server.

---

## Version Comparison

### v1 — Baseline

| Property | Value |
|----------|-------|
| **Name** | Baseline |
| **Date** | 2026-05-21 |
| **LSTM** | 64-unit LSTM, RUL clipped at 125 |
| **RF Features** | Last timestep only (58 features) |
| **Health Thresholds** | Healthy > 125, Warning > 50, Critical ≤ 50 |
| **LSTM MAE** | 10.346 |
| **RF Accuracy** | 66.4% |

### v2 — Improved

| Property | Value |
|----------|-------|
| **Name** | Improved |
| **Date** | 2026-05-22 |
| **LSTM** | BiLSTM, RUL clipped at 100 |
| **RF Features** | Enhanced: last_step + window_mean + window_std (174 features) |
| **Health Thresholds** | Healthy > 80, Warning > 30, Critical ≤ 30 |
| **LSTM MAE** | 5.525 |
| **RF Accuracy** | 91.6% |

### Improvement Summary

| Metric | v1 → v2 | Change |
|--------|---------|--------|
| LSTM MAE | 10.35 → 5.53 | **-46.6%** |
| LSTM RMSE | 13.98 → 8.41 | **-39.8%** |
| RF Accuracy | 66.4% → 91.6% | **+37.9%** |
| RF F1 Score | 66.7% → 91.5% | **+37.3%** |

---

## Model Artifacts

Each version directory contains:

| File | Format | Description |
|------|--------|-------------|
| `lstm_rul_model.keras` | Keras SavedModel | LSTM for RUL prediction |
| `rf_health_model.joblib` | joblib pickle | Random Forest classifier |
| `isolation_forest_model.joblib` | joblib pickle | Isolation Forest detector |
| `scaler.joblib` | joblib pickle | Fitted MinMaxScaler (58 features) |
| `metrics.json` | JSON | Evaluation metrics |
| `training_history.json` | JSON | Epoch-level loss values |
| `rul_clip.json` | JSON | RUL clipping threshold (v2 only) |
| `plots/` | PNG images | Visualization plots |

### Available Plots

- `lstm_training_loss.png` — Training and validation loss curves
- `rf_confusion_matrix.png` — Health classification confusion matrix
- `isolation_forest_results.png` — Anomaly detection distribution
- `feature_importance.png` — Top features by Random Forest importance

---

## Retraining Guide

### Training Notebooks

| Notebook | Purpose |
|----------|---------|
| `notebooks/01_data_acquisition.ipynb` | Download and validate raw dataset |
| `notebooks/02_data_preprocessing.ipynb` | Feature engineering and data preparation |
| `notebooks/03_model_training.ipynb` | Train v1 baseline models |
| `notebooks/04_model_improvement.ipynb` | Train v2 improved models |

### Steps to Train a New Version

1. **Prepare data** (if using new data):
   ```bash
   jupyter notebook notebooks/02_data_preprocessing.ipynb
   ```

2. **Train models** using the improvement notebook as a template:
   ```bash
   jupyter notebook notebooks/04_model_improvement.ipynb
   ```

3. **Create version directory**:
   ```bash
   mkdir models/v3
   ```

4. **Save artifacts** to `models/v3/`:
   - `lstm_rul_model.keras`
   - `rf_health_model.joblib`
   - `isolation_forest_model.joblib`
   - `scaler.joblib`
   - `metrics.json`
   - `training_history.json`

5. **Update registry** — add entry to `models/registry.json`:
   ```json
   {
     "version": "v3",
     "name": "Your Version Name",
     "description": "Description of changes",
     "date": "YYYY-MM-DD",
     "metrics": { "lstm_mae": 0.0, "lstm_rmse": 0.0, "rf_accuracy": 0.0, "rf_f1": 0.0 },
     "is_active": false
   }
   ```

6. **Activate via API**:
   ```bash
   curl -X PUT http://localhost:8000/model/active/v3
   ```
