import os
from datetime import datetime, timezone

from sqlalchemy import create_engine, desc
from sqlalchemy.orm import sessionmaker, Session

from models_db import Base, Prediction

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "data", "predictions.db")

engine = create_engine(
    f"sqlite:///{DB_PATH}", connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(bind=engine)


def init_db():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    Base.metadata.create_all(bind=engine)


def get_db() -> Session:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def save_prediction(
    endpoint: str,
    input_summary: str,
    rul_prediction=None,
    health_status=None,
    health_confidence=None,
    anomaly_flag=None,
    anomaly_score=None,
    model_version=None,
):
    db = SessionLocal()
    try:
        record = Prediction(
            timestamp=datetime.now(timezone.utc),
            endpoint=endpoint,
            input_summary=input_summary,
            rul_prediction=rul_prediction,
            health_status=health_status,
            health_confidence=health_confidence,
            anomaly_flag=anomaly_flag,
            anomaly_score=anomaly_score,
            model_version=model_version,
        )
        db.add(record)
        db.commit()
    finally:
        db.close()


def get_history(limit: int = 100):
    db = SessionLocal()
    try:
        rows = db.query(Prediction).order_by(desc(Prediction.id)).limit(limit).all()
        return [
            {
                "id": r.id,
                "timestamp": r.timestamp.isoformat() if r.timestamp else None,
                "endpoint": r.endpoint,
                "input_summary": r.input_summary,
                "rul_prediction": r.rul_prediction,
                "health_status": r.health_status,
                "health_confidence": r.health_confidence,
                "anomaly_flag": r.anomaly_flag,
                "anomaly_score": r.anomaly_score,
                "model_version": r.model_version,
            }
            for r in rows
        ]
    finally:
        db.close()
