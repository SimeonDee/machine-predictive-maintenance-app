# Agent Instructions — Predictive Maintenance Project

## Project Overview

Final-year BSc Computer Science project: **Predictive Maintenance in Smart Factories Using Data Analysis**. A prototype system that predicts equipment failure using sensor data, ML models, and a modern web dashboard.

## Directory Structure

```
machine-anomaly-detection/
├── .github/agents/           # Agent prompt files
├── bussiness_requirements/   # Project documentation
├── data/
│   ├── raw/                  # Original dataset (do not modify)
│   └── processed/            # Cleaned/engineered data
├── notebooks/                # Jupyter notebooks (data acquisition, preprocessing, training)
│   ├── 01_data_acquisition.ipynb
│   ├── 02_data_preprocessing.ipynb
│   └── 03_model_training.ipynb
├── models/                   # Saved models, scalers, metrics
│   └── plots/                # SHAP / feature importance images
├── backend/                  # FastAPI inference server
├── frontend/                 # React + Tailwind dashboard
├── tests/                    # pytest + vitest tests
├── requirements.txt          # Python dependencies
├── activity_logs.md          # Agent activity log (append-only)
└── venv/                     # Python virtual environment
```

## Execution Order

Each phase must complete before the next begins.

### Phase 1 — Environment Setup (orchestrator)
1. Create all project directories (`data/raw`, `data/processed`, `notebooks`, `models/plots`, `backend`, `frontend`, `tests`)
2. Install Python dependencies from `requirements.txt` into the venv
3. Verify installations succeed

### Phase 2 — Data Acquisition (data_engineer_agent)
1. Source the NASA C-MAPSS Turbofan Engine Degradation dataset
2. Download to `data/raw/`
3. Create `data/dataset_description.md` with schema, citation, stats
4. Validate files in notebook `notebooks/01_data_acquisition.ipynb`
5. Log activity to `activity_logs.md`

### Phase 3 — ML Development (machine_learning_engineer_agent)
1. Read `data/dataset_description.md` to understand the data
2. Preprocess in `notebooks/02_data_preprocessing.ipynb` → save to `data/processed/`
3. Train LSTM, Random Forest, Isolation Forest in `notebooks/03_model_training.ipynb`
4. Save models to `models/`, metrics to `models/metrics.json`
5. Build FastAPI backend in `backend/`
6. Log activity to `activity_logs.md`

### Phase 4 — Frontend (frontend_engineer_agent)
1. Scaffold React + Vite + Tailwind app in `frontend/`
2. Build Dashboard, Predict, History, Model Performance, About pages
3. Integrate with FastAPI endpoints
4. Log activity to `activity_logs.md`

### Phase 5 — Quality Assurance (qa_architect_agent)
1. Write and run backend tests with pytest
2. Write and run frontend tests with Vitest
3. Verify API contract alignment
4. Log activity to `activity_logs.md`

## Rules for All Agents

- **Never delete or overwrite** existing files — all scripts and notebooks must be preserved
- **Log every task** to `activity_logs.md` (append-only)
- **Python packages**: update `requirements.txt` first, install only in venv
- **Node packages**: install only in `frontend/`
- **Write working code** — no placeholder or stub implementations
- **Keep it simple** — student prototype, not production software
