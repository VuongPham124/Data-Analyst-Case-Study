import {
  ComposedChart, Bar, Cell, ReferenceLine,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div style={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "10px 14px", fontSize: 12 }}>
      <p style={{ fontWeight: 600, marginBottom: 4 }}>{label}</p>
      <p>Defects: <strong>{d?.total_defects}</strong></p>
      {d?.change != null && (
        <p style={{ color: d.change > 0 ? "#6d28d9" : "#0f766e" }}>
          vs prev: {d.change > 0 ? "+" : ""}{d.change} ({d.change_pct > 0 ? "+" : ""}{d.change_pct}%)
        </p>
      )}
    </div>
  );
};

export default function MonthlyAnomalyChart({ data, anomalies }) {
  if (!data?.length) return null;

  const avg = Math.round(data.reduce((s, d) => s + d.total_defects, 0) / data.length);

  const enriched = data.map((d) => {
    const found = anomalies?.find((m) => m.month_name === d.month_name);
    return {
      ...d,
      change:     found?.change     ?? null,
      change_pct: found?.change_pct ?? null,
    };
  });

  return (
    <div className="chart-card">
      <div className="chart-title">Monthly anomaly — spikes above average</div>
      <div style={{ fontSize: 12, color: "#475569", marginBottom: 12 }}>
        Purple bars = above average ({avg} defects/month)
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <ComposedChart data={enriched} barCategoryGap="30%">
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="month_name" tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f8fafc" }} />
          <ReferenceLine
            y={avg}
            stroke="#475569"
            strokeDasharray="4 4"
            label={{ value: `Avg ${avg}`, position: "insideTopRight", fontSize: 10, fill: "#475569" }}
          />
          <Bar dataKey="total_defects" radius={[4, 4, 0, 0]}>
            {enriched.map((d, i) => (
              <Cell key={i} fill={d.total_defects > avg ? "#6d28d9" : "#0d9488"} />
            ))}
          </Bar>
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}