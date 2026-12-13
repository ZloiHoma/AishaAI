//марш
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Foreman from "./pages/Foreman";
import Client from "./pages/Client";
import Manager from "./pages/Manager";
import Features from "./pages/Features"; 
import Contacts from "./pages/Contacts"; 
import { RenderProfiler, PerfBadge } from "./perf/RenderProfiler";


function RequireRole({ role, children }) {
  const current = localStorage.getItem("role");
  if (!current) return <Navigate to="/login" replace />;
  if (role && current !== role) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        {/* Публичные страницы */}
        <Route path="/" element={<Landing />} />
        <Route path="/features" element={<Features />} />
        <Route path="/contacts" element={<Contacts />} />
        <Route path="/login" element={<Login />} />

        {/* Защищенные страницы (только для авторизованных) */}
        <Route
          path="/foreman"
          element={
            <RenderProfiler id="Foreman">
              <RequireRole role="foreman">
                <Foreman />
              </RequireRole>
            </RenderProfiler>
          }
        />
        <Route
          path="/client"
          element={
            <RequireRole role="client">
              <Client />
            </RequireRole>
          }
        />
        <Route
          path="/manager"
          element={
            <RenderProfiler id="Manager">
              <RequireRole role="manager">
                <Manager />
              </RequireRole>
            </RenderProfiler>
          }
        />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>

      {/* Бейдж вынесен за пределы Routes и RenderProfiler, чтобы не вызывать цикл перерисовок */}
      <PerfBadge />
    </BrowserRouter>
  );
}
