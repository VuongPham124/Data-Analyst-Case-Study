export default function DataQualityCard({ data }) {
  if (!data) return null;

  const { wrong_year, orphan_product_id } = data;
  const totalFlags = (wrong_year?.count || 0) + (orphan_product_id?.count || 0);

  if (totalFlags === 0) return null;

  return (
    <div className="chart-card dq-card">
      <div className="chart-title dq-title">
        Data Quality Flags
        <span className="dq-badge">{totalFlags} record{totalFlags > 1 ? "s" : ""} flagged</span>
      </div>
      <p className="dq-subtitle">
        These records were detected during data merging and are excluded from the main
        trend &amp; summary charts above, but are kept here for transparency instead of being
        silently dropped.
      </p>

      <div className="dq-grid">
        {wrong_year?.count > 0 && (
          <div className="dq-block">
            <div className="dq-block-header">
              <span className="dq-dot dq-dot-red" />
              Records outside the 2024 reporting period ({wrong_year.count})
            </div>
            <p className="dq-block-desc">{wrong_year.description}</p>
            <table className="dq-table">
              <thead>
                <tr>
                  <th>Defect ID</th>
                  <th>Product ID</th>
                  <th>Date</th>
                  <th>Severity</th>
                  <th style={{ textAlign: "right" }}>Cost</th>
                </tr>
              </thead>
              <tbody>
                {wrong_year.records.map((r) => (
                  <tr key={r.defect_id}>
                    <td>{r.defect_id}</td>
                    <td>{r.product_id}</td>
                    <td>{r.defect_date}</td>
                    <td>{r.severity}</td>
                    <td style={{ textAlign: "right" }}>${r.repair_cost.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {orphan_product_id?.count > 0 && (
          <div className="dq-block">
            <div className="dq-block-header">
              <span className="dq-dot dq-dot-amber" />
              Unmatched product IDs ({orphan_product_id.count})
            </div>
            <p className="dq-block-desc">{orphan_product_id.description}</p>
            <table className="dq-table">
              <thead>
                <tr>
                  <th>Defect ID</th>
                  <th>Product ID</th>
                  <th>Date</th>
                  <th>Severity</th>
                  <th style={{ textAlign: "right" }}>Cost</th>
                </tr>
              </thead>
              <tbody>
                {orphan_product_id.records.map((r) => (
                  <tr key={r.defect_id}>
                    <td>{r.defect_id}</td>
                    <td>{r.product_id}</td>
                    <td>{r.defect_date}</td>
                    <td>{r.severity}</td>
                    <td style={{ textAlign: "right" }}>${r.repair_cost.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
