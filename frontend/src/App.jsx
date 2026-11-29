//марш
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Foreman from "./pages/Foreman";
import Client from "./pages/Client";
import Manager from "./pages/Manager";
import Features from "./pages/Features"; 
import Contacts from "./pages/Contacts"; 

function RequireRole({ role, children }) {
  const current = localStorage.getItem("role");
  if (!current) return <Navigate to="/login" replace />;
  if (role && current !== role) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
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
            <RequireRole role="foreman">
              <Foreman />
            </RequireRole>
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
            <RequireRole role="manager">
              <Manager />
            </RequireRole>
          }
        />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}