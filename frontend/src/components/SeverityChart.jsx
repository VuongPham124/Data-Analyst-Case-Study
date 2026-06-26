import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

const SEVERITY_COLORS = { Critical: "#dc2626", Moderate: "#d97706", Minor: "#0d9488" };

const renderLabel = ({ name, percent }) => `${(percent * 100).toFixed(1)}%`;

export default function SeverityChart({ data }) {
  if (!data?.length) return null;
  const total = data.reduce((s, d) => s + d.count, 0);

  return (
    <div className="chart-card">
      <div className="chart-title">Severity breakdown</div>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="severity"
            cx="50%" cy="48%"
            outerRadius={80}
            label={renderLabel}
            labelLine={false}
          >
            {data.map((d) => (
              <Cell key={d.severity} fill={SEVERITY_COLORS[d.severity] || "#94a3b8"} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value, name) => [`${value} (${((value / total) * 100).toFixed(1)}%)`, name]}
            contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 12 }}
          />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
