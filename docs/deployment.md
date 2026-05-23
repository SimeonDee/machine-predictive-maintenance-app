# Deployment Guide

> Instructions for setting up, running, and deploying the Predictive Maintenance system.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Backend Setup](#backend-setup)
- [Frontend Setup](#frontend-setup)
- [Running Tests](#running-tests)
- [Production Deployment](#production-deployment)
- [Configuration Reference](#configuration-reference)
- [Troubleshooting](#troubleshooting)

---

## Prerequisites

| Requirement | Version | Purpose |
|------------|---------|---------|
| Python | 3.10+ | Backend runtime |
| Node.js | 18+ | Frontend build |
| npm | 9+ | Package management |
| Git | Any | Version control |

**Optional**:
- Kaggle API credentials (for dataset download via notebooks)
- GPU with CUDA (for faster model training, not required for inference)

---

## Quick Start

```bash
# 1. Clone the repository
git clone <repository-url>
cd machine-anomaly-detection

# 2. Set up Python environment
python -m venv .venv
source .venv/bin/activate        # macOS/Linux
# .venv\Scripts\activate         # Windows

# 3. Install Python dependencies
pip install -r requirements.txt

# 4. Start the backend
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# 5. (New terminal) Start the frontend
cd frontend
npm install
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

---

## Backend Setup

### Virtual Environment

```bash
python -m venv .venv
source .venv/bin/activate
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

Key packages:
- `fastapi` + `uvicorn` — Web framework and ASGI server
- `tensorflow` / `keras` — LSTM model inference
- `scikit-learn` + `joblib` — RF and IF model inference
- `sqlalchemy` — Database ORM
- `scipy` — Kurtosis computation for feature engineering
- `numpy` — Array operations

### Database Initialization

The SQLite database is created automatically on first startup at `data/predictions.db`. No manual setup required.

### Start the Backend

**Development** (with auto-reload):
```bash
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Production**:
```bash
cd backend
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 1
```

> **Note**: Use `--workers 1` because the application stores models in global variables. Multiple workers would each load a separate copy into memory.

### Verify Backend

```bash
curl http://localhost:8000/health
# {"status":"ok","active_model_version":"v2"}
```

---

## Frontend Setup

### Install Dependencies

```bash
cd frontend
npm install
```

### Environment Configuration

Create or edit `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000
```

### Start Development Server

```bash
npm run dev
```

The frontend will be available at http://localhost:5173.

### Build for Production

```bash
npm run build
```

The output is in `frontend/dist/`.

---

## Running Tests

### Backend Tests

```bash
# From project root
cd machine-anomaly-detection
python -m pytest tests/ -v
```

The test suite includes 7 tests covering:
- Health endpoint
- RUL prediction
- Health classification
- Anomaly detection
- Model metrics retrieval
- Training history retrieval
- Prediction history

### Frontend Lint

```bash
cd frontend
npm run lint
```

### Type Checking

```bash
cd frontend
npx tsc --noEmit
```

---

## Production Deployment

### Option 1: Direct Server Deployment

1. **Build the frontend**:
   ```bash
   cd frontend
   VITE_API_URL=https://your-api-domain.com npm run build
   ```

2. **Serve the backend**:
   ```bash
   cd backend
   uvicorn main:app --host 0.0.0.0 --port 8000 --workers 1
   ```

3. **Serve frontend static files** with nginx, Caddy, or any static file server pointing to `frontend/dist/`.

### Option 2: Docker (Example)

**Backend Dockerfile**:
```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ ./backend/
COPY models/ ./models/
COPY data/processed/ ./data/processed/

WORKDIR /app/backend
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1"]
```

**Frontend Dockerfile**:
```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
ARG VITE_API_URL=http://localhost:8000
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

### Nginx Configuration (Reverse Proxy)

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        root /path/to/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API proxy
    location /predict/ {
        proxy_pass http://127.0.0.1:8000;
    }

    location /detect/ {
        proxy_pass http://127.0.0.1:8000;
    }

    location /history {
        proxy_pass http://127.0.0.1:8000;
    }

    location /model/ {
        proxy_pass http://127.0.0.1:8000;
    }

    location /health {
        proxy_pass http://127.0.0.1:8000;
    }
}
```

---

## Configuration Reference

### Backend Environment

| Variable | Default | Description |
|----------|---------|-------------|
| (none) | — | Backend uses file-system paths relative to project root |

### Frontend Environment

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:8000` | Backend API base URL |

### Key File Paths

| Path | Description |
|------|-------------|
| `models/registry.json` | Model version registry |
| `models/{version}/` | Versioned model artifacts |
| `data/predictions.db` | SQLite prediction history database |
| `data/processed/` | Preprocessed numpy arrays |

---

## Troubleshooting

### Common Issues

**Backend won't start — "Module not found"**

Ensure you're running from the `backend/` directory:
```bash
cd backend
uvicorn main:app --reload
```

**TensorFlow warnings on startup**

TensorFlow may emit warnings about GPU or optimization. These are informational and don't affect functionality. To suppress:
```bash
TF_CPP_MIN_LOG_LEVEL=2 uvicorn main:app --reload
```

**CORS errors in browser**

The backend allows all origins by default (`allow_origins=["*"]`). If you see CORS errors, verify:
1. The backend is running on the expected port
2. `VITE_API_URL` in `.env` matches the backend URL

**Model version switching returns 404**

Ensure the version directory exists under `models/` and contains all required files:
- `lstm_rul_model.keras`
- `rf_health_model.joblib`
- `isolation_forest_model.joblib`
- `scaler.joblib`

**Frontend build fails — TypeScript errors**

```bash
cd frontend
npx tsc --noEmit  # Check for type errors
npm run build     # Full build
```

**Database locked errors**

SQLite doesn't handle high concurrency well. For production with concurrent users, consider migrating to PostgreSQL.

### Model Memory Usage

Each model version loads approximately:
- LSTM: ~5–20 MB
- Random Forest: ~10–50 MB
- Isolation Forest: ~5–20 MB
- Scaler: <1 MB

Total: ~20–90 MB per loaded version. Only one version is loaded at a time (the active version).
