import axios from "axios";

// Point this at your FastAPI server. Override via a .env file with
// VITE_API_BASE_URL=http://your-backend-host:8000 for deployment.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

export const api = {
  getProducts: () => client.get("/products").then((r) => r.data),
  getSuppliers: (params = {}) => client.get("/suppliers", { params }).then((r) => r.data),
  getRiskSummary: () => client.get("/risk-summary").then((r) => r.data),
  getEda: () => client.get("/eda").then((r) => r.data),
  getCostComparison: () => client.get("/cost-comparison").then((r) => r.data),
  getAllRecommendations: () => client.get("/recommend").then((r) => r.data),
  getRecommendation: (productName) =>
    client.get(`/recommend/${encodeURIComponent(productName)}`).then((r) => r.data),
  predictRisk: (payload) => client.post("/predict", payload).then((r) => r.data),
  retrainModel: () => client.post("/train").then((r) => r.data),
  getModelMetrics: () => client.get("/model-metrics").then((r) => r.data),
};

export default api;
