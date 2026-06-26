import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, LabelList,
} from "recharts";

const TEAL = "#0d9488";
const HIGHLIGHT = "#6d28d9";
const formatCost = (v) => `$${v.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

export default function CostByLineChart({ data }) {
  if (!data?.length) return null;
  const max = Math.max(...data.map((d) => d.total_cost));

  return (
    <div className="chart-card">
      <div className="chart-title">Repair cost by production line</div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} barSize={50} margin={{ top: 24, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="production_line" tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
          <YAxis tickFormatter={v => `$${(v/1000).toFixed(0)}k`} tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
          <Tooltip
            formatter={(v) => [formatCost(v), "Total cost"]}
            contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 12 }}
            cursor={{ fill: "#f8fafc" }}
          />
          <Bar dataKey="total_cost" radius={[4, 4, 0, 0]}>
            <LabelList
              dataKey="total_cost"
              position="top"
              formatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              style={{ fontSize: 11, fill: "#475569", fontWeight: 600 }}
            />
            {data.map((d, i) => (
              <Cell key={i} fill={d.total_cost === max ? HIGHLIGHT : TEAL} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
