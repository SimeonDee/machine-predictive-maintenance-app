# Data Pipeline

> Documentation of the data acquisition, preprocessing, and feature engineering pipeline.

## Table of Contents

- [Dataset Overview](#dataset-overview)
- [Data Acquisition](#data-acquisition)
- [Preprocessing Pipeline](#preprocessing-pipeline)
- [Feature Engineering](#feature-engineering)
- [Target Variable Derivation](#target-variable-derivation)
- [Data Splits](#data-splits)
- [Processed Data Artifacts](#processed-data-artifacts)

---

## Dataset Overview

**Dataset**: NASA C-MAPSS (Commercial Modular Aero-Propulsion System Simulation) Turbofan Engine Degradation

**Source**: [Kaggle — NASA C-MAPSS](https://www.kaggle.com/datasets/behrad3d/nasa-cmaps)

**Original Reference**:
> A. Saxena, K. Goebel, D. Simon, and N. Eklund, "Damage Propagation Modeling for Aircraft Engine Run-to-Failure Simulation", Proceedings of the 1st International Conference on Prognostics and Health Management (PHM08), Denver CO, Oct 2008.

The dataset simulates turbofan engine degradation trajectories. Each time series represents a different engine running from normal operation through to failure under varying operating conditions and fault modes.

### Dataset Subsets

| Subset | Operating Conditions | Fault Modes | Train Engines | Test Engines |
|--------|---------------------|-------------|---------------|--------------|
| FD001 | 1 (Sea Level) | 1 (HPC Degradation) | 100 | 100 |
| FD002 | 6 | 1 (HPC Degradation) | 260 | 259 |
| FD003 | 1 (Sea Level) | 2 (HPC + Fan) | 100 | 100 |
| FD004 | 6 | 2 (HPC + Fan) | 249 | 248 |

**This project uses FD001** (simplest subset: 1 operating condition, 1 fault mode).

### Raw Data Schema (26 Columns)

| Column | Name | Description |
|--------|------|-------------|
| 1 | `unit_id` | Engine unit number |
| 2 | `cycle` | Time in operational cycles |
| 3–5 | `op_setting_1–3` | Operational settings |
| 6–26 | `sensor_1–21` | Sensor measurements |

---

## Data Acquisition

**Notebook**: `notebooks/01_data_acquisition.ipynb`

The dataset is downloaded programmatically using the `kagglehub` library:

```python
import kagglehub
path = kagglehub.dataset_download("behrad3d/nasa-cmaps")
```

Files are copied to `data/raw/` and validated for:
- Non-empty files
- Correct column counts (26 for train/test, 1 for RUL)
- RUL row counts matching test engine counts

---

## Preprocessing Pipeline

**Notebook**: `notebooks/02_data_preprocessing.ipynb`

### Step 1: Load Raw Data

```
train_FD001.txt → 20,631 rows × 26 columns (100 engines)
test_FD001.txt  → 13,096 rows × 26 columns (100 engines)
RUL_FD001.txt   → 100 true RUL values
```

### Step 2: Derive RUL Target

For training data, RUL is computed as:
```
RUL = max_cycle_for_unit - current_cycle
```

The last cycle for each engine is the failure point (RUL = 0).

### Step 3: Drop Constant/Uninformative Sensors

Seven sensors with near-zero variance are removed:

| Dropped Sensor | Reason |
|---------------|--------|
| `sensor_1` | Constant (total temp at fan inlet) |
| `sensor_5` | Constant (pressure at fan inlet) |
| `sensor_6` | Constant (total pressure in bypass-duct) |
| `sensor_10` | Constant (engine pressure ratio) |
| `sensor_16` | Constant (burner fuel-air ratio) |
| `sensor_18` | Constant (demanded fan speed) |
| `sensor_19` | Constant (demanded corrected fan speed) |
| `op_setting_3` | Constant |

**Retained**: 14 sensors + 2 operational settings = **16 base features**

### Step 4: Outlier Smoothing

A rolling mean filter (window = 5) smooths sensor noise without removing real degradation trends.

---

## Feature Engineering

### Rolling Window Features

For each of the 14 sensors, three rolling window statistics (window = 5 cycles) are computed:

| Feature | Formula | Purpose |
|---------|---------|---------|
| **Rolling Std** | Standard deviation over window | Captures increasing variability as degradation progresses |
| **Rolling RMS** | $\sqrt{\frac{1}{n}\sum x_i^2}$ | Measures signal energy/magnitude |
| **Rolling Kurtosis** | Fisher kurtosis over window | Detects distribution shape changes (peakedness) |

This produces 14 × 3 = **42 rolling features**.

### Final Feature Vector

```
16 base features (14 sensors + 2 op_settings)
+ 14 rolling std
+ 14 rolling rms
+ 14 rolling kurtosis
= 58 features per timestep
```

### Feature Scaling

All 58 features are normalized to [0, 1] using `MinMaxScaler` from scikit-learn. The fitted scaler is saved as `models/scaler.joblib` for use at inference time.

### Sliding Window Sequences

Data is organized into overlapping sequences of **30 timesteps** for the LSTM:

```
Input shape:  (n_samples, 30, 58)
              └─samples─┘ └─time─┘ └features┘
```

---

## Target Variable Derivation

### RUL (Remaining Useful Life)

- **Type**: Continuous regression target
- **Unit**: Operational cycles
- **Clipping**: RUL values are clipped at **125 cycles** (v1) or **100 cycles** (v2)
  - Standard C-MAPSS practice — early degradation stages are indistinguishable
  - Prevents the model from overweighting high-RUL predictions

### Health Labels (Classification)

Three-class health categorization derived from RUL:

**v1 Thresholds**:

| Label | Condition | Description |
|-------|-----------|-------------|
| Healthy | RUL > 125 | Normal operation |
| Warning | 50 < RUL ≤ 125 | Degradation detected |
| Critical | RUL ≤ 50 | Imminent failure |

**v2 Thresholds** (re-derived for better class balance):

| Label | Condition | Description |
|-------|-----------|-------------|
| Healthy | RUL > 80 | Normal operation |
| Warning | 30 < RUL ≤ 80 | Degradation detected |
| Critical | RUL ≤ 30 | Imminent failure |

---

## Data Splits

| Split | Sequences | Shape | Source |
|-------|-----------|-------|--------|
| `X_train` | 17,731 | (17731, 30, 58) | train_FD001.txt |
| `X_test` | 10,196 | (10196, 30, 58) | test_FD001.txt |
| `y_train_rul` | 17,731 | (17731,) | Derived from train data |
| `y_test_rul` | 10,196 | (10196,) | RUL_FD001.txt |
| `y_train_health` | 17,731 | (17731,) | Derived from RUL |
| `y_test_health` | 10,196 | (10196,) | Derived from RUL |

---

## Processed Data Artifacts

All preprocessed data is saved to `data/processed/`:

| File | Format | Description |
|------|--------|-------------|
| `X_train.npy` | NumPy | Training sequences (17731, 30, 58) |
| `X_test.npy` | NumPy | Test sequences (10196, 30, 58) |
| `y_train_rul.npy` | NumPy | Training RUL targets (v1 clipping) |
| `y_test_rul.npy` | NumPy | Test RUL targets (v1 clipping) |
| `y_train_rul_v2.npy` | NumPy | Training RUL targets (v2 clipping) |
| `y_test_rul_v2.npy` | NumPy | Test RUL targets (v2 clipping) |
| `y_train_health.npy` | NumPy | Training health labels (v1) |
| `y_test_health.npy` | NumPy | Test health labels (v1) |
| `y_train_health_v2.npy` | NumPy | Training health labels (v2) |
| `y_test_health_v2.npy` | NumPy | Test health labels (v2) |
| `feature_cols.npy` | NumPy | Feature column names |

**Model artifacts**: `models/scaler.joblib` — fitted MinMaxScaler

---

## Inference-Time Feature Engineering

The backend (`backend/main.py`) replicates the preprocessing pipeline at inference time:

1. Accept raw 16-value sensor readings (5–30 timesteps)
2. Compute rolling features (std, RMS, kurtosis) with window = 5
3. Apply the saved MinMaxScaler
4. Pad or trim to exactly 30 timesteps
5. Reshape to (1, 30, 58) for LSTM input
6. For tree-based models (RF, IF):
   - v1: Use last timestep only → (1, 58)
   - v2: Concatenate last_step + window_mean + window_std → (1, 174)
