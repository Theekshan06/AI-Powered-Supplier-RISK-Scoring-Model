# Supplier Risk Intelligence System

An end-to-end supplier risk scoring, ML classification, and recommendation platform — built with **FastAPI**, **React**, and **scikit-learn**.

Every supplier is automatically scored, classified as 🟢 Green / 🟡 Amber / 🔴 Red, and the best supplier per product is recommended based on a balance of risk and cost.

---

## Features

- **Automated risk scoring** — weighted formula across delivery performance, quality score, and historical incidents
- **ML classification** — Random Forest model trained on your supplier data, classifies any new supplier instantly
- **Recommendation engine** — picks the safest, cheapest supplier per product automatically
- **Interactive dashboard** — filterable supplier table, recommendation cards, live risk predictor
- **Charts & analytics** — delivery histogram, quality by supplier, price vs quality scatter, correlation heatmap
- **REST API** — 10+ endpoints, fully documented via Swagger UI at `/docs`

---

## Project Structure

```
supplier-risk-app/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py          # FastAPI app — all endpoints
│   │   ├── pipeline.py      # Risk scoring, feature engineering, recommendation logic
│   │   └── model.py         # ML model training, saving, loading, prediction
│   ├── supplier_dataset_final.csv   # ← your data file goes here
│   └── requirements.txt
│
└── frontend/
    ├── src/
    │   ├── api.js            # Axios client — all backend calls
    │   ├── App.jsx           # Root component — tab navigation
    │   ├── App.css           # Design system / tokens
    │   └── components/
    │       ├── RiskSummaryChart.jsx     # Risk distribution bar chart
    │       ├── SupplierTable.jsx        # Filterable supplier ledger
    │       ├── RecommendationPanel.jsx  # Best supplier per product cards
    │       ├── RiskPredictor.jsx        # Live ML prediction form
    │       ├── ChartsPage.jsx           # Charts tab layout
    │       ├── DeliveryHistogram.jsx    # Delivery performance histogram
    │       ├── QualityBySupplier.jsx    # Avg quality bar chart
    │       ├── PriceVsQuality.jsx       # Price vs quality scatter plot
    │       ├── CorrelationHeatmap.jsx   # Correlation matrix heatmap
    │       └── RiskBadge.jsx            # Green / Amber / Red badge
    ├── .env.example
    ├── package.json
    └── vite.config.js
```

---

## Prerequisites

| Tool | Version | Download |
|---|---|---|
| Python | 3.9+ | https://python.org |
| Node.js | 18+ (LTS) | https://nodejs.org |
| npm | comes with Node | — |

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/supplier-risk-app.git
cd supplier-risk-app
```

### 2. Add your dataset

Place your supplier CSV file inside the `backend/` folder:

```
backend/supplier_dataset_final.csv
```

The CSV must have these columns:

| Column | Type | Description |
|---|---|---|
| `Supplier_Name` | string | Name of the supplier |
| `Product_Name` | string | Name of the product |
| `Product_Price` | float | Unit price |
| `Delivery_Performance` | float | Score 0–100 (higher = better) |
| `Quality_Score` | float | Score 0–100 (higher = better) |
| `Historical_Incidents` | int | Number of past incidents |

---

### 3. Run the Backend

```bash
cd backend

# Create and activate a virtual environment
python -m venv env

# Windows
.\env\Scripts\Activate.ps1

# macOS / Linux
source env/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn app.main:app --reload
```

Backend runs at **http://localhost:8000**

Visit **http://localhost:8000/docs** for the interactive Swagger UI.

---

### 4. Run the Frontend

Open a **new terminal window** (keep the backend running):

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Health check |
| `GET` | `/eda` | Summary stats, outliers, correlation matrix |
| `GET` | `/suppliers` | All suppliers (filter by `?product=` or `?risk_category=`) |
| `GET` | `/products` | List of distinct product names |
| `GET` | `/risk-summary` | Count of suppliers per risk category |
| `GET` | `/cost-comparison` | Per-product supplier comparison sorted by score |
| `GET` | `/recommend` | Best supplier recommendation for all products |
| `GET` | `/recommend/{product_name}` | Best supplier for a specific product |
| `POST` | `/predict` | Predict risk category from raw feature values |
| `POST` | `/train` | Retrain the ML model, returns accuracy + report |
| `GET` | `/model-metrics` | Accuracy and classification report from last training |

### Example — predict risk category

```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"delivery_risk": 75, "quality_risk": 80, "historical_risk": 90}'
```

Response:
```json
{
  "risk_category": "Red",
  "explanation": [
    "Delivery Risk is 75.0 (Very High)",
    "Quality Risk is 80.0 (Very High)",
    "Historical Risk is 90.0 (Very High)"
  ]
}
```

---

## Risk Scoring Formula

Each supplier receives a weighted **Overall Risk Score** from 0 to 100 (lower = safer):

```
Delivery Risk    = 100 − Delivery_Performance
Quality Risk     = 100 − Quality_Score
Historical Risk  = MinMax normalised(Historical_Incidents) scaled to 0–100

Risk Score = (0.40 × Delivery Risk)
           + (0.35 × Quality Risk)
           + (0.25 × Historical Risk)
```

### Classification thresholds

| Category | Score Range | Meaning |
|---|---|---|
| 🟢 Green | 0 – 30 | Low risk — preferred supplier |
| 🟡 Amber | 31 – 60 | Moderate risk — monitor closely |
| 🔴 Red | 61 – 100 | High risk — avoid or escalate |

---

## Recommendation Logic

For each product, the engine:

1. Prefers **Green** suppliers — falls back to Amber, then all suppliers if none exist
2. Finds the supplier with the **lowest risk score**
3. Among suppliers within **10 risk points** of the best, picks the **cheapest**

This ensures every recommendation is both risk-safe and cost-optimised.

---

## ML Model

- **Algorithm:** Random Forest Classifier (`n_estimators=100`)
- **Features:** `Delivery_Risk`, `Quality_Risk`, `Historical_Risk`
- **Target:** `Risk_Category` (Green / Amber / Red)
- **Train/test split:** 80/20
- **Persistence:** saved to `supplier_model_final.pkl` via joblib — reloaded on server restart without retraining
- **Retrain on demand:** `POST /train`

---

## Environment Variables

Create a `.env` file in the `frontend/` folder to override the backend URL:

```env
VITE_API_BASE_URL=http://localhost:8000
```

For production, point this at your deployed backend URL:

```env
VITE_API_BASE_URL=https://your-api.onrender.com
```

---

## Deployment

### Backend → Render.com

1. Push the `backend/` folder to a GitHub repository
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect the repository and set:
   - **Build command:** `pip install -r requirements.txt`
   - **Start command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Deploy — your API will be live at `https://your-app.onrender.com`

### Frontend → Vercel

1. Push the `frontend/` folder to a GitHub repository
2. Go to [vercel.com](https://vercel.com) → New Project → Import repository
3. Add environment variable: `VITE_API_BASE_URL=https://your-api.onrender.com`
4. Deploy — your dashboard will be live at `https://your-app.vercel.app`

---

## Tech Stack

| Layer | Technology |
|---|---|
| Data & ML | Python, pandas, NumPy, scikit-learn |
| Backend API | FastAPI, Uvicorn |
| ML persistence | joblib |
| Frontend | React 19, Vite 8 |
| Charts | Recharts |
| HTTP client | Axios |
| Backend hosting | Render.com |
| Frontend hosting | Vercel |

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## License

This project is licensed under the MIT License.
