import { useMemo, useState } from "react";
import RiskBadge from "./RiskBadge";

export default function SupplierTable({ suppliers, products }) {
  const [productFilter, setProductFilter] = useState("");
  const [riskFilter, setRiskFilter] = useState("");

  const filtered = useMemo(() => {
    return suppliers.filter((s) => {
      if (productFilter && s.Product_Name !== productFilter) return false;
      if (riskFilter && s.Risk_Category !== riskFilter) return false;
      return true;
    });
  }, [suppliers, productFilter, riskFilter]);

  return (
    <div className="panel">
      <h2>
        Supplier ledger <span className="count">{filtered.length} of {suppliers.length}</span>
      </h2>

      <div className="filters">
        <select value={productFilter} onChange={(e) => setProductFilter(e.target.value)}>
          <option value="">All products</option>
          {products.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        {["Green", "Amber", "Red"].map((cat) => (
          <button
            key={cat}
            className={`filter-btn ${riskFilter === cat ? "active" : ""}`}
            onClick={() => setRiskFilter(riskFilter === cat ? "" : cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>Supplier</th>
              <th>Product</th>
              <th className="num">Price</th>
              <th className="num">Risk score</th>
              <th>Category</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s, i) => (
              <tr key={`${s.Supplier_Name}-${s.Product_Name}-${i}`}>
                <td>{s.Supplier_Name}</td>
                <td>{s.Product_Name}</td>
                <td className="num">${Number(s.Product_Price).toFixed(2)}</td>
                <td className="num">{Number(s.Risk_Score).toFixed(1)}</td>
                <td><RiskBadge category={s.Risk_Category} /></td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="state-msg">No suppliers match these filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
