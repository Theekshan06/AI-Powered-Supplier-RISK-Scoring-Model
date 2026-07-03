"""
Core data pipeline: feature engineering + risk scoring + cost comparison +
recommendation engine.

This is a direct refactor of the original notebook-style script into
reusable functions, so the API layer can call them on demand instead of
re-running a flat script top-to-bottom.
"""

from __future__ import annotations

import pandas as pd
from sklearn.preprocessing import MinMaxScaler

RISK_THRESHOLD = 10  # Maximum acceptable risk difference for "close to best"


def load_dataset(csv_path: str) -> pd.DataFrame:
    """Load the raw supplier CSV."""
    return pd.read_csv(csv_path)


def run_eda(df: pd.DataFrame) -> dict:
    """Compute the same summary stats as the original EDA section."""
    Q1 = df["Product_Price"].quantile(0.25)
    Q3 = df["Product_Price"].quantile(0.75)
    IQR = Q3 - Q1
    outliers = df[
        (df["Product_Price"] < Q1 - 1.5 * IQR)
        | (df["Product_Price"] > Q3 + 1.5 * IQR)
    ]

    corr = df.corr(numeric_only=True)

    return {
        "avg_delivery_performance": float(df["Delivery_Performance"].mean()),
        "avg_quality_score": float(df["Quality_Score"].mean()),
        "max_price": float(df["Product_Price"].max()),
        "min_price": float(df["Product_Price"].min()),
        "null_counts": df.isnull().sum().to_dict(),
        "outlier_count": int(len(outliers)),
        "outlier_rows": outliers.to_dict(orient="records"),
        "correlation_matrix": corr.round(3).to_dict(),
    }


def classify_risk(score: float) -> str:
    """Same thresholding logic as the original script."""
    if score <= 30:
        return "Green"
    elif score <= 60:
        return "Amber"
    else:
        return "Red"


def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Adds Delivery_Risk, Quality_Risk, Historical_Risk, Risk_Score,
    Risk_Category, Normalized_Price, Normalized_Risk, Supplier_Score.
    Returns a NEW dataframe (does not mutate the input).
    """
    df = df.copy()

    # Delivery / Quality risk are inverses of their performance scores
    df["Delivery_Risk"] = 100 - df["Delivery_Performance"]
    df["Quality_Risk"] = 100 - df["Quality_Score"]

    # Historical risk: scale Historical_Incidents into 0-100
    hist_scaler = MinMaxScaler(feature_range=(0, 100))
    df["Historical_Risk"] = hist_scaler.fit_transform(df[["Historical_Incidents"]])

    # Weighted overall risk score
    df["Risk_Score"] = (
        0.40 * df["Delivery_Risk"]
        + 0.35 * df["Quality_Risk"]
        + 0.25 * df["Historical_Risk"]
    )

    df["Risk_Category"] = df["Risk_Score"].apply(classify_risk)

    # Cost comparison normalization
    price_scaler = MinMaxScaler()
    risk_scaler = MinMaxScaler()
    df["Normalized_Price"] = price_scaler.fit_transform(df[["Product_Price"]])
    df["Normalized_Risk"] = risk_scaler.fit_transform(df[["Risk_Score"]])

    # Lower Supplier_Score is better (balances risk & price 50/50)
    df["Supplier_Score"] = 0.5 * df["Normalized_Risk"] + 0.5 * df["Normalized_Price"]

    return df


def explain_supplier(delivery: float, quality: float, history: float) -> list[str]:
    """Same explanation logic as the original script."""
    reasons = []
    if delivery >= 70:
        reasons.append(f"Delivery Risk is {delivery} (Very High)")
    if quality >= 70:
        reasons.append(f"Quality Risk is {quality} (Very High)")
    if history >= 70:
        reasons.append(f"Historical Risk is {history} (Very High)")
    if not reasons:
        reasons.append("All risk factors are within acceptable limits.")
    return reasons


def compare_costs_by_product(df: pd.DataFrame) -> dict:
    """Mirrors the COST COMPARISON loop: per-product supplier comparison table."""
    result = {}
    for product, group in df.groupby("Product_Name"):
        comparison = group.sort_values("Supplier_Score")
        result[product] = comparison[
            ["Supplier_Name", "Product_Price", "Risk_Score", "Supplier_Score"]
        ].to_dict(orient="records")
    return result


def recommend_for_product(group: pd.DataFrame) -> dict:
    """
    Mirrors the RECOMMENDATION ENGINE step-by-step logic for a single
    product's group of suppliers.
    """
    green = group[group["Risk_Category"] == "Green"]

    if not green.empty:
        candidates = green
    else:
        amber = group[group["Risk_Category"] == "Amber"]
        candidates = amber if not amber.empty else group

    min_risk = candidates["Risk_Score"].min()
    close_risk = candidates[candidates["Risk_Score"] <= min_risk + RISK_THRESHOLD]

    recommended = close_risk.loc[close_risk["Product_Price"].idxmin()]

    return {
        "Supplier_Name": recommended["Supplier_Name"],
        "Product_Price": float(recommended["Product_Price"]),
        "Risk_Score": float(recommended["Risk_Score"]),
        "Risk_Category": recommended["Risk_Category"],
    }


def recommend_all_products(df: pd.DataFrame) -> dict:
    """Runs recommend_for_product across every Product_Name group."""
    return {
        product: recommend_for_product(group)
        for product, group in df.groupby("Product_Name")
    }
