export default function RiskBadge({ category }) {
  return <span className={`badge ${category}`}>{category}</span>;
}
