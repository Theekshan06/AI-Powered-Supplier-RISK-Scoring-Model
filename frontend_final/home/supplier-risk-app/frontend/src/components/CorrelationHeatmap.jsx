/**
 * Mirrors: sns.heatmap(corr, annot=True, cmap="coolwarm")
 *
 * Recharts doesn't have a heatmap, so we render it directly as SVG
 * grid cells inside a React component — the same approach seaborn uses
 * under the hood, just in the browser. Color scale: blue (negative)
 * → white (zero) → red (positive), matching "coolwarm".
 */

// The EDA endpoint returns { correlation_matrix: { col: { col: value } } }
// We reshape that into a flat list of { row, col, value } cells.
function reshapeCorr(matrix) {
  const keys = Object.keys(matrix);
  const cells = [];
  keys.forEach((row) => {
    keys.forEach((col) => {
      cells.push({ row, col, value: matrix[row][col] ?? 0 });
    });
  });
  return { keys, cells };
}

// coolwarm: -1 → #3b6fd4 (blue), 0 → #f5f0eb (near white), 1 → #c4391c (red)
function coolwarm(t) {
  // t in [-1, 1]
  if (t < 0) {
    const s = -t; // 0..1
    const r = Math.round(59 + (245 - 59) * (1 - s));
    const g = Math.round(111 + (240 - 111) * (1 - s));
    const b = Math.round(212 + (235 - 212) * (1 - s));
    return `rgb(${r},${g},${b})`;
  } else {
    const s = t;
    const r = Math.round(245 + (196 - 245) * s);
    const g = Math.round(240 + (57 - 240) * s);
    const b = Math.round(235 + (28 - 235) * s);
    return `rgb(${r},${g},${b})`;
  }
}

export default function CorrelationHeatmap({ corrMatrix }) {
  if (!corrMatrix || !Object.keys(corrMatrix).length) {
    return (
      <div className="panel">
        <h2>Correlation matrix</h2>
        <p className="chart-subtitle state-msg">No correlation data available.</p>
      </div>
    );
  }

  const { keys, cells } = reshapeCorr(corrMatrix);
  const n = keys.length;

  const CELL = 60;          // cell size in px
  const LABEL_W = 130;      // left label column width
  const LABEL_H = 110;      // top label row height — extra space for rotated headers
  const SVG_W = LABEL_W + n * CELL + 16;
  const SVG_H = LABEL_H + n * CELL + 16;

  // Shorten long column names for readability
  const shortName = (name) =>
    name.length > 12 ? name.replace(/_/g, " ").replace(/(\w+)\s(\w+)/, "$1\n$2") : name.replace(/_/g, " ");

  return (
    <div className="panel">
      <h2>Correlation matrix</h2>
      <p className="chart-subtitle">
        Annotated heatmap of numeric feature correlations — blue = negative, red = positive
      </p>
      <div style={{ overflowX: "auto" }}>
        <svg
          width={SVG_W}
          height={SVG_H}
          style={{ fontFamily: "var(--font-mono)", fontSize: 11 }}
        >
          {/* Column labels (top) */}
          {keys.map((key, ci) => {
            const cx = LABEL_W + ci * CELL + CELL / 2;
            const cy = LABEL_H - 8;
            return (
              <text
                key={`col-${ci}`}
                x={cx}
                y={cy}
                textAnchor="start"
                dominantBaseline="middle"
                fontSize={10}
                fill="var(--ink-700)"
                transform={`rotate(-45, ${cx}, ${cy})`}
              >
                {shortName(key)}
              </text>
            );
          })}

          {/* Row labels (left) */}
          {keys.map((key, ri) => (
            <text
              key={`row-${ri}`}
              x={LABEL_W - 8}
              y={LABEL_H + ri * CELL + CELL / 2}
              textAnchor="end"
              dominantBaseline="middle"
              fontSize={10}
              fill="var(--ink-700)"
            >
              {shortName(key)}
            </text>
          ))}

          {/* Cells */}
          {cells.map(({ row, col, value }) => {
            const ri = keys.indexOf(row);
            const ci = keys.indexOf(col);
            const x = LABEL_W + ci * CELL;
            const y = LABEL_H + ri * CELL;
            const bg = coolwarm(value);
            const textColor = Math.abs(value) > 0.5 ? "#fff" : "var(--ink-900)";

            return (
              <g key={`${row}-${col}`}>
                <rect
                  x={x}
                  y={y}
                  width={CELL}
                  height={CELL}
                  fill={bg}
                  stroke="#fff"
                  strokeWidth={2}
                />
                <text
                  x={x + CELL / 2}
                  y={y + CELL / 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={11}
                  fontWeight={600}
                  fill={textColor}
                >
                  {value.toFixed(2)}
                </text>
              </g>
            );
          })}

          {/* Colour scale legend */}
          {Array.from({ length: 40 }, (_, i) => {
            const t = -1 + (2 * i) / 39;
            return (
              <rect
                key={`legend-${i}`}
                x={LABEL_W + i * 6}
                y={SVG_H - 14}
                width={6}
                height={10}
                fill={coolwarm(t)}
              />
            );
          })}
          <text x={LABEL_W} y={SVG_H - 1} fontSize={9} fill="var(--ink-500)">−1</text>
          <text x={LABEL_W + 116} y={SVG_H - 1} textAnchor="middle" fontSize={9} fill="var(--ink-500)">0</text>
          <text x={LABEL_W + 236} y={SVG_H - 1} textAnchor="end" fontSize={9} fill="var(--ink-500)">+1</text>
        </svg>
      </div>
    </div>
  );
}
