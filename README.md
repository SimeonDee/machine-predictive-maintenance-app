# Predictive Maintenance for Smart Factories

> An end-to-end machine learning system for predicting equipment failure, classifying health status, and detecting anomalies in turbofan engines using the NASA C-MAPSS dataset.

[![Python](https://img.shields.io/badge/Python-3.10+-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-latest-009688.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB.svg)](https://react.dev/)
[![TensorFlow](https://img.shields.io/badge/TensorFlow-latest-FF6F00.svg)](https://www.tensorflow.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](#license)

---

## Overview

This project implements a **Predictive Maintenance (PdM)** system that uses sensor data from industrial machinery to:

- **Predict Remaining Useful Life (RUL)** — how many operational cycles remain before failure
- **Classify Health Status** — categorize equipment as Healthy, Warning, or Critical
- **Detect Anomalies** — identify unusual sensor patterns that may indicate novel failure modes

The system consists of a machine learning pipeline, a FastAPI inference backend, and a React dashboard for visualization and interaction.

### Key Results

| Model | Metric | v1 (Baseline) | v2 (Improved) | Improvement |
|-------|--------|---------------|---------------|-------------|
| LSTM | MAE | 10.35 cycles | 5.53 cycles | **-46.6%** |
| LSTM | RMSE | 13.98 cycles | 8.41 cycles | **-39.8%** |
| Random Forest | Accuracy | 66.4% | 91.6% | **+37.9%** |
| Random Forest | F1 Score | 66.7% | 91.5% | **+37.3%** |

---

## Features

- **Three ML Models** — LSTM for RUL regression, Random Forest for health classification, Isolation Forest for anomaly detection
- **Model Versioning** — Register, compare, and hot-swap model versions via API
- **Real-time Dashboard** — Monitor predictions, health distributions, and anomaly rates
- **Interactive Predictions** — Enter sensor readings and get instant RUL, health, and anomaly results
- **Prediction History** — Searchable, paginated log of all past predictions
- **Performance Analytics** — Training curves, classification reports, and cross-version comparison charts
- **Dark/Light Theme** — Full theme support across all pages
- **REST API** — Fully documented FastAPI backend with auto-generated Swagger docs

---

## Screenshots

### Splash Screen
![Splash Screen – Dark Mode](screenshots/Splash_screen_dark_mode.png)

### Dashboard
![Dashboard – Dark Mode](screenshots/dashboard_dark_mode.png)

### Predictions
| Dark Mode | Light Mode |
|-----------|------------|
| ![Prediction – Dark](screenshots/prediction_dark_mode.png) | ![Prediction – Light](screenshots/prediction_light_mode.png) |

### Model Performance
| View | Screenshot |
|------|------------|
| Performance Overview | ![Performance View 1](screenshots/model_performance_view1_dark_mode.png) |
| Detailed Metrics | ![Performance View 2](screenshots/model_performance_view2_dark_mode.png) |
| Visualization Reports | ![Viz Reports – Light](screenshots/performance_viz_reports_light_mode.png) |

### Model Versions
| Dark Mode | Light Mode |
|-----------|------------|
| ![Versions View 1 – Dark](screenshots/model_versions_view1_dark_mode.png) | ![Versions View 1 – Light](screenshots/model_versions_view1_light_mode.png) |
| ![Versions View 2 – Dark](screenshots/model_versions_view2_dark_mode.png) | ![Versions View 2 – Light](screenshots/model_versions_view2_light_mode.png) |

### About
![About – Dark Mode](screenshots/about_project_dark_mode.png)
![About – Dark Mode (cont.)](screenshots/about_project_dark_mode2.png)

---

## Quick Start

### Prerequisites

- Python 3.12+
- Node.js 18+

### 1. Clone & Setup

```bash
git clone <repository-url>
cd machine-anomaly-detection

# Python environment
python3.12 -m venv .venv
source .venv/bin/activate    # macOS/Linux
pip install -r requirements.txt
```

### 2. Start the Backend

```bash
cd backend
uvicorn main:app --reload --port 8000
```

### 3. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

### 4. Open the App

- **Frontend**: http://localhost:5173
- **API Docs**: http://localhost:8000/docs

---

## Architecture

```
┌──────────────────────────┐     REST API     ┌──────────────────────────┐
│   React + TypeScript     │ ◄──────────────► │    FastAPI (Python)       │
│   Vite + Tailwind CSS    │                  │                          │
│                          │                  │  ┌────────────────────┐  │
│  • Dashboard             │                  │  │  Feature Engine    │  │
│  • Predict               │                  │  │  (Rolling stats)   │  │
│  • History               │                  │  └─────────┬──────────┘  │
│  • Performance           │                  │            │             │
│  • Models                │                  │  ┌─────────┴──────────┐  │
│  • About                 │                  │  │  LSTM | RF | IF    │  │
│                          │                  │  │  (Versioned)       │  │
└──────────────────────────┘                  │  └────────────────────┘  │
                                              │                          │
                                              │  SQLite (predictions.db) │
                                              └──────────────────────────┘
```

For detailed architecture documentation, see [docs/architecture.md](docs/architecture.md).

---

## Project Structure

```
machine-anomaly-detection/
├── backend/                  # FastAPI application
│   ├── main.py              # Endpoints, feature engineering, model loading
│   ├── database.py          # SQLAlchemy ORM operations
│   └── models_db.py         # Database model definitions
├── frontend/                 # React + Vite application
│   └── src/
│       ├── pages/           # Dashboard, Predict, History, Performance, Models, About
│       ├── components/      # StatCard, GaugeChart, HealthBadge, Sidebar, Layout
│       ├── services/        # Typed Axios API client
│       └── context/         # Theme provider
├── models/                   # Trained model artifacts
│   ├── v1/                  # Baseline models
│   ├── v2/                  # Improved models (active)
│   └── registry.json        # Version metadata & active flag
├── data/
│   ├── raw/                 # NASA C-MAPSS dataset (FD001–FD004)
│   └── processed/           # Preprocessed numpy arrays
├── notebooks/                # ML pipeline notebooks
│   ├── 01_data_acquisition.ipynb
│   ├── 02_data_preprocessing.ipynb
│   ├── 03_model_training.ipynb
│   └── 04_model_improvement.ipynb
├── tests/                    # pytest test suite (7 tests)
├── validation_data/          # Curated test samples (18 samples)
├── docs/                     # Comprehensive documentation
└── requirements.txt          # Python dependencies
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/predict/rul` | Predict Remaining Useful Life |
| `POST` | `/predict/health` | Classify health status |
| `POST` | `/detect/anomaly` | Detect sensor anomalies |
| `GET` | `/history` | Retrieve prediction history |
| `GET` | `/model/versions` | List all model versions |
| `GET` | `/model/active` | Get active model info |
| `PUT` | `/model/active/{version}` | Switch active model |
| `GET` | `/model/compare` | Compare all versions |
| `GET` | `/model/metrics` | Active model metrics |
| `GET` | `/model/metrics/{version}` | Specific version metrics |
| `GET` | `/model/training-history` | Training loss data |
| `GET` | `/model/plots/{name}` | Serve plot images |
| `GET` | `/health` | Health check |

For complete API documentation, see [docs/api-reference.md](docs/api-reference.md).

---

## Dataset

**NASA C-MAPSS Turbofan Engine Degradation Simulation**

- **Source**: [Kaggle](https://www.kaggle.com/datasets/behrad3d/nasa-cmaps) / NASA Prognostics Center of Excellence
- **Used Subset**: FD001 — 100 training engines, 100 test engines
- **Features**: 21 sensor measurements + 3 operational settings per cycle
- **Task**: Predict the number of remaining cycles before engine failure

For detailed dataset documentation, see [docs/data-pipeline.md](docs/data-pipeline.md).

---

## ML Models

| Model | Framework | Task | Input | Output |
|-------|-----------|------|-------|--------|
| **LSTM** | TensorFlow/Keras | RUL Regression | (1, 30, 58) sequence | Cycles remaining |
| **Random Forest** | scikit-learn | Health Classification | (1, 174) features | Healthy / Warning / Critical |
| **Isolation Forest** | scikit-learn | Anomaly Detection | (1, 174) features | Normal / Anomalous |

For model architecture details, training procedures, and version comparison, see [docs/model-documentation.md](docs/model-documentation.md).

---

## Testing

```bash
# Run all backend tests
python -m pytest tests/ -v

# Expected: 7 passed
```

Tests cover health checks, all prediction endpoints, model metrics, training history, and prediction history.

For testing details, see [docs/testing.md](docs/testing.md).

---

## Documentation

| Document | Description |
|----------|-------------|
| [Architecture](docs/architecture.md) | System architecture, data flow, and component overview |
| [API Reference](docs/api-reference.md) | Complete REST API endpoint documentation |
| [Data Pipeline](docs/data-pipeline.md) | Data acquisition, preprocessing, and feature engineering |
| [Model Documentation](docs/model-documentation.md) | ML models, training, versioning, and evaluation |
| [Frontend](docs/frontend.md) | React app structure, components, and theme system |
| [Deployment](docs/deployment.md) | Setup, running, and production deployment guide |
| [Testing](docs/testing.md) | Test suite, validation data, and manual testing |
| [Notebooks](docs/notebooks.md) | Jupyter notebook pipeline reference |
| [Contributing](docs/contributing.md) | Development workflow and contribution guidelines |

---

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 19, TypeScript 6, Vite 8, Tailwind CSS 4, Recharts, Lucide Icons |
| **Backend** | FastAPI, Uvicorn, Pydantic, SQLAlchemy |
| **ML/Data** | TensorFlow/Keras, scikit-learn, NumPy, Pandas, SciPy |
| **Database** | SQLite |
| **Testing** | pytest, httpx, pytest-asyncio |

---

## License

This project is licensed under the MIT License.

---

## Acknowledgments

- **NASA Prognostics Center of Excellence** for the C-MAPSS Turbofan Engine Degradation dataset
- **Saxena, A., Goebel, K., Simon, D., and Eklund, N.** — "Damage Propagation Modeling for Aircraft Engine Run-to-Failure Simulation", PHM08

---

## References

1. A. Saxena, K. Goebel, D. Simon, and N. Eklund, "Damage Propagation Modeling for Aircraft Engine Run-to-Failure Simulation", in the Proceedings of the 1st International Conference on Prognostics and Health Management (PHM08), Denver CO, Oct 2008.
2. [NASA C-MAPSS Dataset on Kaggle](https://www.kaggle.com/datasets/behrad3d/nasa-cmaps)
3. [FastAPI Documentation](https://fastapi.tiangolo.com/)
4. [TensorFlow LSTM Guide](https://www.tensorflow.org/guide/keras/rnn)
5. [scikit-learn Ensemble Methods](https://scikit-learn.org/stable/modules/ensemble.html)
