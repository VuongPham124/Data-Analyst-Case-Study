import { useEffect, useState, useCallback, useRef } from "react";
import KPICards from "./components/KPICards";
import TrendChart from "./components/TrendChart";
import DefectsByLine from "./components/ByLineChart";
import SeverityChart from "./components/SeverityChart";
import LocationChart from "./components/LocationChart";
import DefectsByCategoryChart from "./components/DefectsByCategoryChart";
import TopProducts from "./components/TopProducts";
import MonthlyAnomalyChart from "./components/MonthlyAnomalyChart";
import ProductAnomalyTable from "./components/ProductAnomalyTable";
import CostByLineChart from "./components/CostByLineChart";
import CostByCategoryChart from "./components/CostByCategoryChart";
import DataQualityCard from "./components/DataQualityCard";
import {
  fetchSummary, fetchDefectsByMonth, fetchDefectsByLine,
  fetchDefectsBySeverity, fetchDefectsByLocation, fetchDefectsByCategory,
  fetchTopProducts, fetchMonthlyAnomalies, fetchProductAnomalies,
  fetchCostByLine, fetchCostByCategory, fetchDataQuality
} from "./api";
import "./index.css";

const API = "http://localhost:8000/api";
const AUTO_REFRESH_MS = 60_000;

export default function App() {
  const [summary, setSummary] = useState(null);
  const [byMonth, setByMonth] = useState([]);
  const [byLine, setByLine] = useState([]);
  const [severity, setSeverity] = useState([]);
  const [byLocation, setByLocation] = useState([]);
  const [byCategory, setByCategory] = useState([]);
  const [topProds, setTopProds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [monthAnomalies, setMonthAnomalies]   = useState([]);
  const [productAnomalies, setProductAnomalies] = useState([]);
  const [costByLine, setCostByLine] = useState([]);
  const [costByCategory, setCostByCategory] = useState([]);
  const [dataQuality, setDataQuality] = useState(null);

  const isFirstLoad = useRef(true);

  const loadData = useCallback(async () => {
    try {
      const [
        summaryRes, byMonthRes, byLineRes, severityRes, byLocationRes,
        byCategoryRes, topProdsRes, monthAnomRes, prodAnomRes,
        costLineRes, costCatRes, dqRes,
      ] = await Promise.all([
        fetchSummary(), fetchDefectsByMonth(), fetchDefectsByLine(),
        fetchDefectsBySeverity(), fetchDefectsByLocation(), fetchDefectsByCategory(),
        fetchTopProducts(), fetchMonthlyAnomalies(), fetchProductAnomalies(),
        fetchCostByLine(), fetchCostByCategory(), fetchDataQuality(),
      ]);

      setSummary(summaryRes.data);
      setByMonth(byMonthRes.data);
      setByLine(byLineRes.data);
      setSeverity(severityRes.data);
      setByLocation(byLocationRes.data);
      setByCategory(byCategoryRes.data);
      setTopProds(topProdsRes.data);
      setMonthAnomalies(monthAnomRes.data);
      setProductAnomalies(prodAnomRes.data);
      setCostByLine(costLineRes.data);
      setCostByCategory(costCatRes.data);
      setDataQuality(dqRes.data);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      // Lỗi mạng (backend chưa chạy) không có err.response; lỗi backend trả về
      const message = err.response?.data?.detail
        || err.message
        || "Failed to load dashboard data.";
      setError(message);
    } finally {
      if (isFirstLoad.current) {
        setLoading(false);
        isFirstLoad.current = false;
      }
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, AUTO_REFRESH_MS);
    return () => clearInterval(interval);
  }, [loadData]);

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", fontSize: "1.4rem", fontWeight: 700, color: "#1e293b" }}>
      Loading dashboard...
    </div>
  );

  if (error && !summary) {
    // Lỗi ngay từ lần load đầu tiên: chưa có dữ liệu cũ nào để hiển thị, nên thay
    return (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100vh", gap: 12, padding: 24, textAlign: "center" }}>
        <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "#dc2626" }}>Could not load dashboard</div>
        <div style={{ fontSize: "0.9rem", color: "#64748b", maxWidth: 480 }}>{error}</div>
        <button className="btn-export" onClick={loadData}>Retry</button>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="header">
        <div>
          <h1>Factory Defect Dashboard</h1>
          <p>Production Lines 1 to 4 &nbsp;·&nbsp; Jan to Jun 2024</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {lastUpdated && (
            <span style={{ fontSize: 11, color: "#94a3b8" }}>
              Updated {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <button className="btn-export" onClick={() => window.open(`${API}/export`, "_blank")}>
            Export CSV
          </button>
        </div>
      </div>

      {error && summary && (
        <div className="grid-full" style={{ background: "#fef3c7", border: "1px solid #f59e0b", borderRadius: 10, padding: "10px 16px", color: "#92400e", fontSize: 13 }}>
          Last refresh failed ({error}). Showing the most recently loaded data.
        </div>
      )}

      {summary && <KPICards data={summary} />}

      <div className="grid-full">
        {byMonth.length > 0 && <TrendChart data={byMonth} />}
      </div>

      <div className="grid-1-1">
        {severity.length > 0 && <SeverityChart data={severity} />}
        {byLocation.length > 0 && <LocationChart data={byLocation} />}
      </div>

      <div className="grid-1-1">
        {byLine.length > 0 && <DefectsByLine data={byLine} />}
        <CostByLineChart data={costByLine} />
      </div>

      <div className="grid-1-1">
        {byCategory.length > 0 && <DefectsByCategoryChart data={byCategory} />}
        <CostByCategoryChart data={costByCategory} />
      </div>

      <div className="grid-full">
        <MonthlyAnomalyChart data={byMonth} anomalies={monthAnomalies} />
      </div>

      <div className="grid-1-1">
        {topProds.length > 0 && <TopProducts data={topProds} />}
        <ProductAnomalyTable data={productAnomalies} />
      </div>

      <div className="grid-full">
        <DataQualityCard data={dataQuality} />
      </div>
    </div>
  );
}
