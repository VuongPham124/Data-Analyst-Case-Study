import {
  ComposedChart, Area, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";

export default function TrendChart({ data }) {
  return (
    <div className="chart-card">
      <div className="chart-title">Defect trend & repair cost — Jan to Jun 2024</div>
      <ResponsiveContainer width="98%" height={220}>
        <ComposedChart data={data}>
          <defs>
            <linearGradient id="colorDefects" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0d9488" stopOpacity={0.15} />
              <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="month_name" tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
          <YAxis yAxisId="left" tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
          <YAxis yAxisId="right" orientation="right" tickFormatter={v => `$${(v/1000).toFixed(0)}k`} tick={{ fontSize: 12, fill: "#6d28d9" }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 12 }}
            formatter={(value, name) => name === "Repair Cost" ? [`$${value.toLocaleString()}`, name] : [value, name]}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Area yAxisId="left" type="monotone" dataKey="total_defects" stroke="#0d9488" strokeWidth={2.5} fill="url(#colorDefects)" dot={{ r: 4, fill: "#0d9488", strokeWidth: 0 }} name="Defects" />
          <Line yAxisId="right" type="monotone" dataKey="total_cost" stroke="#6d28d9" strokeWidth={2} strokeDasharray="5 3" dot={{ r: 4, fill: "#6d28d9", strokeWidth: 0 }} name="Repair Cost" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}