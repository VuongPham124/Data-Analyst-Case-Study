import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, LabelList, ResponsiveContainer, Cell,
} from "recharts";

const TEAL_SHADES = ["#0d9488", "#0d9488", "#0d9488", "#0d9488"];
const HIGHLIGHT = "#6d28d9";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "8px 12px", fontSize: 12 }}>
      <p style={{ fontWeight: 600, marginBottom: 4 }}>{label}</p>
      <p>Defects: <strong>{d.total_defects}</strong></p>
      <p>Repair cost: <strong>${d.total_cost?.toLocaleString()}</strong></p>
    </div>
  );
};

export default function DefectsByCategoryChart({ data }) {
  if (!data?.length) return null;
  const max = Math.max(...data.map((d) => d.total_defects));

  return (
    <div className="chart-card">
      <div className="chart-title">Defects by product category</div>
      <ResponsiveContainer width="100%" height={210}>
        <BarChart data={data} barSize={50} margin={{ top: 20, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="category" tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f8fafc" }} />
          <Bar dataKey="total_defects" radius={[4, 4, 0, 0]}>
            <LabelList dataKey="total_defects" position="top" style={{ fontSize: 12, fill: "#475569", fontWeight: 600 }} />
            {data.map((d, i) => (
              <Cell key={i} fill={d.total_defects === max ? HIGHLIGHT : TEAL_SHADES[i % TEAL_SHADES.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
