import { useNavigate } from "react-router-dom";

export default function Contacts() {
  const nav = useNavigate();

  return (
    <div style={{ background: "#0a0a0a", minHeight: "100vh", color: "#fff", fontFamily: "'Manrope', sans-serif" }}>
      
      {/* */}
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
          <span style={{ cursor: "pointer" }} onClick={() => nav("/features")}>Возможности</span>
          <span style={{ cursor: "pointer", color: "#fff", fontWeight: 600 }}>Контакты</span>
          <button style={{ background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,.4)", padding: "12px 25px", borderRadius: 10, fontWeight: "bold", cursor: "pointer" }} onClick={() => nav("/login")}>Войти</button>
        </nav>
      </header>

      {/* Контент */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "80px 48px" }}>
        
        <div style={{ fontSize: 12, letterSpacing: 2, color: "#777", textTransform: "uppercase", marginBottom: 24 }}>
          Обратная связь
        </div>
        
        <h2 style={{ fontFamily: "Unbounded, sans-serif", fontSize: 56, lineHeight: 1.1, margin: "0 0 80px 0", letterSpacing: "-2px" }}>
          Ответим там, где <span style={{ color: "#ed2935" }}>вам удобно</span>
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}>
          
          {/*  */}
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={{ background: "#111", border: "1px solid #222", borderRadius: 16, padding: 40 }}>
              <span style={{ fontSize: 12, color: "#888", letterSpacing: 1 }}>TELEGRAM</span>
              <div style={{ fontSize: 28, fontWeight: 600, margin: "12px 0 8px 0" }}>@StroyAI_bot</div>
              <p style={{ color: "#aaa", margin: 0, lineHeight: 1.5 }}>Напишите нам, и мы поможем с настройкой системы или ответим на вопросы.</p>
            </div>

            <div style={{ background: "#111", border: "1px solid #222", borderRadius: 16, padding: 40 }}>
              <span style={{ fontSize: 12, color: "#888", letterSpacing: 1 }}>ТЕЛЕФОН</span>
              <div style={{ fontSize: 28, fontWeight: 600, margin: "12px 0 8px 0" }}>+7 917 639-38-82</div>
              <p style={{ color: "#aaa", margin: 0, lineHeight: 1.5 }}>Звоните с 9:00 до 20:00 по московскому времени.</p>
            </div>
          </div>

          {/* Правая колонка: Форма */}
          <div style={{ background: "#111", border: "1px solid #222", borderRadius: 16, padding: 40 }}>
            <h3 style={{ fontSize: 20, marginBottom: 24 }}>Оставьте заявку</h3>
            {/* Добавлен onSubmit для предотвращения перезагрузки страницы */}
            <form onSubmit={(e) => { e.preventDefault(); alert("Заявка успешно отправлена! Мы свяжемся с вами."); }} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              
              {/* Добавлен required */}
              <input 
                type="text" 
                placeholder="Ваше имя *" 
                required 
                style={{ background: "#0a0a0a", border: "1px solid #333", padding: 16, borderRadius: 8, color: "#fff", fontSize: 14, outline: "none" }} 
              />
              
              {/*  */}
              <input 
                type="tel" 
                placeholder="Телефон *" 
                required 
                style={{ background: "#0a0a0a", border: "1px solid #333", padding: 16, borderRadius: 8, color: "#fff", fontSize: 14, outline: "none" }} 
              />
              
              <textarea 
                placeholder="Комментарий" 
                rows="4" 
                style={{ background: "#0a0a0a", border: "1px solid #333", padding: 16, borderRadius: 8, color: "#fff", fontSize: 14, outline: "none", resize: "none" }}>
              </textarea>
              
              <button type="submit" style={{ background: "#ed2935", color: "#fff", border: "none", padding: "16px 32px", borderRadius: 8, fontSize: 16, fontWeight: "bold", cursor: "pointer", marginTop: 8 }}>
                Отправить
              </button>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
}