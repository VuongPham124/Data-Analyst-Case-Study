export default function KPICards({ data }) {
  if (!data) return null;

  const cards = [
    {
      label: "Total Defects",
      value: data.total_defects.toLocaleString(),
      sub: "Jan – Jun 2024",
      color: "#334155",
    },
    {
      label: "Critical Defects",
      value: data.critical_defects,
      sub: `${((data.critical_defects / data.total_defects) * 100).toFixed(0)}% of total`,
      color: "#dc2626",
    },
    {
      label: "Products Affected",
      value: data.products_affected,
      sub: "Unique products",
      color: "#d97706",
    },
    {
      label: "Total Repair Cost $",
      value: `$${data.total_repair_cost.toLocaleString()}`,
      sub: `Avg $${Math.round(data.total_repair_cost / data.total_defects)}/defect`,
      color: "#6d28d9",
    },
  ];

  return (
    <div className="kpi-grid">
      {cards.map((c) => (
        <div className="kpi-card" key={c.label}>
          <div className="kpi-top">
            <span className="kpi-label">{c.label}</span>
          </div>
          <div className="kpi-value" style={{ color: c.color }}>{c.value}</div>
          <div className="kpi-sub">{c.sub}</div>
        </div>
      ))}
    </div>
  );
}