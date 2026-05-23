import asyncio
import pytest
from httpx import AsyncClient, ASGITransport
from backend.main import app, lifespan

# ---------------------------------------------------------------------------
# Fixture: trigger FastAPI lifespan (loads models) once per session
# ---------------------------------------------------------------------------

_lifespan_entered = False


@pytest.fixture(autouse=True)
def ensure_models():
    """Load models via the app lifespan if not already loaded."""
    global _lifespan_entered
    if not _lifespan_entered:

        async def _enter():
            ctx = lifespan(app)
            await ctx.__aenter__()

        asyncio.get_event_loop().run_until_complete(_enter())
        _lifespan_entered = True


# ---------------------------------------------------------------------------
# Fixture: realistic 30-timestep, 16-feature sensor input
# 14 sensors + 2 op_settings per timestep
# ---------------------------------------------------------------------------

SAMPLE_ROW = [
    518.67,
    642.15,
    1589.70,
    554.36,
    2388.06,  # sensors 2-8 (selected)
    9046.19,
    47.47,
    521.66,
    2388.02,
    8138.62,  # sensors 9-14
    8.4195,
    392.0,
    38.95,
    23.4190,  # sensors 15-21 (selected)
    0.0003,
    0.0001,  # op_setting_1, op_setting_2
]

SAMPLE_INPUT = {"sensor_readings": [SAMPLE_ROW] * 30}


# ---------------------------------------------------------------------------
# Helper: get an async test client
# ---------------------------------------------------------------------------


@pytest.fixture
def transport():
    return ASGITransport(app=app)


# ---------------------------------------------------------------------------
# Tests
# ---------------------------------------------------------------------------


@pytest.mark.asyncio
async def test_health_endpoint(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        resp = await client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert "active_model_version" in data


@pytest.mark.asyncio
async def test_predict_rul(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        resp = await client.post("/predict/rul", json=SAMPLE_INPUT)
    assert resp.status_code == 200
    data = resp.json()
    assert "rul" in data
    assert "unit" in data
    assert isinstance(data["rul"], (int, float))
    assert data["rul"] >= 0
    assert data["unit"] == "cycles"


@pytest.mark.asyncio
async def test_predict_health(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        resp = await client.post("/predict/health", json=SAMPLE_INPUT)
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] in ["Healthy", "Warning", "Critical"]
    assert isinstance(data["confidence"], float)
    assert 0.0 <= data["confidence"] <= 1.0


@pytest.mark.asyncio
async def test_detect_anomaly(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        resp = await client.post("/detect/anomaly", json=SAMPLE_INPUT)
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data["is_anomaly"], bool)
    assert isinstance(data["score"], float)


@pytest.mark.asyncio
async def test_get_metrics(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        resp = await client.get("/model/metrics")
    assert resp.status_code == 200
    data = resp.json()
    assert "lstm_rul" in data
    assert "random_forest_health" in data


@pytest.mark.asyncio
async def test_get_training_history(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        resp = await client.get("/model/training-history")
    assert resp.status_code == 200


@pytest.mark.asyncio
async def test_get_history(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        resp = await client.get("/history")
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)
