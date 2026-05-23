# Notebooks Guide

> Reference for the Jupyter notebooks that form the ML pipeline.

## Table of Contents

- [Overview](#overview)
- [Notebook 01: Data Acquisition](#notebook-01-data-acquisition)
- [Notebook 02: Data Preprocessing](#notebook-02-data-preprocessing)
- [Notebook 03: Model Training (Baseline)](#notebook-03-model-training-baseline)
- [Notebook 04: Model Improvement](#notebook-04-model-improvement)
- [Running the Notebooks](#running-the-notebooks)

---

## Overview

The ML pipeline is implemented across four sequential Jupyter notebooks. Each notebook builds on the outputs of the previous one.

```
01_data_acquisition.ipynb
        │
        ▼
02_data_preprocessing.ipynb
        │
        ▼
03_model_training.ipynb  ──────► models/v1/
        │
        ▼
04_model_improvement.ipynb ────► models/v2/
```

---

## Notebook 01: Data Acquisition

**File**: `notebooks/01_data_acquisition.ipynb`

**Purpose**: Download and validate the NASA C-MAPSS dataset.

### What It Does

1. Downloads the dataset from Kaggle using `kagglehub`
2. Copies 15 files to `data/raw/`
3. Inspects file shapes and row counts
4. Validates data integrity (non-empty files, correct column counts, RUL counts match test engines)

### Outputs

- `data/raw/train_FD001.txt` through `train_FD004.txt`
- `data/raw/test_FD001.txt` through `test_FD004.txt`
- `data/raw/RUL_FD001.txt` through `RUL_FD004.txt`
- `data/raw/readme.txt`
- `data/dataset_description.md`

### Prerequisites

- Kaggle API credentials configured (`~/.kaggle/kaggle.json`)
- `kagglehub` package installed

---

## Notebook 02: Data Preprocessing

**File**: `notebooks/02_data_preprocessing.ipynb`

**Purpose**: Clean, transform, and prepare the raw data for model training.

### Pipeline Steps

| Step | Description | Output |
|------|-------------|--------|
| 1 | Load raw FD001 data | DataFrames |
| 2 | Derive RUL target | RUL column added |
| 3 | Drop constant sensors | 7 sensors + 1 op_setting removed |
| 4 | Rolling mean smoothing | Noise reduced |
| 5 | Rolling feature engineering | 42 new features (std, RMS, kurtosis) |
| 6 | MinMaxScaler normalization | Features scaled to [0, 1] |
| 7 | Sliding window sequences | (n, 30, 58) arrays |
| 8 | Health label derivation | 3-class labels |
| 9 | Save processed arrays | .npy files |

### Outputs

- `data/processed/X_train.npy` — (17731, 30, 58)
- `data/processed/X_test.npy` — (10196, 30, 58)
- `data/processed/y_train_rul.npy`, `y_test_rul.npy`
- `data/processed/y_train_health.npy`, `y_test_health.npy`
- `data/processed/feature_cols.npy`
- `models/scaler.joblib`

---

## Notebook 03: Model Training (Baseline)

**File**: `notebooks/03_model_training.ipynb`

**Purpose**: Train the v1 baseline models.

### Models Trained

| Model | Architecture | Key Hyperparameters |
|-------|-------------|---------------------|
| **LSTM** | 64-unit LSTM → Dense(1) | RUL clip=125, epochs=20, MSE loss |
| **Random Forest** | 100 trees | Last-timestep features (58 dims) |
| **Isolation Forest** | Default | contamination=0.1 |

### Evaluation Results (v1)

| Metric | Value |
|--------|-------|
| LSTM MAE | 10.346 |
| LSTM RMSE | 13.976 |
| RF Accuracy | 66.4% |
| RF F1 (weighted) | 66.7% |
| IF Anomaly Ratio | 2.07% |

### Outputs

- `models/v1/lstm_rul_model.keras`
- `models/v1/rf_health_model.joblib`
- `models/v1/isolation_forest_model.joblib`
- `models/v1/scaler.joblib`
- `models/v1/metrics.json`
- `models/v1/training_history.json`
- `models/v1/plots/` — Training loss, confusion matrix, anomaly distribution, feature importance

---

## Notebook 04: Model Improvement

**File**: `notebooks/04_model_improvement.ipynb`

**Purpose**: Train improved v2 models with architectural and feature engineering changes.

### Improvements Over v1

| Aspect | v1 | v2 |
|--------|----|----|
| LSTM Architecture | Unidirectional LSTM (64) | Bidirectional LSTM |
| RUL Clipping | 125 cycles | 100 cycles |
| RF Features | Last timestep (58) | Last + mean + std (174) |
| Health Thresholds | Healthy > 125 | Healthy > 80 |
| Health Labels | Derived from v1 thresholds | Re-derived for better class balance |

### Evaluation Results (v2)

| Metric | Value | vs v1 |
|--------|-------|-------|
| LSTM MAE | 5.525 | -46.6% |
| LSTM RMSE | 8.415 | -39.8% |
| RF Accuracy | 91.6% | +37.9% |
| RF F1 (weighted) | 91.5% | +37.3% |

### Outputs

- `models/v2/lstm_rul_model.keras`
- `models/v2/rf_health_model.joblib`
- `models/v2/isolation_forest_model.joblib`
- `models/v2/scaler.joblib`
- `models/v2/metrics.json`
- `models/v2/training_history.json`
- `models/v2/rul_clip.json`
- `models/v2/plots/`

---

## Running the Notebooks

### Prerequisites

```bash
# Activate virtual environment
source .venv/bin/activate

# Ensure Jupyter is installed
pip install jupyter ipykernel
```

### Running

```bash
# Start Jupyter
jupyter notebook notebooks/

# Or run a specific notebook
jupyter notebook notebooks/01_data_acquisition.ipynb
```

### Execution Order

Notebooks must be run in order (01 → 02 → 03 → 04) as each depends on outputs from the previous one:

1. **01** produces `data/raw/` files
2. **02** reads `data/raw/`, produces `data/processed/` and `models/scaler.joblib`
3. **03** reads `data/processed/`, produces `models/v1/`
4. **04** reads `data/processed/`, produces `models/v2/`

### Notes

- Notebook 01 requires Kaggle API credentials
- Notebook 03 and 04 may take several minutes (LSTM training)
- GPU acceleration is optional but speeds up training significantly
- All processed data and model artifacts are included in the repository, so you don't need to re-run notebooks unless modifying the pipeline
