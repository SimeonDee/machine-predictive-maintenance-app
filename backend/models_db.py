from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime
from sqlalchemy.orm import declarative_base

Base = declarative_base()


class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    timestamp = Column(DateTime, nullable=False)
    endpoint = Column(String, nullable=False)
    input_summary = Column(String)
    rul_prediction = Column(Float)
    health_status = Column(String)
    health_confidence = Column(Float)
    anomaly_flag = Column(Boolean)
    anomaly_score = Column(Float)
    model_version = Column(String)
