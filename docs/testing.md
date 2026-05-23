# Testing Guide

> Documentation for the test suite, test strategies, and validation procedures.

## Table of Contents

- [Overview](#overview)
- [Test Stack](#test-stack)
- [Running Tests](#running-tests)
- [Test Structure](#test-structure)
- [Test Descriptions](#test-descriptions)
- [Test Fixtures](#test-fixtures)
- [Validation Data](#validation-data)
- [Manual Testing](#manual-testing)

---

## Overview

The project includes an automated test suite for the backend API using pytest with async support. Tests cover all prediction endpoints, model management, and data retrieval operations.

---

## Test Stack

| Tool | Purpose |
|------|---------|
| pytest | Test framework |
| pytest-asyncio | Async test support |
| httpx | Async HTTP client for FastAPI testing |
| ASGITransport | Direct ASGI transport (no HTTP server needed) |

---

## Running Tests

### All Tests

```bash
# From project root
python -m pytest tests/ -v
```

### Individual Test

```bash
python -m pytest tests/test_backend.py::test_predict_rul -v
```

### With Output

```bash
python -m pytest tests/ -v -s
```

Expected output:
```
tests/test_backend.py::test_health_endpoint PASSED
tests/test_backend.py::test_predict_rul PASSED
tests/test_backend.py::test_predict_health PASSED
tests/test_backend.py::test_detect_anomaly PASSED
tests/test_backend.py::test_get_metrics PASSED
tests/test_backend.py::test_get_training_history PASSED
tests/test_backend.py::test_get_history PASSED

7 passed in ~13s
```

---

## Test Structure

```
tests/
├── __init__.py          # Package marker
├── conftest.py          # Path configuration (adds backend/ to sys.path)
└── test_backend.py      # All backend API tests
```

### Path Configuration (`conftest.py`)

The backend uses relative imports (`from database import ...`), so `conftest.py` adds the `backend/` directory to `sys.path`:

```python
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))
```

---

## Test Descriptions

### `test_health_endpoint`
- **Endpoint**: `GET /health`
- **Validates**: Returns `200 OK` with `status: "ok"` and `active_model_version`

### `test_predict_rul`
- **Endpoint**: `POST /predict/rul`
- **Input**: 30 timesteps × 16 features
- **Validates**: Returns `200 OK`, `rul` is a non-negative number, `unit` is `"cycles"`

### `test_predict_health`
- **Endpoint**: `POST /predict/health`
- **Input**: 30 timesteps × 16 features
- **Validates**: `status` is one of `["Healthy", "Warning", "Critical"]`, `confidence` is between 0.0 and 1.0

### `test_detect_anomaly`
- **Endpoint**: `POST /detect/anomaly`
- **Input**: 30 timesteps × 16 features
- **Validates**: `is_anomaly` is boolean, `score` is float

### `test_get_metrics`
- **Endpoint**: `GET /model/metrics`
- **Validates**: Response contains `lstm_rul` and `random_forest_health` keys

### `test_get_training_history`
- **Endpoint**: `GET /model/training-history`
- **Validates**: Returns `200 OK`

### `test_get_history`
- **Endpoint**: `GET /history`
- **Validates**: Returns `200 OK`, response is a list

---

## Test Fixtures

### `ensure_models` (autouse)

Loads models via the FastAPI lifespan context before any test runs. This is necessary because `ASGITransport` doesn't trigger FastAPI lifespan events automatically.

```python
@pytest.fixture(autouse=True)
def ensure_models():
    global _lifespan_entered
    if not _lifespan_entered:
        async def _enter():
            ctx = lifespan(app)
            await ctx.__aenter__()
        asyncio.get_event_loop().run_until_complete(_enter())
        _lifespan_entered = True
```

### `transport`

Provides a reusable `ASGITransport` instance wrapping the FastAPI app:

```python
@pytest.fixture
def transport():
    return ASGITransport(app=app)
```

### Sample Input Data

A realistic 30-timestep input is defined as a module-level constant:

```python
SAMPLE_ROW = [518.67, 642.15, 1589.70, ...]  # 16 values
SAMPLE_INPUT = {"sensor_readings": [SAMPLE_ROW] * 30}
```

---

## Validation Data

The `validation_data/` directory contains curated test samples for manual and integration testing:

### `validation_samples.json`

- **18 samples** across 3 health categories (6 per category)
- Each sample includes:
  - `sample_id`: Unique identifier (e.g., `healthy_1`, `warning_3`, `critical_6`)
  - `unit_id`: Source engine unit from the dataset
  - `cycle`: Cycle number at which the sample was taken
  - `expected_health`: Expected health classification
  - `expected_rul`: Expected RUL value
  - `sensor_readings`: Full 30-timestep array ready for API use
  - Raw sensor values for manual UI form entry

### `validation_samples.csv`

Same data in CSV format for spreadsheet analysis.

### Using Validation Data

**Via API**:
```bash
# Extract a sample's sensor_readings and POST directly
cat validation_data/validation_samples.json | \
  python -c "import json,sys; d=json.load(sys.stdin); print(json.dumps({'sensor_readings': d['samples'][0]['sensor_readings']}))" | \
  curl -X POST http://localhost:8000/predict/rul -H "Content-Type: application/json" -d @-
```

**Via Frontend**:
Use the raw sensor values from a validation sample to fill in the Predict page form.

---

## Manual Testing

### API Testing with curl

```bash
# Health check
curl http://localhost:8000/health

# Predict RUL
curl -X POST http://localhost:8000/predict/rul \
  -H "Content-Type: application/json" \
  -d '{"sensor_readings": [[0.0023, 0.0003, 641.82, 1589.70, 1400.60, 554.36, 2388.06, 9046.19, 47.47, 521.66, 2388.02, 8138.62, 8.4195, 392.0, 39.06, 23.419]] * 30}'

# Get model versions
curl http://localhost:8000/model/versions

# Switch active model
curl -X PUT http://localhost:8000/model/active/v1
```

### Interactive API Docs

FastAPI provides interactive documentation at:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
