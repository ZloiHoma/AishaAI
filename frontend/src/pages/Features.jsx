import { useNavigate } from "react-router-dom";

export default function Features() {
  const nav = useNavigate();

  const featuresList = [
    {
      num: "01",
      title: "Голосовое управление",
      desc: "Прорабу больше не нужно снимать перчатки и заполнять бумаги. Достаточно нажать кнопку и сказать. ИИ распознает речь и сам внесет данные в базу.",
      tag: "РАСПОЗНАВАНИЕ РЕЧИ"
    },
    {
      num: "02",
      title: "Фотофиксация",
      desc: "Этап не будет опубликован для клиента, пока прораб не прикрепит фотографию. Данные всегда актуальны и честны.",
      tag: "КОНТРОЛЬ КАЧЕСТВА"
    },
    {
      num: "03",
      title: "Мгновенные уведомления",
      desc: "Как только прораб обновил этап, клиенту и руководителю мгновенно приходит уведомление в Telegram с процентом готовности и фото.",
      tag: "СВЯЗЬ В TELEGRAM"
    },
    {
      num: "04",
      title: "Безопасный доступ",
      desc: "Клиенту не нужны пароли. Он вводит уникальный код проекта из Telegram и видит только свои этапы. Чужие данные защищены.",
      tag: "УНИКАЛЬНЫЕ КОДЫ"
    },
    {
      num: "05",
      title: "Дашборд руководителя",
      desc: "Начальник видит общую картину по всем объектам: где есть отставание от графика, кто из прорабов давно не выходил на связь.",
      tag: "АНАЛИТИКА И ГРАФИКИ"
    }
  ];

  return (
    <div style={{ background: "#0a0a0a", minHeight: "100vh", color: "#fff", fontFamily: "'Manrope', sans-serif" }}>
      
      {/* Шапка */}
      <header style={{ height: 90, padding: "0 48px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid rgba(255,255,255,.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 13, cursor: "pointer" }} onClick={() => nav("/")}>
          <div style={{ width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
              <path d="M10 80 H90 M25 80 V50 H40 V80 M40 80 V30 H65 V80 M65 80 V45 H80 V80 M50 30 V20 H55 V30 M48 40 H57 M48 50 H57 M48 60 H57" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 style={{ fontFamily: "Unbounded, sans-serif", fontSize: 23, margin: 0, letterSpacing: "-1px" }}>
            Строй<span style={{ color: "#ed2935" }}>AI</span>
          </h1>
        </div>
        <nav style={{ display: "flex", alignItems: "center", gap: 34, fontSize: 14, color: "#aaa" }}>
          <span style={{ cursor: "pointer" }} onClick={() => nav("/")}>Главная</span>
          <span style={{ cursor: "pointer", color: "#fff", fontWeight: 600 }}>Возможности</span>
          <span style={{ cursor: "pointer" }} onClick={() => nav("/contacts")}>Контакты</span>
          <button style={{ background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,.4)", padding: "12px 25px", borderRadius: 10, fontWeight: "bold", cursor: "pointer" }} onClick={() => nav("/login")}>Войти</button>
        </nav>
      </header>

      {/* Контент */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "80px 48px" }}>
        
        <div style={{ fontSize: 12, letterSpacing: 2, color: "#777", textTransform: "uppercase", marginBottom: 24 }}>
          Функционал системы
        </div>
        
        <h2 style={{ fontFamily: "Unbounded, sans-serif", fontSize: 56, lineHeight: 1.1, margin: "0 0 80px 0", letterSpacing: "-2px" }}>
          Технологии, которые<br />
          <span style={{ color: "#ed2935" }}>строят быстрее</span>
        </h2>

        <div style={{ display: "grid", gap: 40 }}>
          {featuresList.map((f) => (
            <div key={f.num} style={{ 
              display: "grid", 
              gridTemplateColumns: "80px 1fr 1fr", 
              gap: 40, 
              borderTop: "1px solid rgba(255,255,255,0.08)", 
              paddingTop: 32,
              alignItems: "start"
            }}>
              <div style={{ fontSize: 24, color: "#555", fontWeight: "bold" }}>{f.num}</div>
              <div>
                <h3 style={{ fontSize: 22, margin: "0 0 12px 0", fontWeight: 600 }}>{f.title}</h3>
                <span style={{ fontSize: 11, letterSpacing: 1, padding: "6px 10px", background: "rgba(255,255,255,0.05)", borderRadius: 6, color: "#ccc", textTransform: "uppercase" }}>{f.tag}</span>
              </div>
              <div style={{ fontSize: 16, color: "#aaa", lineHeight: 1.6 }}>
                {f.desc}
              </div>
            </div>
          ))}
        </div>

        {/* Блок внизу */}
        <div style={{ marginTop: 100, background: "#111", border: "1px solid #222", borderRadius: 20, padding: 48, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h3 style={{ fontFamily: "Unbounded, sans-serif", fontSize: 24, margin: "0 0 12px 0" }}>Всё управляется голосом</h3>
            <p style={{ color: "#888", margin: 0 }}>Сотрудникам не нужно изучать сложный интерфейс. Просто скажите.</p>
          </div>
          <button style={{ background: "#ed2935", color: "#fff", border: "none", padding: "16px 32px", borderRadius: 10, fontSize: 16, fontWeight: "bold", cursor: "pointer" }} onClick={() => nav("/login")}>
            Попробовать
          </button>
        </div>

      </div>
    </div>
  );
}