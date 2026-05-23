# Agent Activity Log

> Auto-maintained by all agents. Each entry logs what was done, by whom, and when.

---

### [2026-05-22 15:00] — machine_learning_engineer_agent
- **Task**: Fix v2 feature mismatch bug (174 vs 58 features) in backend prediction endpoints
- **Actions**:
  - Added `_prepare_tree_features()` helper in `backend/main.py` — computes enhanced (1, 174) features (last_step + window_mean + window_std) from (1, 30, 58) LSTM sequence
  - Updated `predict_health` endpoint — uses `n_features_in_` to detect whether model expects 58 or 174 features
  - Updated `detect_anomaly` endpoint — same version-aware feature selection
  - Fixed `test_health_endpoint` test to match updated `/health` response shape (now includes `active_model_version`)
- **Files affected**: `backend/main.py`, `tests/test_backend.py`
- **Status**: completed — all 7 tests passing, both v1 (58 features) and v2 (174 features) predictions work

### [2026-05-22 16:00] — frontend_engineer_agent
- **Task**: Implement dark/light theme toggle system across entire frontend
- **Actions**:
  - Created `frontend/src/context/ThemeContext.tsx` — React context with theme state ('dark'|'light'), toggleTheme function, localStorage persistence, sets `data-theme` attribute on `document.documentElement`
  - Updated `frontend/src/index.css` — added CSS custom properties for both themes (bg, text, border, tooltip, chart, gauge colors) + Tailwind v4 `@custom-variant dark` directive for `data-theme="dark"` selector
  - Updated `frontend/src/main.tsx` — wrapped App with ThemeProvider
  - Updated `frontend/src/components/Sidebar.tsx` — added Sun/Moon toggle button above footer
  - Updated `frontend/src/components/Layout.tsx` — dual theme bg/text classes
  - Updated `frontend/src/components/StatCard.tsx` — dual theme card styling with shadow-sm on light
  - Updated `frontend/src/components/GaugeChart.tsx` — CSS variables for gauge track, theme-aware text fills
  - Updated `frontend/src/pages/Splash.tsx` — all cards, text, borders, footer themed
  - Updated `frontend/src/pages/Dashboard.tsx` — stat cards, tables, health bars themed
  - Updated `frontend/src/pages/Predict.tsx` — form inputs, selects, buttons, result cards themed
  - Updated `frontend/src/pages/History.tsx` — search input, table, pagination buttons themed
  - Updated `frontend/src/pages/Performance.tsx` — all charts use CSS variables (tooltip, grid, axis), cards/tables themed
  - Updated `frontend/src/pages/Models.tsx` — version cards, all Recharts (Bar/Radar) use CSS variables, comparison table themed
  - Updated `frontend/src/pages/About.tsx` — all cards, methodology boxes, dataset tags, tech stack grid themed
  - All accent/brand colors (blue, emerald, amber, red, cyan, purple) preserved unchanged
- **Files affected**: `src/context/ThemeContext.tsx` (created), `src/index.css`, `src/main.tsx`, `src/components/Layout.tsx`, `src/components/Sidebar.tsx`, `src/components/StatCard.tsx`, `src/components/GaugeChart.tsx`, `src/pages/Splash.tsx`, `src/pages/Dashboard.tsx`, `src/pages/Predict.tsx`, `src/pages/History.tsx`, `src/pages/Performance.tsx`, `src/pages/Models.tsx`, `src/pages/About.tsx`
- **Status**: completed — `tsc --noEmit` and `npm run build` both pass with zero errors
---

### [2026-05-22 15:10] — frontend_engineer_agent
- **Task**: Add model management page, experiment tracking, and version selector to React frontend
- **Actions**:
  - Updated `frontend/src/services/api.ts` — added model versioning interfaces (ModelVersionInfo, ModelRegistry, ModelCompareItem), version-aware API functions (getModelVersions, getActiveModel, setActiveModel, getModelComparison), updated prediction functions to accept optional modelVersion param
  - Created `frontend/src/pages/Models.tsx` — Model Management page with: version cards (active badge + Set Active button), classification metrics bar chart, LSTM error bar chart, radar chart comparison, detailed metrics comparison table with improvement percentages
  - Updated `frontend/src/pages/Performance.tsx` — added version selector dropdown, version-aware metrics/plots loading
  - Updated `frontend/src/App.tsx` — added `/models` route
  - Updated `frontend/src/components/Sidebar.tsx` — added Models nav item with Layers icon
- **Files affected**: `frontend/src/services/api.ts`, `frontend/src/pages/Models.tsx` (created), `frontend/src/pages/Performance.tsx`, `frontend/src/App.tsx`, `frontend/src/components/Sidebar.tsx`
- **Status**: completed — frontend builds successfully with zero type errors

---

