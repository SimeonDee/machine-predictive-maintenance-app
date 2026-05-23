# System Architecture

> Technical architecture overview of the Predictive Maintenance system.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         Frontend (React + TypeScript)               │
│  ┌──────────┬──────────┬──────────┬──────────┬──────────┬────────┐  │
│  │Dashboard │ Predict  │ History  │Performanc│  Models  │ About  │  │
│  └────┬─────┴────┬─────┴────┬─────┴────┬─────┴────┬─────┴────┬───┘  │
│       └──────────┴──────────┴──────────┴──────────┴──────────┘      │
│                          Axios HTTP Client                          │
└───────────────────────────────┬─────────────────────────────────────┘
                                │ REST API (JSON)
┌───────────────────────────────┴─────────────────────────────────────┐
│                      Backend (FastAPI + Python)                      │
│  ┌────────────┐  ┌────────────────┐  ┌──────────────────────────┐   │
│  │ Prediction │  │ Model Registry │  │ History / Health Endpoints│   │
│  │ Endpoints  │  │ Endpoints      │  │                          │   │
│  └─────┬──────┘  └───────┬────────┘  └────────────┬─────────────┘   │
│        │                 │                         │                 │
│  ┌─────┴─────────────────┴─────┐       ┌───────────┴─────────────┐  │
│  │    ML Inference Engine      │       │   SQLAlchemy ORM        │  │
│  │  (Feature Eng + Prediction) │       │   (SQLite Database)     │  │
│  └─────────────┬───────────────┘       └─────────────────────────┘  │
│                │                                                     │
│  ┌─────────────┴───────────────────────────────────────────────┐    │
│  │              Model Store (Versioned)                         │    │
│  │  models/v1/  │  models/v2/  │  registry.json                │    │
│  └─────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
```

## Component Overview

### 1. Frontend (React + TypeScript + Vite)

| Component | Purpose |
|-----------|---------|
| **Dashboard** | Real-time overview with stat cards, health distribution, recent predictions |
| **Predict** | Sensor input form → calls all 3 prediction endpoints simultaneously |
| **History** | Paginated, searchable table of all past predictions |
| **Performance** | Training loss curves, classification report, isolation forest stats |
| **Models** | Version comparison charts (bar, radar), active model switching |
| **About** | Project methodology, dataset info, tech stack |

**Shared Components**: `Sidebar`, `Layout`, `StatCard`, `GaugeChart`, `HealthBadge`

**State Management**: React Context for theme (dark/light mode with localStorage persistence)

### 2. Backend (FastAPI)

The backend is a single FastAPI application (`backend/main.py`) with:

- **Lifespan management**: Loads models into memory at startup via `@asynccontextmanager`
- **Feature engineering**: Mirrors the preprocessing pipeline — rolling std, RMS, kurtosis over a 5-cycle window
- **Versioned model loading**: Hot-swaps models from `models/{version}/` directories
- **Input validation**: Pydantic models enforce 5–30 timesteps, exactly 16 features per timestep
- **Security**: Path traversal protection via regex validation on version strings

### 3. ML Models

Three models work together for comprehensive equipment health assessment:

| Model | Type | Task | Output |
|-------|------|------|--------|
| **LSTM** | Deep Learning (Keras) | RUL Regression | Remaining cycles before failure |
| **Random Forest** | Ensemble (scikit-learn) | Health Classification | Healthy / Warning / Critical |
| **Isolation Forest** | Unsupervised (scikit-learn) | Anomaly Detection | Normal / Anomaly + score |

### 4. Data Storage

| Store | Technology | Purpose |
|-------|-----------|---------|
| **Predictions DB** | SQLite via SQLAlchemy | Logs every prediction with timestamps, results, and model version |
| **Model Registry** | JSON (`registry.json`) | Tracks model versions, metadata, active version flag |
| **Metrics** | JSON per version | Per-version evaluation metrics (MAE, RMSE, accuracy, F1, etc.) |
| **Training History** | JSON per version | Epoch-level loss/val_loss for training curve visualization |

## Data Flow

### Prediction Request Flow

```
User Input (16 sensor values)
        │
        ▼
  [Replicate across N timesteps]     (frontend)
        │
        ▼
  POST /predict/{rul|health}         (HTTP)
        │
        ▼
  [Pydantic Validation]              (backend)
        │
        ▼
  [Feature Engineering]              (backend)
  ├─ Rolling std (window=5)
  ├─ Rolling RMS (window=5)
  └─ Rolling kurtosis (window=5)
  Result: (T, 58) features
        │
        ▼
  [MinMaxScaler.transform]           (backend)
        │
        ▼
  [Pad/trim to 30 timesteps]         (backend)
  Result: (1, 30, 58) tensor
        │
        ├──► LSTM.predict → RUL value
        ├──► RF.predict → Health label + confidence
        └──► IF.predict → Anomaly flag + score
        │
        ▼
  [Save to SQLite]                   (backend)
        │
        ▼
  JSON Response → UI update          (frontend)
```

### Model Version Switching Flow

```
PUT /model/active/{version}
        │
        ▼
  [Validate version string]
        │
        ▼
  [Check registry.json]
        │
        ▼
  [Update is_active flags]
        │
        ▼
  [Hot-reload all 4 artifacts]
  ├─ lstm_rul_model.keras
  ├─ rf_health_model.joblib
  ├─ isolation_forest_model.joblib
  └─ scaler.joblib
        │
        ▼
  [Global model references updated]
```

## Directory Structure

```
machine-anomaly-detection/
├── backend/                  # FastAPI application
│   ├── main.py              # App, endpoints, feature engineering
│   ├── database.py          # SQLAlchemy engine, CRUD operations
│   ├── models_db.py         # ORM model (Prediction table)
│   └── __init__.py
├── frontend/                 # React + Vite application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Route pages
│   │   ├── services/        # API client layer
│   │   └── context/         # Theme context provider
│   └── package.json
├── models/                   # Trained model artifacts
│   ├── v1/                  # Baseline models
│   ├── v2/                  # Improved models (active)
│   └── registry.json        # Version metadata
├── data/
│   ├── raw/                 # NASA C-MAPSS dataset files
│   ├── processed/           # Preprocessed .npy arrays
│   └── predictions.db       # SQLite prediction log
├── notebooks/                # Jupyter notebooks (pipeline)
│   ├── 01_data_acquisition.ipynb
│   ├── 02_data_preprocessing.ipynb
│   ├── 03_model_training.ipynb
│   └── 04_model_improvement.ipynb
├── tests/                    # pytest test suite
├── validation_data/          # Curated test samples
└── docs/                     # Project documentation
```

## Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend** | React | 19.x |
| **Build Tool** | Vite | 8.x |
| **Styling** | Tailwind CSS | 4.x |
| **Charts** | Recharts | 3.x |
| **Icons** | Lucide React | 1.x |
| **HTTP Client** | Axios | 1.x |
| **Backend** | FastAPI | latest |
| **ML Framework** | TensorFlow/Keras | latest |
| **ML Library** | scikit-learn | latest |
| **Database** | SQLite + SQLAlchemy | latest |
| **Testing** | pytest + httpx | latest |
| **Language** | Python 3.x + TypeScript 6.x | — |
