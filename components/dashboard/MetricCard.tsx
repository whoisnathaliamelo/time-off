export function MetricCard({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: "blue" | "orange" | "purple" | "green";
}) {
  return (
    <div className={`card metric-card metric-card--${color}`}>
      <div className="metric-icon">{icon}</div>
      <div>
        <p className="metric-value">{value}</p>
        <p className="metric-label">{label}</p>
      </div>
    </div>
  );
}