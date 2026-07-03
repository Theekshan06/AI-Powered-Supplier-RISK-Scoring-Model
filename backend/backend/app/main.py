"""
FastAPI backend for the Supplier Risk Scoring & Recommendation system.

On startup:
  1. Loads the CSV dataset
  2. Runs feature engineering (risk scores, categories, supplier scores)
  3. Loads a cached model if present, otherwise trains a new one
All of this is kept in memory so endpoints respond instantly afterwards.

Run with:
    uvicorn app.main:app --reload
"""

from __future__ import annotations

import os
from typing import Optional

import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app import model as model_module
from app import pipeline

CSV_PATH = os.path.join(os.path.dirname(__file__), "..", "supplier_dataset_final.csv")

app = FastAPI(
    title="Supplier Risk Scoring API",
    description="Risk scoring, EDA, ML classification, and supplier recommendations.",
    version="1.0.0",
)

# Allow the React dev server (and any frontend) to call this API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this to your frontend's URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# In-memory state, populated at startup
# ---------------------------------------------------------------------------
state: dict = {
    "raw_df": None,
    "df": None,  # feature-engineered dataframe
    "model": None,
    "metrics": None,
}


@app.on_event("startup")
def startup_event() -> None:
    if not os.path.exists(CSV_PATH):
        # Don't crash the server if the CSV isn't there yet — endpoints will
        # report a clear error until /upload-data or the file is placed.
        return
    _load_and_prepare()


def _load_and_prepare() -> None:
    raw_df = pipeline.load_dataset(CSV_PATH)
    df = pipeline.engineer_features(raw_df)

    state["raw_df"] = raw_df
    state["df"] = df

    cached_model = model_module.load_model()
    if cached_model is not None:
        state["model"] = cached_model
        state["metrics"] = None  # unknown until retrained
    else:
        trained_model, metrics = model_module.train_model(df)
        state["model"] = trained_model
        state["metrics"] = metrics


def _ensure_data_loaded() -> pd.DataFrame:
    if state["df"] is None:
        raise HTTPException(
            status_code=503,
            detail="Dataset not loaded yet. Place supplier_dataset_final.csv next to the backend or call /train.",
        )
    return state["df"]


# ---------------------------------------------------------------------------
# Request / response schemas
# ---------------------------------------------------------------------------
class PredictRequest(BaseModel):
    delivery_risk: float
    quality_risk: float
    historical_risk: float


class PredictResponse(BaseModel):
    risk_category: str
    explanation: list[str]


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
@app.get("/")
def root():
    return {"status": "ok", "message": "Supplier Risk Scoring API is running."}


@app.get("/eda")
def get_eda():
    """Summary stats, outliers, correlation matrix — same as the EDA section."""
    raw_df = state["raw_df"]
    if raw_df is None:
        raise HTTPException(status_code=503, detail="Dataset not loaded yet.")
    return pipeline.run_eda(raw_df)


@app.get("/suppliers")
def get_suppliers(product: Optional[str] = None, risk_category: Optional[str] = None):
    """
    Returns the full feature-engineered supplier table, optionally filtered
    by product name and/or risk category (Green / Amber / Red).
    """
    df = _ensure_data_loaded()
    result = df

    if product:
        result = result[result["Product_Name"] == product]
    if risk_category:
        result = result[result["Risk_Category"] == risk_category]

    return result.to_dict(orient="records")


@app.get("/products")
def get_products():
    """List of distinct product names, useful for populating a dropdown."""
    df = _ensure_data_loaded()
    return sorted(df["Product_Name"].unique().tolist())


@app.get("/risk-summary")
def get_risk_summary():
    """Counts of suppliers per Risk_Category — good for a pie/bar chart."""
    df = _ensure_data_loaded()
    return df.groupby("Risk_Category").size().to_dict()


@app.get("/cost-comparison")
def get_cost_comparison():
    """Per-product supplier comparison sorted by Supplier_Score (lower = better)."""
    df = _ensure_data_loaded()
    return pipeline.compare_costs_by_product(df)


@app.get("/recommend")
def get_all_recommendations():
    """Best supplier recommendation for every product."""
    df = _ensure_data_loaded()
    return pipeline.recommend_all_products(df)


@app.get("/recommend/{product_name}")
def get_recommendation(product_name: str):
    """Best supplier recommendation for a single product."""
    df = _ensure_data_loaded()
    group = df[df["Product_Name"] == product_name]
    if group.empty:
        raise HTTPException(status_code=404, detail=f"Product '{product_name}' not found.")
    return pipeline.recommend_for_product(group)


@app.post("/predict", response_model=PredictResponse)
def predict_risk(payload: PredictRequest):
    """
    Predicts a Risk_Category from raw risk feature values using the trained
    RandomForest model, plus a human-readable explanation.
    """
    if state["model"] is None:
        raise HTTPException(status_code=503, detail="Model not trained yet. Call /train first.")

    category = model_module.predict_risk_category(
        state["model"], payload.delivery_risk, payload.quality_risk, payload.historical_risk
    )
    explanation = pipeline.explain_supplier(
        payload.delivery_risk, payload.quality_risk, payload.historical_risk
    )
    return PredictResponse(risk_category=category, explanation=explanation)


@app.post("/train")
def retrain_model():
    """Retrains the RandomForest on the currently loaded dataset and returns metrics."""
    df = _ensure_data_loaded()
    trained_model, metrics = model_module.train_model(df)
    state["model"] = trained_model
    state["metrics"] = metrics
    return metrics


@app.get("/model-metrics")
def get_model_metrics():
    """Returns accuracy/classification report from the last training run."""
    if state["metrics"] is None:
        raise HTTPException(
            status_code=404,
            detail="No metrics available — model was loaded from cache. Call /train to regenerate metrics.",
        )
    return state["metrics"]
