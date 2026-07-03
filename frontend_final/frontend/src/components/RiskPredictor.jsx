import { useState } from "react";
import api from "../api";
import RiskBadge from "./RiskBadge";

export default function RiskPredictor() {
  const [form, setForm] = useState({ delivery_risk: "", quality_risk: "", historical_risk: "" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const payload = {
        delivery_risk: parseFloat(form.delivery_risk),
        quality_risk: parseFloat(form.quality_risk),
        historical_risk: parseFloat(form.historical_risk),
      };
      const data = await api.predictRisk(payload);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Prediction failed. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const isValid =
    form.delivery_risk !== "" && form.quality_risk !== "" && form.historical_risk !== "";

  return (
    <div className="panel">
      <h2>Risk predictor</h2>
      <form onSubmit={handleSubmit}>
        <div className="predictor-row">
          <div className="field">
            <label>Delivery risk</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={form.delivery_risk}
              onChange={handleChange("delivery_risk")}
              placeholder="0–100"
              required
            />
          </div>
          <div className="field">
            <label>Quality risk</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={form.quality_risk}
              onChange={handleChange("quality_risk")}
              placeholder="0–100"
              required
            />
          </div>
          <div className="field">
            <label>Historical risk</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="100"
              value={form.historical_risk}
              onChange={handleChange("historical_risk")}
              placeholder="0–100"
              required
            />
          </div>
        </div>
        <button type="submit" className="predict-btn" disabled={!isValid || loading}>
          {loading ? "Predicting…" : "Predict risk category"}
        </button>
      </form>

      {error && <div className="error-banner" style={{ marginTop: "1rem" }}>{error}</div>}

      {result && (
        <div className="predict-result">
          <RiskBadge category={result.risk_category} />
          <ul>
            {result.explanation.map((reason, i) => (
              <li key={i}>{reason}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
