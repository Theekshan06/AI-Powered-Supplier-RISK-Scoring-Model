import { useEffect, useState } from "react";
import api from "../api";
import DeliveryHistogram from "./DeliveryHistogram";
import QualityBySupplier from "./QualityBySupplier";
import PriceVsQuality from "./PriceVsQuality";
import CorrelationHeatmap from "./CorrelationHeatmap";

export default function ChartsPage() {
  const [suppliers, setSuppliers] = useState([]);
  const [corrMatrix, setCorrMatrix] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [suppliersData, edaData] = await Promise.all([
          api.getSuppliers(),
          api.getEda(),
        ]);
        if (!mounted) return;
        setSuppliers(suppliersData);
        setCorrMatrix(edaData.correlation_matrix);
      } catch (err) {
        if (!mounted) return;
        setError(err.response?.data?.detail || "Failed to load chart data.");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, []);

  if (loading) return <p className="state-msg">Loading charts…</p>;
  if (error) return <div className="error-banner">{error}</div>;

  return (
    <div>
      {/* Row 1: Histogram + Quality by Supplier */}
      <div className="grid" style={{ marginBottom: "1.5rem", alignItems: "start" }}>
        <DeliveryHistogram suppliers={suppliers} />
        <QualityBySupplier suppliers={suppliers} />
      </div>

      {/* Row 2: Scatter + Heatmap */}
      <div className="grid" style={{ marginBottom: "1.5rem", alignItems: "start" }}>
        <PriceVsQuality suppliers={suppliers} />
        <CorrelationHeatmap corrMatrix={corrMatrix} />
      </div>
    </div>
  );
}