### [2026-05-22 13:30] — machine_learning_engineer_agent
- **Task**: Rewrite FastAPI backend to use SQLAlchemy ORM and add model versioning support
- **Actions**:
  - Created `backend/models_db.py` — SQLAlchemy ORM model (Prediction table with model_version column)
  - Rewrote `backend/database.py` — replaced raw sqlite3 with SQLAlchemy engine/session (SessionLocal, init_db, save_prediction, get_history)
  - Rewrote `backend/main.py` — version-aware model loading from registry.json, model hot-swap on version change, all prediction endpoints accept optional `model_version` query param, added 10 new model registry/versioning endpoints, path traversal protection via regex validation
  - Removed old predictions.db (schema changed — new table includes model_version column)
  - Tested all endpoints: health, versions, active, compare, metrics (active + per-version), training-history (active + per-version), plots (active + per-version), predict/rul, predict/health, detect/anomaly, version switching, path traversal guard
- **Files affected**: `backend/models_db.py` (created), `backend/database.py` (rewritten), `backend/main.py` (rewritten), `data/predictions.db` (recreated)
- **Status**: completed
- **Note**: v2 health prediction (POST /predict/health with v2) returns 500 due to pre-existing model mismatch — v2's XGBoost RF was trained on 174 features in notebook but API pipeline produces 58. All other v2 endpoints and all v1 endpoints work correctly.
---

### [2026-05-21 12:00] — data_engineer_agent
- **Task**: Download, organize, and document the NASA C-MAPSS Turbofan Engine Degradation dataset
- **Actions**:
  - Downloaded dataset from Kaggle (`behrad3d/nasa-cmaps`) using `kagglehub`
  - Copied 15 files (train/test/RUL for FD001–FD004 + readme + PDF + extras) to `data/raw/`
  - Created data acquisition notebook with download, inspection, and validation cells
  - Created comprehensive dataset documentation with schema, statistics, and citation
  - Validated all 12 data files: non-empty, correct shapes, RUL counts match test units
- **Files affected**:
  - `data/raw/` — 15 files (train_FD001–FD004.txt, test_FD001–FD004.txt, RUL_FD001–FD004.txt, readme.txt, Damage Propagation Modeling.pdf, x.txt)
  - `data/dataset_description.md` — created
  - `notebooks/01_data_acquisition.ipynb` — created
  - `activity_logs.md` — updated
- **Status**: completed
---

### [2026-05-21 14:30] — machine_learning_engineer_agent
- **Task**: Create data preprocessing notebook for NASA C-MAPSS FD001 dataset
- **Actions**:
  - Created `notebooks/02_data_preprocessing.ipynb` with 16 code cells and 10 markdown cells
  - Loaded train_FD001.txt (20,631 rows), test_FD001.txt (13,096 rows), RUL_FD001.txt (100 entries)
  - Derived RUL target: train RUL 0–361, test RUL 7–340
  - Dropped 7 constant sensors (sensor_1, 5, 6, 10, 16, 18, 19) + op_setting_3
  - Kept 14 informative sensors + 2 op settings
  - Applied rolling mean smoothing (window=5) for outlier removal
  - Engineered 42 rolling features (std, rms, kurtosis per sensor)
  - Normalized 58 features with MinMaxScaler, saved scaler to `models/scaler.joblib`
  - Created sliding window sequences (window=30): X_train (17731, 30, 58), X_test (10196, 30, 58)
  - Created health labels: Healthy (RUL>125), Warning (50<RUL≤125), Critical (RUL≤50)
  - Saved 7 .npy files to `data/processed/` + 1 .joblib to `models/`
  - All cells executed successfully with no errors
- **Files affected**:
  - `notebooks/02_data_preprocessing.ipynb` — created
  - `data/processed/X_train.npy`, `X_test.npy`, `y_train_rul.npy`, `y_test_rul.npy`, `y_train_health.npy`, `y_test_health.npy`, `feature_cols.npy` — created
  - `models/scaler.joblib` — created
  - `activity_logs.md` — updated
- **Status**: completed
---

### [2026-05-21 23:58] — machine_learning_engineer_agent
- **Task**: Create model training notebook — train LSTM, Random Forest, and Isolation Forest
- **Actions**:
  - Created `notebooks/03_model_training.ipynb` with 17 code cells and 8 markdown cells
  - Loaded preprocessed data from `data/processed/` (17731 train, 10196 test sequences)
  - Clipped RUL targets at 125 (standard C-MAPSS practice)
  - Trained LSTM (64 units) for RUL regression: MAE=10.35, RMSE=13.98
  - Trained Random Forest (100 trees) for health classification: Accuracy=66.4%, F1=66.7%
  - Trained Isolation Forest (contamination=0.1) for anomaly detection: 211 anomalies (2.1%)
  - Generated plots: training loss, confusion matrix, anomaly distribution, feature importance
  - Saved all models (.keras, .joblib), metrics (JSON), training history (JSON), and plots (PNG)
  - All 17 code cells executed successfully with no errors
