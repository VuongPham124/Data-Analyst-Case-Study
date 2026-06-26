import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, LabelList, ResponsiveContainer, Cell,
} from "recharts";

const TEAL = "#0d9488";
const HIGHLIGHT = "#6d28d9"; // tím — dùng riêng cho "outlier", không trùng đỏ-Critical

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "8px 12px", fontSize: 12 }}>
      <p style={{ fontWeight: 600, marginBottom: 4 }}>{label}</p>
      <p>Defects: <strong>{d.total_defects}</strong></p>
      <p>Monthly output: <strong>{d.monthly_output?.toLocaleString()}</strong></p>
      <p>Defect rate: <strong>{d.defect_rate_per_1000}</strong> / 1,000 units</p>
    </div>
  );
};

export default function ByLineChart({ data }) {
  if (!data?.length) return null;
  // Highlight theo RATE cao nhất, không phải count cao nhất — count tự nhiên cao hơn
  // ở line sản xuất nhiều, nên rate mới phản ánh đúng "line nào tệ nhất".
  const maxRate = Math.max(...data.map(d => d.defect_rate_per_1000));

  return (
    <div className="chart-card">
      <div className="chart-title">Defects by production line</div>
      <div style={{ fontSize: 12, fill: "#475569", marginBottom: 12 }}>
        Bars = raw count · purple = highest defect rate per 1,000 units produced
      </div>
      <ResponsiveContainer width="100%" height={210}>
        <BarChart data={data} barSize={50} margin={{ top: 20, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="production_line" tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f8fafc" }} />
          <Bar dataKey="total_defects" name="Defects" radius={[4, 4, 0, 0]}>
            <LabelList dataKey="total_defects" position="top" style={{ fontSize: 11, fill: "#475569", fontWeight: 600 }} />
            {data.map((d, i) => (
              <Cell key={i} fill={d.defect_rate_per_1000 === maxRate ? HIGHLIGHT : TEAL} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
