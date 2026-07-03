/**
 * Mirrors: plt.scatter(df["Product_Price"], df["Quality_Score"])
 *
 * Each dot is a supplier row, coloured by Risk_Category so you can
 * spot cheap-but-risky vs expensive-but-safe suppliers at a glance.
 */
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const CATEGORY_COLORS = {
  Green: "var(--green)",
  Amber: "var(--amber)",
  Red: "var(--red)",
};

const CATEGORIES = ["Green", "Amber", "Red"];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid var(--ink-100)",
        borderRadius: 3,
        padding: "0.6rem 0.8rem",
        fontFamily: "var(--font-mono)",
        fontSize: 12,
        lineHeight: 1.7,
      }}
    >
      <div style={{ fontWeight: 600 }}>{d.Supplier_Name}</div>
      <div>{d.Product_Name}</div>
      <div>Price: ${d.Product_Price?.toFixed(2)}</div>
      <div>Quality: {d.Quality_Score?.toFixed(1)}</div>
      <div>Risk: {d.Risk_Category}</div>
    </div>
  );
};

export default function PriceVsQuality({ suppliers }) {
  const byCategory = CATEGORIES.reduce((acc, cat) => {
    acc[cat] = suppliers
      .filter((s) => s.Risk_Category === cat)
      .map((s) => ({
        x: s.Product_Price,
        y: s.Quality_Score,
        Supplier_Name: s.Supplier_Name,
        Product_Name: s.Product_Name,
        Product_Price: s.Product_Price,
        Quality_Score: s.Quality_Score,
        Risk_Category: s.Risk_Category,
      }));
    return acc;
  }, {});

  return (
    <div className="panel">
      <h2>Product price vs quality score</h2>
      <p className="chart-subtitle">Each dot is one supplier–product row, coloured by risk category</p>
      <ResponsiveContainer width="100%" height={320}>
        <ScatterChart margin={{ left: 0, right: 16, top: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--ink-100)" />
          <XAxis
            dataKey="x"
            type="number"
            name="Price"
            label={{
              value: "Product Price ($)",
              position: "insideBottom",
              offset: -4,
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              fill: "var(--ink-500)",
            }}
            tick={{ fontFamily: "var(--font-mono)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            dataKey="y"
            type="number"
            name="Quality"
            domain={[50, 100]}
            label={{
              value: "Quality Score",
              angle: -90,
              position: "insideLeft",
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              fill: "var(--ink-500)",
            }}
            tick={{ fontFamily: "var(--font-mono)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={44}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontFamily: "var(--font-mono)", fontSize: 12 }}
          />
          {CATEGORIES.map((cat) =>
            byCategory[cat]?.length ? (
              <Scatter
                key={cat}
                name={cat}
                data={byCategory[cat]}
                fill={CATEGORY_COLORS[cat]}
                opacity={0.8}
              />
            ) : null
          )}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
