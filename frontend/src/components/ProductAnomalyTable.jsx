export default function ProductAnomalyTable({ data }) {
  if (!data?.length) return (
    <div className="chart-card">
      <div className="chart-title">Product anomaly — sudden spikes vs prev month</div>
      <p style={{ color: "#94a3b8", fontSize: 13, marginTop: 8 }}>No anomalies detected</p>
    </div>
  );

  return (
    <div className="chart-card">
      <div className="chart-title">Product anomaly — sudden spikes vs prev month</div>
      <div style={{ fontSize: 12, color: "#475569", marginBottom: 12 }}>
        Products with &gt;50% defect increase vs previous month
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
            <th style={{ textAlign: "left",   padding: "6px 8px", color: "#64748b", fontWeight: 600, fontSize: 11 }}>Product</th>
            <th style={{ textAlign: "center", padding: "6px 8px", color: "#64748b", fontWeight: 600, fontSize: 11 }}>Month</th>
            <th style={{ textAlign: "right",  padding: "6px 8px", color: "#64748b", fontWeight: 600, fontSize: 11 }}>Defects</th>
            <th style={{ textAlign: "right",  padding: "6px 8px", color: "#64748b", fontWeight: 600, fontSize: 11 }}>vs Prev</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} style={{ borderBottom: "1px solid #f1f5f9" }}>
              <td style={{ padding: "6px 8px", fontWeight: 500 }}>{row.product_name}</td>
              <td style={{ padding: "6px 8px", textAlign: "center", color: "#64748b" }}>{row.month_name}</td>
              <td style={{ padding: "6px 8px", textAlign: "right" }}>{row.total_defects}</td>
              <td style={{ padding: "6px 8px", textAlign: "right", color: "#6d28d9", fontWeight: 700 }}>
                +{row.change_pct}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}