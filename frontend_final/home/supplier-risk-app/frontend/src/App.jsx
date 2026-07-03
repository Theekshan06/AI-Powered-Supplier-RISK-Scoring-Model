import { useEffect, useState } from "react";
import "./App.css";
import api from "./api";
import RiskSummaryChart from "./components/RiskSummaryChart";
import SupplierTable from "./components/SupplierTable";
import RecommendationPanel from "./components/RecommendationPanel";
import RiskPredictor from "./components/RiskPredictor";
import ChartsPage from "./components/ChartsPage";

export default function App() {
  const [tab, setTab] = useState("dashboard"); // "dashboard" | "charts"
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [riskSummary, setRiskSummary] = useState({});
  const [recommendations, setRecommendations] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function loadAll() {
      try {
        const [suppliersData, productsData, summaryData, recsData] = await Promise.all([
          api.getSuppliers(),
          api.getProducts(),
          api.getRiskSummary(),
          api.getAllRecommendations(),
        ]);
        if (!isMounted) return;
        setSuppliers(suppliersData);
        setProducts(productsData);
        setRiskSummary(summaryData);
        setRecommendations(recsData);
      } catch (err) {
        if (!isMounted) return;
        setError(
          err.response?.data?.detail ||
            "Could not reach the backend. Confirm FastAPI is running on http://localhost:8000."
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadAll();
    return () => { isMounted = false; };
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <p className="eyebrow">Procurement / risk ops</p>
          <h1>Supplier Risk Ledger</h1>
        </div>
        <div className="status">
          <span className={`status-dot ${error ? "down" : loading ? "" : "up"}`} />
          {error ? "Backend unreachable" : loading ? "Loading…" : `${suppliers.length} suppliers tracked`}
        </div>
      </header>

      {/* Tab bar */}
      <div className="tab-bar">
        <button
          className={`tab-btn ${tab === "dashboard" ? "active" : ""}`}
          onClick={() => setTab("dashboard")}
        >
          Dashboard
        </button>
        <button
          className={`tab-btn ${tab === "charts" ? "active" : ""}`}
          onClick={() => setTab("charts")}
        >
          Charts &amp; Analytics
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {loading && !error && <p className="state-msg">Fetching supplier data…</p>}

      {!loading && !error && tab === "dashboard" && (
        <>
          <div className="grid">
            <div className="panel">
              <h2>Risk distribution</h2>
              <RiskSummaryChart summary={riskSummary} />
            </div>
            <RiskPredictor />
          </div>
          <div style={{ marginBottom: "1.5rem" }}>
            <RecommendationPanel recommendations={recommendations} />
          </div>
          <SupplierTable suppliers={suppliers} products={products} />
        </>
      )}

      {!loading && !error && tab === "charts" && (
        <ChartsPage />
      )}
    </div>
  );
}
