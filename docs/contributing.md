# Contributing Guide

> Guidelines for contributing to the Predictive Maintenance project.

## Table of Contents

- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Development Workflow](#development-workflow)
- [Code Style](#code-style)
- [Adding a New Model Version](#adding-a-new-model-version)
- [Adding a New API Endpoint](#adding-a-new-api-endpoint)
- [Adding a New Frontend Page](#adding-a-new-frontend-page)
- [Testing](#testing)
- [Activity Logging](#activity-logging)

---

## Getting Started

1. **Fork and clone** the repository
2. **Create a virtual environment**:
   ```bash
   python -m venv .venv
   source .venv/bin/activate
   ```
3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   cd frontend && npm install
   ```
4. **Verify everything works**:
   ```bash
   # Backend tests
   python -m pytest tests/ -v

   # Frontend build
   cd frontend && npm run build
   ```

---

## Project Structure

| Directory | Purpose |
|-----------|---------|
| `backend/` | FastAPI application (main.py, database.py, models_db.py) |
| `frontend/src/` | React + TypeScript application |
| `models/` | Trained model artifacts (versioned) |
| `data/raw/` | Original NASA C-MAPSS dataset |
| `data/processed/` | Preprocessed numpy arrays |
| `notebooks/` | Jupyter notebooks for data pipeline |
| `tests/` | pytest test suite |
| `validation_data/` | Curated test samples for manual testing |
| `docs/` | Project documentation |

---

## Development Workflow

### Branch Naming

- `feature/description` — New features
- `fix/description` — Bug fixes
- `docs/description` — Documentation changes
- `model/description` — Model improvements

### Commit Messages

Use clear, descriptive commit messages:

```
feat: add version comparison radar chart to Models page
fix: resolve v2 feature mismatch in health prediction endpoint
docs: update API reference with model comparison endpoint
model: train v3 with attention mechanism, MAE 4.2
```

### Pull Request Process

1. Create a feature branch from `main`
2. Make your changes with appropriate tests
3. Ensure all tests pass
4. Update documentation if needed
5. Log your changes in `activity_logs.md`
6. Submit a pull request with a clear description

---

## Code Style

### Python (Backend)

- Follow PEP 8 conventions
- Use type hints for function parameters and return values
- Use Pydantic models for request/response schemas
- Validate all user input at the API boundary

### TypeScript (Frontend)

- Use TypeScript strict mode
- Define interfaces for all API response types
- Use functional components with hooks
- Use Tailwind CSS for styling (no inline styles or CSS modules)

---

## Adding a New Model Version

1. **Train models** using a Jupyter notebook (use `notebooks/04_model_improvement.ipynb` as a template)

2. **Create version directory**:
   ```bash
   mkdir models/v3
   ```

3. **Save required artifacts**:
   - `lstm_rul_model.keras`
   - `rf_health_model.joblib`
   - `isolation_forest_model.joblib`
   - `scaler.joblib`
   - `metrics.json`
   - `training_history.json`
   - `plots/` (optional but recommended)

4. **Update `models/registry.json`** — add a new entry:
   ```json
   {
     "version": "v3",
     "name": "Your Version Name",
     "description": "Description of what changed",
     "date": "YYYY-MM-DD",
     "metrics": {
       "lstm_mae": 0.0,
       "lstm_rmse": 0.0,
       "rf_accuracy": 0.0,
       "rf_f1": 0.0
     },
     "is_active": false
   }
   ```

5. **Test** the new version via the API:
   ```bash
   curl -X PUT http://localhost:8000/model/active/v3
   curl http://localhost:8000/model/metrics/v3
   ```

6. **Note feature compatibility**: If your model expects a different number of features than 58 or 174, you'll need to update `_prepare_tree_features()` in `backend/main.py`.

---

## Adding a New API Endpoint

1. **Define Pydantic schemas** in `backend/main.py` (or a separate schemas file)

2. **Add the endpoint** in `backend/main.py`:
   ```python
   @app.get("/your/endpoint")
   async def your_endpoint():
       return {"result": "data"}
   ```

3. **Add the API function** in `frontend/src/services/api.ts`:
   ```typescript
   export const yourFunction = () =>
       api.get<YourResponseType>('/your/endpoint');
   ```

4. **Write tests** in `tests/test_backend.py`:
   ```python
   @pytest.mark.asyncio
   async def test_your_endpoint(transport):
       async with AsyncClient(transport=transport, base_url="http://test") as client:
           resp = await client.get("/your/endpoint")
       assert resp.status_code == 200
   ```

---

## Adding a New Frontend Page

1. **Create the page component** in `frontend/src/pages/YourPage.tsx`

2. **Add the route** in `frontend/src/App.tsx`:
   ```tsx
   <Route path="/your-page" element={<YourPage />} />
   ```

3. **Add navigation** in `frontend/src/components/Sidebar.tsx`:
   ```tsx
   { path: '/your-page', label: 'Your Page', icon: YourIcon }
   ```

4. **Use theme-aware classes**: Apply both light and dark variants:
   ```tsx
   <div className="bg-white dark:bg-slate-800/50 text-slate-900 dark:text-white">
   ```

---

## Testing

### Running Tests

```bash
# All backend tests
python -m pytest tests/ -v

# Specific test
python -m pytest tests/test_backend.py::test_predict_rul -v

# Frontend type checking
cd frontend && npx tsc --noEmit

# Frontend linting
cd frontend && npm run lint
```

### Writing Tests

- Use `pytest-asyncio` for async endpoint tests
- Use `httpx.AsyncClient` with `ASGITransport` for FastAPI testing
- The `conftest.py` adds `backend/` to `sys.path` for imports
- Models are loaded once per session via the `ensure_models` fixture

### Test Coverage

Current test coverage includes:
- Health check endpoint
- All three prediction endpoints (RUL, health, anomaly)
- Model metrics retrieval
- Training history retrieval
- Prediction history retrieval

---

## Activity Logging

All significant changes should be logged in `activity_logs.md` at the project root. Each entry includes:

- **Timestamp**: Date and time
- **Author**: Agent or contributor name
- **Task**: Brief description
- **Actions**: Bullet list of what was done
- **Files affected**: List of modified/created files
- **Status**: Current status (completed, in-progress, etc.)

Example:
```markdown
### [2026-05-23 10:00] — your_name
- **Task**: Add batch prediction endpoint
- **Actions**:
  - Created POST /predict/batch endpoint in backend/main.py
  - Added batch API function in frontend/src/services/api.ts
  - Added test_predict_batch in tests/test_backend.py
- **Files affected**: backend/main.py, frontend/src/services/api.ts, tests/test_backend.py
- **Status**: completed
```
