/**
 * Mirrors: plt.hist(df["Delivery_Performance"], bins=20)
 *
 * Takes raw supplier rows and buckets Delivery_Performance into
 * 10 bins, then renders a BarChart as a histogram.
 */
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function buildHistogram(values, bins = 10) {
  if (!values.length) return [];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const width = (max - min) / bins;

  const buckets = Array.from({ length: bins }, (_, i) => ({
    range: `${(min + i * width).toFixed(0)}–${(min + (i + 1) * width).toFixed(0)}`,
    count: 0,
  }));

  values.forEach((v) => {
    const idx = Math.min(Math.floor((v - min) / width), bins - 1);
    buckets[idx].count += 1;
  });

  return buckets;
}

export default function DeliveryHistogram({ suppliers }) {
  const values = suppliers.map((s) => s.Delivery_Performance).filter(Boolean);
  const data = buildHistogram(values, 10);

  return (
    <div className="panel">
      <h2>Delivery performance distribution</h2>
      <p className="chart-subtitle">Frequency of delivery performance scores across all suppliers</p>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ left: 0, right: 16, top: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--ink-100)" />
          <XAxis
            dataKey="range"
            tick={{ fontFamily: "var(--font-mono)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontFamily: "var(--font-mono)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={28}
          />
          <Tooltip
            formatter={(v) => [v, "Suppliers"]}
            contentStyle={{ fontFamily: "var(--font-mono)", fontSize: 12 }}
          />
          <Bar dataKey="count" fill="var(--ink-800)" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
