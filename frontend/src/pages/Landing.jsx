import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Landing() {
  const nav = useNavigate();
  const [openFaq, setOpenFaq] = useState(0);

  const partners = [
    { name: "Сигмастрой", desc: "Строительство дач и коттеджей", url: "http://sigma-stroy.ru" },
    { name: "Мск-Домстрой", desc: "Дома под ключ в Одинцово", url: "http://msk-domstroy.ru" },
    { name: "СВМ Системс", desc: "Инженерные системы и проектирование", url: "http://svm.com.ru" },
    { name: "Регион-Домстрой", desc: "Строительство зданий и сооружений", url: "http://region-domstroy.ru" }
  ];

  const processSteps = [
    { num: "01", title: "Прораб не саботирует", desc: "Голосовой ввод занимает 10 секунд. Никаких вечерних посиделок с бумажками. Данные вносятся прямо на объекте." },
    { num: "02", title: "Клиент не звонит", desc: "Заказчик видит актуальный процент в личном кабинете. Фотофиксация подтверждает, что работа действительно выполнена." },
    { num: "03", title: "Начальник видит всё", desc: "Дашборд с графиками и отклонениями. Вы сразу видите, где затык, а где перерасход." },
    { num: "04", title: "История не теряется", desc: "Каждая голосовая команда и фото сохраняются. Всегда можно поднять архив и проверить, кто что говорил." },
    { num: "05", title: "Telegram под рукой", desc: "Уведомления приходят в мессенджер. Не нужно заходить на сайт, чтобы узнать, что этап обновлён." }
  ];

  const faqs = [
    { q: "Чем вы отличаетесь от других CRM для стройки?", a: "Три отличия. Первое: мы закрываем весь цикл — от заявки клиента до сдачи объекта и прибыли, а не отдельные процессы. Второе: у нас ИИ — это сотрудник, а не видит. Аиша выполняет работу целиком, голосом, из Telegram — такого нет ни у кого. Третье: мы внедряем сервис под ключ." },
    { q: "Сотрудники не будут ничего заполнять — уже проходили", a: "Именно поэтому мы сделали голосовой ввод. Прорабу не нужно ничего печатать. Он просто нажимает кнопку, говорит, и система сама все структурирует." },
    { q: "А если ИИ ошибётся или что-то сломает?", a: "Все данные дублируются и сохраняются в базе. Вы всегда можете отредактировать текст или удалить ошибочный этап через удобный интерфейс." },
    { q: "Внедрение — это опять месяцы мучений?", a: "Нет. Система работает в браузере, не требует установки. Мы создаем вам проект, присылаем код доступа, и вы можете начать работу в тот же день." }
  ];

  return (
    <div className="landing">

      <style>{`
        * {
          box-sizing: border-box;
        }

        .landing {
          position: relative;
          min-height: 100vh;
          color: #fff;
          font-family: 'Manrope', sans-serif;
          background: #090909 url('${import.meta.env.BASE_URL}build.jpg') center center / cover no-repeat;
          overflow-x: hidden;
        }

        /* Фикс фона: он теперь только на первом экране */
        .hero-wrapper {
          position: relative;
          background: #090909 url('${import.meta.env.BASE_URL}build.jpg') center center / cover no-repeat;
          overflow: hidden;
        }

        .hero-wrapper::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: 1;
          background:
            linear-gradient(90deg,
              #090909 0%,
              rgba(9,9,9,.94) 30%,
              rgba(9,9,9,.55) 58%,
              rgba(9,9,9,.12) 100%
            ),
            linear-gradient(0deg,
              #090909 0%,
              rgba(9,9,9,.7) 30%,
              transparent 55%
            );
          pointer-events: none;
        }

        .header {
          height: 90px;
          padding: 0 48px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(255,255,255,.08);
          position: relative;
          z-index: 10;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .logo-icon {
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .logo h1 {
          font-family: Unbounded, sans-serif;
          font-size: 23px;
          margin: 0;
          letter-spacing: -1px;
        }

        .logo h1 span {
          color: #ed2935;
        }

        .navigation {
          display: flex;
          align-items: center;
          gap: 34px;
          font-size: 14px;
          color: #aaa;
        }

        .navigation span {
          cursor: pointer;
          transition: .2s;
        }

        .navigation span:hover {
          color: white;
        }

        .navigation span.active {
          color: white;
          font-weight: 600;
        }

        .login-top {
          background: transparent;
          color: white;
          border: 1px solid rgba(255,255,255,.4);
          padding: 12px 25px;
          border-radius: 10px;
          font-weight: bold;
          cursor: pointer;
          transition: .2s;
        }

        .login-top:hover {
          border-color: #ed2935;
          background: #d92632;
        }

        /* ГЛАВНЫЙ ЭКРАН */
        .hero {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 1600px;
          height: calc(100vh - 90px);
          min-height: 650px;
          margin: auto;
          padding: 0 4.2%;
          display: flex;
          align-items: center;
          overflow: hidden;
        }

        .hero::after {
          content: "";
          position: absolute;
          z-index: 7;
          pointer-events: none;
          left: -5%;
          bottom: -30px;
          width: 110%;
          height: 190px;
          background:
            radial-gradient(ellipse at 20% 100%, rgba(190,190,190,.28), transparent 55%),
            radial-gradient(ellipse at 50% 100%, rgba(220,220,220,.20), transparent 60%),
            radial-gradient(ellipse at 80% 100%, rgba(180,180,180,.22), transparent 55%),
            linear-gradient(to top, rgba(130,130,130,.12), transparent);
          filter: blur(20px);
          opacity: .9;
        }

        .hero-text {
          width: 54%;
          max-width: 760px;
          position: relative;
          z-index: 4;
          padding-bottom: 25px;
        }

        .niche {
          display: flex;
          align-items: center;
          gap: 20px;
          margin-bottom: 34px;
          font-size: 13px;
          letter-spacing: 1.5px;
        }

        .niche span:first-child {
          color: #777;
          text-transform: uppercase;
        }

        .niche span:last-child {
          color: #fff;
          border-bottom: 2px solid #ed2935;
          padding-bottom: 7px;
          font-weight: bold;
        }

        .hero-text h2 {
          font-family: Unbounded, sans-serif;
          font-size: clamp(38px, 4.3vw, 66px);
          line-height: 1.16;
          letter-spacing: -2px;
          margin: 0 0 27px;
          font-weight: 800;
        }

        .text-white { color: #fff; display: block; white-space: nowrap; }
        .text-red { color: #ed2935; }

        .description {
          max-width: 540px;
          font-size: 17px;
          color: #bcbcbc;
          line-height: 1.65;
          margin-bottom: 40px;
        }

        .main-button {
          background: #ed202d;
          color: white;
          border: none;
          border-radius: 10px;
          padding: 19px 43px;
          font-size: 16px;
          font-weight: 800;
          cursor: pointer;
          transition: .25s;
          box-shadow: 0 8px 30px rgba(217,38,50,.2);
        }

        .main-button:hover {
          background: #ff3542;
          transform: translateY(-3px);
          box-shadow: 0 12px 35px rgba(217,38,50,.4);
        }

        .features {
          margin-top: 24px;
          color: #777;
          font-size: 12px;
          letter-spacing: 1px;
        }

        .aisha-area {
          position: relative;
          width: 58%;
          height: 100%;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          z-index: 3;
          pointer-events: none;
          padding-right: 15%; 
        }

        .aisha-glow {
          position: absolute;
          bottom: 0;
          width: 85%;
          height: 70%;
          background: rgba(217,38,50,.25);
          filter: blur(100px);
          border-radius: 50%;
        }

        .aisha-image {
          position: relative;
          width: 160%;
          height: 140%;
          object-fit: contain;
          object-position: center top;
          display: block;
          filter: drop-shadow(0 15px 35px rgba(0,0,0,.5));
          z-index: 4;
          margin-top: 0;
          transform: translateX(-80px) translateY(10px); 
        }

        .aisha-label {
          position: absolute;
          top: 15%; 
          right: 18%; 
          z-index: 5;
          width: 200px;
          border-left: 2px solid #ed2935;
          padding-left: 15px;
        }
        
        .aisha-label::before {
          content: "";
          position: absolute;
          right: 100%;
          top: 14px;
          width: 100px; 
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(237,41,53,.9));
          box-shadow: 0 0 8px rgba(237,41,53,.5);
          transform-origin: right center;
          transform: rotate(-60deg); 
        }

        .aisha-label strong { display: block; font-size: 18px; margin-bottom: 6px; }
        .aisha-label strong::after { content: ""; display: inline-block; width: 7px; height: 7px; margin-left: 8px; border-radius: 50%; background: #ed2935; }
        .aisha-label p { color: #bbb; font-size: 13px; line-height: 1.5; margin: 0; }

        .chat-panel {
          position: absolute;
          right: 3%;
          top: 33%;
          z-index: 6;
          width: 340px;
          padding: 23px;
          border: 1px solid rgba(237,41,53,.4);
          border-radius: 16px;
          background: rgba(15,15,15,.82);
          backdrop-filter: blur(20px);
          box-shadow: 0 25px 65px rgba(0,0,0,.55);
        }

        .chat-header { display: flex; align-items: center; gap: 13px; margin-bottom: 20px; }
        .chat-avatar { width: 48px; height: 48px; flex-shrink: 0; border-radius: 50%; background: #ed202d; display: flex; align-items: center; justify-content: center; }
        .chat-header strong { font-size: 17px; }
        .online { color: #aaa; font-size: 12px; margin-top: 4px; }
        .online::before { content: ""; display: inline-block; width: 8px; height: 8px; background: #25c45a; border-radius: 50%; margin-right: 7px; }
        .voice-message { padding: 16px; background: rgba(255,255,255,.07); border-radius: 10px; margin-bottom: 13px; }
        .voice-line { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
        .play { width: 32px; height: 32px; flex-shrink: 0; border-radius: 50%; background: rgba(255,255,255,.12); display: flex; align-items: center; justify-content: center; }
        .wave { flex: 1; height: 18px; background: repeating-linear-gradient(90deg, #aaa 0px, #aaa 2px, transparent 2px, transparent 5px); }
        .voice-time { color: #aaa; font-size: 11px; }
        .voice-message p { color: #eee; font-size: 13px; line-height: 1.5; margin: 0; }
        .update-message { padding: 15px; border: 1px solid rgba(217,38,50,.5); border-radius: 9px; background: rgba(217,38,50,.12); font-size: 13px; line-height: 1.5; }
        .update-message strong { display: block; margin-bottom: 7px; }
        .update-message p { color: #aaa; font-size: 12px; margin: 0; }

        .bottom-section { position: relative; z-index: 10; background: #090909; }
        .section { padding: 100px 48px; max-width: 1200px; margin: 0 auto; }
        .section-title { font-family: Unbounded, sans-serif; font-size: clamp(32px, 5vw, 56px); line-height: 1.1; margin: 0 0 60px 0; }
        
        .step-row { display: grid; grid-template-columns: 80px 1fr 1fr; gap: 40px; padding: 32px 0; border-top: 1px solid rgba(255,255,255,0.08); }
        
        .partner-card { background: #111; border: 1px solid #222; padding: 32px; border-radius: 16px; display: block; text-decoration: none; color: #fff; transition: 0.2s; }
        .partner-card:hover { border-color: #ed2935; transform: translateY(-5px); }
        
        .map-container { background: #111; border-radius: 24px; overflow: hidden; height: 450px; border: 1px solid #222; position: relative; display: flex; align-items: center; justify-content: center; }
        .map-bg { position: absolute; inset: 0; background: url('https://static-maps.yandex.ru/1.x/?ll=37.283578%2C55.677832&z=14&l=map&size=650,450') center/cover; opacity: 0.6; filter: grayscale(0.5) contrast(1.2); }
        .map-marker { position: relative; z-index: 2; background: #ed2935; color: #fff; padding: 16px 32px; border-radius: 12px; font-weight: bold; font-size: 18px; text-align: center; box-shadow: 0 10px 30px rgba(237,41,53,0.6); }
        .map-marker::after { content: ''; position: absolute; bottom: -10px; left: 50%; transform: translateX(-50%); border-width: 10px 10px 0; border-style: solid; border-color: #ed2935 transparent transparent transparent; }

        .faq-item { border-bottom: 1px solid rgba(255,255,255,0.08); padding: 24px 0; cursor: pointer; }
        .faq-q { display: flex; justify-content: space-between; align-items: center; font-size: 20px; font-weight: 500; }
        .faq-icon { width: 32px; height: 32px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; transition: 0.3s; }
        .faq-item.open .faq-icon { background: #ed2935; border-color: #ed2935; transform: rotate(45deg); }
        .faq-a { margin-top: 16px; font-size: 16px; color: #aaa; line-height: 1.6; max-width: 800px; }

        .footer { border-top: 1px solid rgba(255,255,255,0.05); padding: 60px 48px; background: #090909; }
        .footer-content { max-width: 1200px; margin: 0 auto; display: grid; grid-template-columns: 1.5fr 1fr 1fr; gap: 40px; }
        .footer h3 { font-family: Unbounded, sans-serif; font-size: 18px; margin: 0 0 8px 0; }
        .footer p, .footer a { color: #888; font-size: 13px; margin: 0 0 6px 0; text-decoration: none; display: block; line-height: 1.5; }
        .footer a:hover { color: #fff; }
        .footer-bottom { max-width: 1200px; margin: 40px auto 0; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.05); display: flex; justify-content: space-between; color: #555; font-size: 12px; }

        @media (max-width: 1100px) and (min-width: 761px) {
          .header { padding: 0 25px; }
          .navigation { gap: 18px; }
          .hero-text { width: 55%; }
          .hero-text h2 { font-size: 40px; }
          .aisha-area { right: 19%; width: 43%; }
          .chat-panel { width: 270px; right: 2%; padding: 16px; }
          .aisha-label { display: none; }
          .step-row { grid-template-columns: 1fr; gap: 16px; } 
          .footer-content { grid-template-columns: 1fr 1fr; }
        }

        @media (max-width: 760px) {
          .hero-wrapper::before { background: rgba(5,5,5,.86); }
          .header { height: 75px; padding: 0 20px; }
          .logo h1 { font-size: 19px; }
          .navigation span { display: none; }
          .navigation { gap: 0; }
          .login-top { padding: 10px 17px; }
          .hero { height: auto; min-height: auto; padding: 45px 22px 35px; display: flex; flex-direction: column; align-items: stretch; overflow: visible; }
          .hero-text { width: 100%; padding-bottom: 25px; }
          .niche { margin-bottom: 25px; }
          .hero-text h2 { font-size: clamp(32px, 8vw, 45px); letter-spacing: -1.5px; }
          .description { font-size: 15px; }
          .main-button { padding: 17px 30px; }
          .aisha-area { position: absolute; top: 0; bottom: 0; right: -10%; width: -1%; display: flex; align-items: flex-start; justify-content: center; z-index: 3; pointer-events: none; overflow: hidden; }
          .aisha-image { position: absolute; top: 0; left: -90%; width: 150%; height: 120%; object-fit: contain; object-position: center top; display: block; filter: drop-shadow(0 15px 35px rgba(0,0,0,.5)); }
          .aisha-glow { height: 70%; }
          .aisha-label { display: none; }
          .chat-panel { position: relative; top: auto; right: auto; width: 100%; margin: 20px auto 0; }
          .features { font-size: 10px; line-height: 1.6; }
          .section { padding: 60px 22px; }
          .step-row { grid-template-columns: 1fr; gap: 8px; }
          .footer-content { grid-template-columns: 1fr; gap: 30px; }
          .footer-bottom { flex-direction: column; gap: 10px; }
        }

        @media (max-width: 400px) {
          .hero-text h2 { font-size: 30px; }
          .aisha-area { height: 420px; }
          .chat-panel { padding: 17px; }
        }
      `}</style>

      {/* === ГЛАВНЫЙ ЭКРАН === */}
      <div className="hero-wrapper">
        <header className="header">
          <div className="logo">
            <div className="logo-icon">
              <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
                <path 
                  d="M10 80 H90 M25 80 V50 H40 V80 M40 80 V30 H65 V80 M65 80 V45 H80 V80 M50 30 V20 H55 V30 M48 40 H57 M48 50 H57 M48 60 H57" 
                  stroke="#ffffff" 
                  strokeWidth="4" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h1>
              Строй<span>AI</span>
            </h1>
          </div>

          <nav className="navigation">
            <span className="active" onClick={() => nav("/")}>Главная</span>
            <span onClick={() => nav("/features")}>Возможности</span>
            <span onClick={() => nav("/contacts")}>Контакты</span>
            <button className="login-top" onClick={() => nav("/login")}>
              Войти
            </button>
          </nav>
        </header>

        <main className="hero">
          <section className="hero-text">
            <div className="niche">
              <span>Ваша ниша:</span>
              <span>СТРОИТЕЛЬСТВО</span>
            </div>

            <h2>
              <span className="text-white">Голос прораба —</span>
              <span className="text-red">золотой стандарт отчетности</span>
            </h2>

            <p className="description">
              Голос и фото вместо бумаги.<br/>
              Прораб фиксирует прогресс на ходу,<br/>
              ИИ сам обновляет данные для всех.
            </p>

            <button className="main-button" onClick={() => nav("/login")}>
              Войти в систему
            </button>

            <p className="features">
              ПРОЗРАЧНОСТЬ · АКТУАЛЬНЫЕ ДАННЫЕ · КОНТРОЛЬ 24/7
            </p>
          </section>

          <div className="aisha-area">
            <div className="aisha-glow"></div>
            <img
              src={`${import.meta.env.BASE_URL}aisha.png`}
              alt="Аиша — ИИ-помощник СтройAI"
              className="aisha-image"
            />
          </div>

          <div className="aisha-label">
            <strong>Аиша</strong>
            <p>
              Ваш ИИ-помощник<br />
              по строительству
            </p>
          </div>

          <div className="chat-panel">
            <div className="chat-header">
              <div className="chat-avatar">
                <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '24px', height: '24px' }}>
                  <path d="M15 85 H85" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                  <path d="M25 85 V55 H40 V85" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M60 85 V60 H75 V85" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M40 85 V35 H60 V85 M45 35 V20 H55 V35" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M45 45 H55 M45 55 H55 M45 65 H55" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </div>
              <div>
                <strong>Аиша</strong>
                <div className="online">
                  онлайн
                </div>
              </div>
            </div>

            <div className="voice-message">
              <div className="voice-line">
                <div className="play">
                  ▶
                </div>
                <div className="wave"></div>
                <span className="voice-time">
                  0:37
                </span>
              </div>
              <p>
                «Черновые работы выполнены на 20 процентов»
              </p>
            </div>

            <div className="update-message">
              <strong>
                Этап «Черновые работы» обновлён на 20%.
              </strong>
              <p>
                Фотофиксация прикреплена.
                Уведомление отправлено клиенту.
              </p>
            </div>
          </div>
        </main>
      </div>

      {/* === НИЖНИЕ СЕКЦИИ (На темном фоне) === */}
      <div className="bottom-section">
        
        <section className="section" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          <div style={{ fontSize: 12, letterSpacing: 2, color: "#777", textTransform: "uppercase", marginBottom: 24 }}>Что вы получаете</div>
          <h2 className="section-title">Не просто функции,<br/>а <span style={{ color: "#ed2935" }}>результат</span></h2>
          
          {processSteps.map((item) => (
            <div key={item.num} className="step-row">
              <div style={{ fontSize: 24, color: "#555", fontWeight: "bold" }}>{item.num}</div>
              <div style={{ fontSize: 22, fontWeight: 600 }}>{item.title}</div>
              <div style={{ fontSize: 16, color: "#aaa", lineHeight: 1.6 }}>{item.desc}</div>
            </div>
          ))}
        </section>

        <section className="section">
          <div style={{ fontSize: 12, letterSpacing: 2, color: "#777", textTransform: "uppercase", marginBottom: 24 }}>Работаем с лучшими</div>
          <h2 className="section-title">Наши <span style={{ color: "#ed2935" }}>партнёры</span></h2>
          
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 24 }}>
            {partners.map((p) => (
              <a key={p.name} href={p.url} target="_blank" rel="noreferrer" className="partner-card">
                <div style={{ fontSize: 40, marginBottom: 16 }}>{p.icon}</div>
                <h3 style={{ fontSize: 18, margin: "0 0 8px 0" }}>{p.name}</h3>
                <p style={{ color: "#888", fontSize: 14, margin: 0 }}>{p.desc}</p>
              </a>
            ))}
          </div>
        </section>

        <section className="section">
          <div style={{ fontSize: 12, letterSpacing: 2, color: "#777", textTransform: "uppercase", marginBottom: 24 }}>Контакты</div>
          <h2 className="section-title">Где мы <span style={{ color: "#ed2935" }}>находимся</span></h2>
          <div className="map-container">
            <div className="map-bg"></div>
            <div className="map-marker">Можайское шоссе, д. 130<br /><span style={{ fontSize: 14, fontWeight: "normal", opacity: 0.8 }}>Одинцово</span></div>
          </div>
        </section>

        <section className="section">
          <div style={{ fontSize: 12, letterSpacing: 2, color: "#777", textTransform: "uppercase", marginBottom: 24 }}>Вопросы и ответы</div>
          <h2 className="section-title">Вопросы, которые задают <span style={{ color: "#ed2935" }}>до начала</span></h2>
          
          <div style={{ marginTop: 40 }}>
            {faqs.map((faq, index) => (
              <div 
                key={index} 
                className={`faq-item ${openFaq === index ? "open" : ""}`}
                onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
              >
                <div className="faq-q">
                  <span>{faq.q}</span>
                  <div className="faq-icon">+</div>
                </div>
                {openFaq === index && <div className="faq-a">{faq.a}</div>}
              </div>
            ))}
          </div>
        </section>

        <footer className="footer">
          <div className="footer-content">
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <div style={{ width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
    <path d="M15 85 H85" stroke="#ed2935" strokeWidth="5" strokeLinecap="round" />
    <path d="M25 85 V55 H40 V85" stroke="#ed2935" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M60 85 V60 H75 V85" stroke="#ed2935" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M40 85 V35 H60 V85 M45 35 V20 H55 V35" stroke="#ed2935" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M45 45 H55 M45 55 H55 M45 65 H55" stroke="#ed2935" strokeWidth="5" strokeLinecap="round" />
  </svg>
</div>
                <h3 style={{ margin: 0 }}>СтройAI</h3>
              </div>
              <p>Система управления строительной и ремонтной компанией</p>
            </div>
            
            <div>
              <p style={{ color: "#fff", fontWeight: "bold", marginBottom: 12 }}>РЕКВИЗИТЫ</p>
              <p>ИП Гаспарян Игорь Левонович</p>
              <p>ИНН 861005252684</p>
              <p>ОГРНИП 325861700068494</p>
            </div>

            <div>
              <p style={{ color: "#fff", fontWeight: "bold", marginBottom: 12 }}>ИНФОРМАЦИЯ</p>
              <a href="#">О создателе</a>
              <a href="#">Контакты</a>
              <a href="#">Политика конфиденциальности</a>
              <a href="#">Оферта</a>
              <a href="#">Правовая информация</a>
            </div>
          </div>
          
          <div className="footer-bottom">
            <span>© 2026 СтройAI</span>
            <span>СДЕЛАНО ГОЛОСОМ — ДАННЫЕ В СИСТЕМЕ</span>
          </div>
        </footer>
      </div>
    </div>
  );
}