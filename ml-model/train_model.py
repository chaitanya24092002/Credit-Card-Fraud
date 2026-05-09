import os
import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score, precision_score, recall_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

ARTIFACT_DIR = "artifacts"
MODEL_PATH = os.path.join(ARTIFACT_DIR, "fraud_model.joblib")
METRICS_PATH = os.path.join(ARTIFACT_DIR, "metrics.joblib")


def generate_synthetic_data(size=3000):
  rng = np.random.default_rng(seed=42)
  locations = np.array(["India", "USA", "Canada", "Germany", "Nigeria", "Brazil"])
  devices = np.array(["mobile", "desktop", "tablet", "unknown"])
  tx_types = np.array(["online", "pos", "atm", "transfer"])

  amount = rng.gamma(shape=2.2, scale=450, size=size)
  location = rng.choice(locations, size=size)
  device_type = rng.choice(devices, size=size)
  tx_type = rng.choice(tx_types, size=size)
  recent_count = rng.integers(1, 15, size=size)

  # Beginner-friendly fraud rule to generate labels for training.
  fraud_score = (
    (amount > 2500).astype(int)
    + (recent_count >= 6).astype(int)
    + np.isin(location, ["Nigeria", "Brazil"]).astype(int)
    + (device_type == "unknown").astype(int)
  )
  is_fraud = (fraud_score >= 2).astype(int)

  df = pd.DataFrame(
    {
      "amount": amount,
      "location": location,
      "deviceType": device_type,
      "transactionType": tx_type,
      "recentTransactionCount": recent_count,
      "isFraud": is_fraud
    }
  )
  return df


def train_and_save():
  os.makedirs(ARTIFACT_DIR, exist_ok=True)
  data = generate_synthetic_data()
  X = data.drop(columns=["isFraud"])
  y = data["isFraud"]

  X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
  )

  numeric_features = ["amount", "recentTransactionCount"]
  categorical_features = ["location", "deviceType", "transactionType"]

  preprocessor = ColumnTransformer(
    transformers=[
      ("num", StandardScaler(), numeric_features),
      ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_features)
    ]
  )

  model = Pipeline(
    steps=[
      ("preprocess", preprocessor),
      ("classifier", RandomForestClassifier(n_estimators=200, random_state=42))
    ]
  )
  model.fit(X_train, y_train)

  y_pred = model.predict(X_test)
  metrics = {
    "accuracy": float(accuracy_score(y_test, y_pred)),
    "precision": float(precision_score(y_test, y_pred)),
    "recall": float(recall_score(y_test, y_pred)),
    "f1Score": float(f1_score(y_test, y_pred)),
    "confusionMatrix": confusion_matrix(y_test, y_pred).tolist()
  }

  joblib.dump(model, MODEL_PATH)
  joblib.dump(metrics, METRICS_PATH)
  print("Model and metrics saved successfully.")
  return metrics


if __name__ == "__main__":
  print(train_and_save())
