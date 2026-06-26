import axios from "axios";

const BASE = "http://localhost:8000/api";

export const fetchSummary = () => axios.get(`${BASE}/summary`);
export const fetchDefectsByMonth = () => axios.get(`${BASE}/defects-by-month`);
export const fetchDefectsByLine = () => axios.get(`${BASE}/defects-by-line`);
export const fetchDefectsBySeverity  = () => axios.get(`${BASE}/defects-by-severity`);
export const fetchDefectsByLocation  = () => axios.get(`${BASE}/defects-by-location`);
export const fetchDefectsByCategory  = () => axios.get(`${BASE}/defects-by-category`);
export const fetchTopProducts = () => axios.get(`${BASE}/top-products`);
export const fetchMonthlyAnomalies = () => axios.get(`${BASE}/anomalies/monthly`);
export const fetchProductAnomalies = () => axios.get(`${BASE}/anomalies/products`);
export const fetchCostByLine = () => axios.get(`${BASE}/cost-by-line`);
export const fetchCostByCategory = () => axios.get(`${BASE}/cost-by-category`);
export const fetchDataQuality = () => axios.get(`${BASE}/data-quality`);