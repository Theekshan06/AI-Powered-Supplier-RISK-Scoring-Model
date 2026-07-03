import RiskBadge from "./RiskBadge";

export default function RecommendationPanel({ recommendations }) {
  const entries = Object.entries(recommendations);

  return (
    <div className="panel">
      <h2>
        Recommended supplier <span className="count">per product</span>
      </h2>
      <div className="rec-grid">
        {entries.map(([product, rec]) => (
          <div key={product} className={`rec-card ${rec.Risk_Category}`}>
            <div className="product">{product}</div>
            <div className="supplier">{rec.Supplier_Name}</div>
            <div className="meta">
              <span>${rec.Product_Price.toFixed(2)}</span>
              <RiskBadge category={rec.Risk_Category} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
