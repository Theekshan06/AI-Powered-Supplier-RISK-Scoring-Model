"""
ML model training + persistence.

Mirrors the original RandomForestClassifier training block, but wrapped
so the API can either train fresh or load a cached model from disk.
"""

from __future__ import annotations

import os

import joblib
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import train_test_split

MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "supplier_model_final.pkl")

FEATURE_COLUMNS = ["Delivery_Risk", "Quality_Risk", "Historical_Risk"]
TARGET_COLUMN = "Risk_Category"


def train_model(df: pd.DataFrame) -> tuple[RandomForestClassifier, dict]:
    """Trains the RandomForest exactly as in the original script and saves it."""
    X = df[FEATURE_COLUMNS]
    y = df[TARGET_COLUMN]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    report = classification_report(y_test, y_pred, output_dict=True)

    joblib.dump(model, MODEL_PATH)

    metrics = {"accuracy": float(accuracy), "classification_report": report}
    return model, metrics


def load_model() -> RandomForestClassifier | None:
    """Loads a previously trained model from disk, or None if not yet trained."""
    if os.path.exists(MODEL_PATH):
        return joblib.load(MODEL_PATH)
    return None


def predict_risk_category(
    model: RandomForestClassifier, delivery_risk: float, quality_risk: float, historical_risk: float
) -> str:
    """Predicts a single Risk_Category from raw feature values."""
    df = pd.DataFrame(
        [[delivery_risk, quality_risk, historical_risk]], columns=FEATURE_COLUMNS
    )
    return model.predict(df)[0]
