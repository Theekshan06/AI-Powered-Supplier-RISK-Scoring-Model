/**
 * Mirrors: avg_quality = df.groupby("Supplier_Name")["Quality_Score"].mean()
 *          avg_quality.plot(kind="bar")
 *
 * Groups suppliers by name, averages their Quality_Score, sorts descending.
 */
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";

export default function QualityBySupplier({ suppliers }) {
  // Group and average
  const grouped = {};
  suppliers.forEach((s) => {
    if (!grouped[s.Supplier_Name]) grouped[s.Supplier_Name] = [];
    grouped[s.Supplier_Name].push(s.Quality_Score);
  });

  const data = Object.entries(grouped)
    .map(([name, scores]) => ({
      name,
      avg: parseFloat((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)),
    }))
    .sort((a, b) => b.avg - a.avg);

  const overall = data.reduce((s, d) => s + d.avg, 0) / data.length;

  const getColor = (avg) => {
    if (avg >= 80) return "var(--green)";
    if (avg >= 65) return "var(--amber)";
    return "var(--red)";
  };

  return (
    <div className="panel">
      <h2>Average quality score by supplier</h2>
      <p className="chart-subtitle">
        Sorted highest to lowest — dashed line shows overall average ({overall.toFixed(1)})
      </p>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ left: 0, right: 16, top: 8, bottom: 80 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--ink-100)" />
          <XAxis
            dataKey="name"
            tick={{ fontFamily: "var(--font-mono)", fontSize: 9 }}
            angle={-45}
            textAnchor="end"
            interval={0}
            axisLine={false}
            tickLine={false}
            height={80}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontFamily: "var(--font-mono)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={28}
          />
          <Tooltip
            formatter={(v) => [`${v}`, "Avg quality"]}
            contentStyle={{ fontFamily: "var(--font-mono)", fontSize: 12 }}
          />
          <ReferenceLine
            y={overall}
            stroke="var(--ink-500)"
            strokeDasharray="4 3"
            label={{ value: "avg", position: "insideTopRight", fontSize: 10, fontFamily: "var(--font-mono)" }}
          />
          <Bar dataKey="avg" radius={[3, 3, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={getColor(entry.avg)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
