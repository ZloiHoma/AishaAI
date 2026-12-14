import axios from "axios";
import { handleDemoRequest } from "./demoApi";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api",
  timeout: 8000,
});

api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem("token");
  if (t) {
    cfg.headers.Authorization = `Bearer ${t}`;
    if (t.startsWith("demo-") && cfg.url !== "/auth/login") {
      cfg.adapter = () => handleDemoRequest(cfg);
    }
  }
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const status = err.response?.status;
    if (!status || status >= 500) {
      return handleDemoRequest(err.config);
    }
    if (status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      window.location.href = import.meta.env.BASE_URL || "/";
    }
    return Promise.reject(err);
  }
);

export default api;
