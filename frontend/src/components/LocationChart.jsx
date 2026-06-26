import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";

const COLORS = { Critical: "#dc2626", Moderate: "#d97706", Minor: "#0d9488" };
const SEVERITY_ORDER = ["Critical", "Moderate", "Minor"];

export default function LocationChart({ data }) {
  const locations = [...new Set(data.map((d) => d.defect_location))];
  const severities = SEVERITY_ORDER.filter((sev) => data.some((d) => d.severity === sev));

  const pivoted = locations.map((loc) => {
    const row = { defect_location: loc };
    severities.forEach((sev) => {
      const found = data.find((d) => d.defect_location === loc && d.severity === sev);
      row[sev] = found ? found.count : 0;
    });
    return row;
  });

  return (
    <div className="chart-card">
      <div className="chart-title">Defect location vs severity</div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={pivoted} barCategoryGap="30%">
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="defect_location" tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 12 }}
            cursor={{ fill: "#f8fafc" }}
          />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
          {severities.map((sev) => (
            <Bar
              key={sev}
              dataKey={sev}
              fill={COLORS[sev] || "#94a3b8"}
              name={sev}
              radius={[4, 4, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}