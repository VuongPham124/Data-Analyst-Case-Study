import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, LabelList,
} from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "8px 12px", fontSize: 12 }}>
      <p style={{ fontWeight: 600, marginBottom: 4 }}>{label}</p>
      <p>Defect rate: <strong>{d.defect_rate_per_1000}</strong> / 1,000 units</p>
      <p>Raw defects: <strong>{d.total_defects}</strong></p>
      <p>Monthly output: <strong>{d.monthly_output?.toLocaleString()}</strong></p>
      <p>Repair cost: <strong>${d.total_cost?.toLocaleString()}</strong></p>
    </div>
  );
};

export default function TopProductsChart({ data }) {
  if (!data?.length) return null;
  // Data đã được backend sort theo defect_rate_per_1000 (theo sản lượng),
  const max = data[0]?.defect_rate_per_1000 || 1;
  return (
    <div className="chart-card">
      <div className="chart-title">Top 10 products by defect rate</div>
      <div style={{ fontSize: 12, color: "#475569", marginBottom: 12 }}>
        Defects per 1,000 units produced — not raw defect count
      </div>
      <ResponsiveContainer width="96%" height="86%">
        <BarChart data={data} layout="vertical" barSize={30}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
          <YAxis dataKey="product_name" type="category" width={90} tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="defect_rate_per_1000" name="Defect rate /1k" radius={[0, 4, 4, 0]}>
            <LabelList dataKey="defect_rate_per_1000" position="right" style={{ fontSize: 11, fill: "#64748b", fontWeight: 600 }} />
            {data.map((d, i) => (
              <Cell key={i} fill={d.defect_rate_per_1000 === max ? "#6d28d9" : "#0d9488"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
