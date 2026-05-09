import os
import joblib
import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel
from train_model import METRICS_PATH, MODEL_PATH, train_and_save

app = FastAPI(title="SecurePay AI ML Service", version="1.0.0")


class PredictRequest(BaseModel):
  amount: float
  location: str
  deviceType: str
  transactionType: str
  recentTransactionCount: int = 1


if not os.path.exists(MODEL_PATH) or not os.path.exists(METRICS_PATH):
  train_and_save()

model = joblib.load(MODEL_PATH)
metrics = joblib.load(METRICS_PATH)


@app.get("/health")
def health():
  return {"message": "ML service is running"}


@app.get("/metrics")
def get_metrics():
  return metrics


@app.post("/predict")
def predict(payload: PredictRequest):
  # Extra rule layer + ML probability keeps the system interpretable for beginners.
  rule_score = 0
  if payload.amount > 3000:
    rule_score += 1
  if payload.recentTransactionCount >= 6:
    rule_score += 1
  if payload.location.lower() in {"nigeria", "brazil"}:
    rule_score += 1
  if payload.deviceType.lower() == "unknown":
    rule_score += 1

  frame = pd.DataFrame(
    [
      {
        "amount": payload.amount,
        "location": payload.location,
        "deviceType": payload.deviceType,
        "transactionType": payload.transactionType,
        "recentTransactionCount": payload.recentTransactionCount
      }
    ]
  )
  proba = float(model.predict_proba(frame)[0][1])

  # Blend ML signal with rule score for stable behavior.
  blended = min(0.99, max(0.01, (proba * 0.7) + ((rule_score / 4) * 0.3)))
  is_fraud = blended >= 0.5

  return {
    "isFraud": is_fraud,
    "fraudProbability": round(blended, 4)
  }
