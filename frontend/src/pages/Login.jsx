import { useState } from "react";
import api from "../api";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [mode, setMode] = useState("client");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const nav = useNavigate();

  const loginStaff = async () => {
    setError("");
    if (!phone) return setError("Введите номер телефона");
    
    try {
      const { data } = await api.post("/auth/login", { phone });
      
      const user = data.user;
      
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", user.role);
      localStorage.setItem("name", user.name || "");

      // Перенаправляем по правильному адресу
      if (user.role === "foreman") {
        nav("/foreman");
      } else if (user.role === "manager") {
        nav("/manager");
      } else {
        setError("Этот номер не принадлежит сотруднику");
      }
    } catch (e) {
      setError(e.response?.data?.error || "Ошибка входа. Проверьте номер.");
    }
  };

  const loginClient = async () => {
  setError("");
  if (!code) return setError("Введите код доступа");

  try {
    // 1. Меняем адрес с /auth/login-code на /auth/login
    // 2. Добавляем .trim().toUpperCase() для надежности
    const { data } = await api.post("/auth/login", { 
      code: code.trim().toUpperCase() 
    });

    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.user.role);

    nav("/client");
  } catch (e) {
    setError(e.response?.data?.error || "Неверный код доступа");
  }
};


  return (
    <div style={{ background: "#1a0507", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
      <div style={{ background: "#2a0a0e", border: "1px solid #3a0b0f", padding: 40, borderRadius: 24, width: "100%", maxWidth: 420 }}>
        
        <Link to="/" style={{ color: "#888", textDecoration: "none", fontSize: 14, display: "block", marginBottom: 24 }}>← На главную</Link>
        
        <h1 style={{ fontFamily: "Unbounded", fontSize: 32, marginBottom: 8 }}>Вход в систему</h1>
        <p style={{ color: "#aaa", marginBottom: 32, fontSize: 14 }}>Выберите роль для продолжения</p>

        <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
          <button className={`btn ${mode === "client" ? "" : "btn-outline"}`} style={{ flex: 1 }} onClick={() => { setMode("client"); setError(""); }}>Я клиент</button>
          <button className={`btn ${mode === "staff" ? "" : "btn-outline"}`} style={{ flex: 1 }} onClick={() => { setMode("staff"); setError(""); }}>Сотрудник</button>
        </div>

        {mode === "client" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <p style={{ color: "#888", fontSize: 13, margin: 0 }}>Введите уникальный код доступа из ВКонтакте</p>
            <input className="input" style={{ background: "#1a0507", border: "1px solid #3a0b0f", color: "#fff", textTransform: "uppercase" }} placeholder="A1B2-C3D4" value={code} onChange={(e) => setCode(e.target.value)} />
            <button className="btn" onClick={loginClient} style={{ padding: 16 }}>Войти по коду</button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <p style={{ color: "#888", fontSize: 13, margin: 0 }}>Введите номер телефона сотрудника</p>
            <input className="input" style={{ background: "#1a0507", border: "1px solid #3a0b0f", color: "#fff" }} placeholder="+79990000001" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <button className="btn" onClick={loginStaff} style={{ padding: 16 }}>Войти в кабинет</button>
          </div>
        )}

        {error && <div className="alert" style={{ marginTop: 24, color: "#ff6b6b" }}>{error}</div>}
      </div>
    </div>
  );
}