- **Files affected**:
  - `notebooks/03_model_training.ipynb` — created
  - `models/lstm_rul_model.keras` — created
  - `models/rf_health_model.joblib` — created
  - `models/isolation_forest_model.joblib` — created
  - `models/metrics.json` — created
  - `models/training_history.json` — created
  - `models/plots/lstm_training_loss.png` — created
  - `models/plots/rf_confusion_matrix.png` — created
  - `models/plots/isolation_forest_results.png` — created
  - `models/plots/feature_importance.png` — created
  - `activity_logs.md` — updated
- **Status**: completed
---

### [2026-05-22 00:05] — machine_learning_engineer_agent
- **Task**: Build FastAPI inference backend for predictive maintenance models
- **Actions**:
  - Created `backend/__init__.py` (empty package marker)
  - Created `backend/database.py` — SQLite helper with predictions table, save/get functions
  - Created `backend/main.py` — FastAPI app with 8 endpoints, CORS, lifespan model loading
  - Computes rolling features (std, rms, kurtosis) from 16 raw sensor values → 58 features
  - All endpoints tested: /health, /predict/rul, /predict/health, /detect/anomaly, /history, /model/metrics, /model/training-history, /model/plots/{name}
  - Input validation rejects <5 timesteps and wrong feature count (422 errors)
  - Predictions stored in SQLite at `data/predictions.db`
  - Server starts without errors via `uvicorn main:app` from backend/
- **Files affected**:
  - `backend/__init__.py` — created
  - `backend/database.py` — created
  - `backend/main.py` — created
  - `data/predictions.db` — created at runtime
  - `activity_logs.md` — updated
- **Status**: completed
---

### [2026-05-22 10:30] — frontend_engineer_agent
- **Task**: Scaffold React + Vite + TypeScript + Tailwind CSS frontend and build all 5 pages
- **Actions**:
  - Scaffolded Vite + React + TypeScript project in `frontend/`
  - Installed dependencies: react-router-dom, axios, recharts, lucide-react, tailwindcss, @tailwindcss/vite
  - Configured Tailwind CSS v4 via Vite plugin in vite.config.ts
  - Created `.env` with `VITE_API_URL=http://localhost:8000`
  - Built API service layer (`services/api.ts`) with typed endpoints for all backend routes
  - Created reusable components: Sidebar (nav with icons), Layout (sidebar + content), StatCard, GaugeChart (SVG semi-circle), HealthBadge (color-coded status)
  - Built Dashboard page: stat cards, health distribution bars, recent predictions table
  - Built Predict page: 16-field sensor input form with timestep replication, calls all 3 prediction endpoints, displays RUL gauge + health badge + anomaly circle
  - Built History page: paginated table with search/filter, health badges, anomaly indicators
  - Built Performance page: metric cards, Recharts training loss curve, classification report table, isolation forest stats, model plot images
  - Built About page: project overview, methodology cards (LSTM/RF/IF), dataset info, tech stack grid
  - Dark theme with slate backgrounds, blue accents, green/amber/red status colors
  - Production build succeeds with zero errors (`npm run build`)
- **Files affected**:
  - `frontend/.env` — created
  - `frontend/vite.config.ts` — modified (added Tailwind plugin)
  - `frontend/src/index.css` — replaced with Tailwind import
  - `frontend/src/App.tsx` — replaced with router setup
  - `frontend/src/main.tsx` — updated import
  - `frontend/src/services/api.ts` — created
  - `frontend/src/components/Sidebar.tsx` — created
  - `frontend/src/components/Layout.tsx` — created
  - `frontend/src/components/StatCard.tsx` — created
  - `frontend/src/components/GaugeChart.tsx` — created
  - `frontend/src/components/HealthBadge.tsx` — created
  - `frontend/src/pages/Dashboard.tsx` — created
  - `frontend/src/pages/Predict.tsx` — created
  - `frontend/src/pages/History.tsx` — created
  - `frontend/src/pages/Performance.tsx` — created
  - `frontend/src/pages/About.tsx` — created
  - `frontend/src/App.css` — deleted
- **Status**: completed
---

### [2026-05-22 12:15] — qa_architect_agent
- **Task**: Write and run backend tests for the predictive maintenance API
- **Actions**:
  - Created `tests/__init__.py` (package marker)
  - Created `tests/conftest.py` — adds `backend/` to `sys.path` so `from database import ...` resolves
  - Created `tests/test_backend.py` — 7 async pytest tests covering all API endpoints
  - Tests: health endpoint, predict/rul, predict/health, detect/anomaly, model/metrics, model/training-history, history
  - Used `httpx.AsyncClient` + `ASGITransport` with `pytest-asyncio` for async FastAPI testing
  - Added `pytest`, `httpx`, `pytest-asyncio` to `requirements.txt`
  - Fixed lifespan issue: `ASGITransport` doesn't trigger FastAPI lifespan, so added a fixture to manually enter lifespan and load models before tests run
  - All 7 tests pass (7 passed, 0 failed in ~13s)
- **Files affected**:
  - `tests/__init__.py` — created
  - `tests/conftest.py` — created
  - `tests/test_backend.py` — created
  - `requirements.txt` — updated (added pytest, httpx, pytest-asyncio)
  - `activity_logs.md` — updated
- **Status**: completed
---
