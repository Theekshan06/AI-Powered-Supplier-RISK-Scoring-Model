import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from "recharts";

const COLORS = { Green: "#2f7a4d", Amber: "#b6741b", Red: "#a8362a" };
const ORDER = ["Green", "Amber", "Red"];

export default function RiskSummaryChart({ summary }) {
  const data = ORDER.filter((k) => summary[k] !== undefined).map((key) => ({
    name: key,
    count: summary[key],
  }));

  const total = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <div>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} layout="vertical" margin={{ left: 10, right: 20 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="name"
            width={60}
            tick={{ fontFamily: "var(--font-mono)", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(value) => [`${value} suppliers`, ""]}
            labelStyle={{ fontFamily: "var(--font-mono)" }}
          />
          <Bar dataKey="count" radius={[0, 3, 3, 0]} barSize={28}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={COLORS[entry.name]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "var(--ink-500)", marginTop: "0.25rem" }}>
        {total} suppliers assessed
      </p>
    </div>
  );
}
