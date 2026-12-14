import React, { useEffect, useState, useCallback } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import { RenderProfiler } from "../perf/RenderProfiler";

const CARD_STYLE = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  width: "80px",
  height: "250px",
  cursor: "pointer",
  transition: "0.2s"
};

const BARS_WRAPPER_STYLE = {
  display: "flex",
  gap: "6px",
  alignItems: "flex-end",
  height: "100%",
  width: "100%",
  justifyContent: "center",
  position: "relative"
};

const BAR_COL_STYLE = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  height: "100%",
  justifyContent: "flex-end"
};

const getDaysInWork = (created, updated) => {
  if (!created) return 0;
  const start = new Date(created);
  const end = new Date(updated || Date.now());
  return Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24));
};

const StageBar = React.memo(function StageBar({ stage, isSelected, onOpen }) {
  const planHeight = `${stage.planned_progress || 100}%`;
  const factHeight = `${stage.actual_progress}%`;
  const days = getDaysInWork(stage.created_at, stage.updated_at);

  return (
    <div
      onClick={() => onOpen(stage.id)}
      style={{ ...CARD_STYLE, opacity: isSelected ? 1 : 0.7 }}
    >
      <div style={BARS_WRAPPER_STYLE}>
        <div style={BAR_COL_STYLE}>
          <span style={{ fontSize: 10, color: "var(--muted)", marginBottom: 4 }}>
            {stage.planned_progress || 100}%
          </span>
          <div
            style={{
              width: "24px",
              height: planHeight,
              background: "rgba(230, 213, 195, 0.2)",
              borderRadius: "4px 4px 0 0"
            }}
          />
        </div>
        <div style={BAR_COL_STYLE}>
          <span style={{ fontSize: 12, fontWeight: "bold", color: "var(--accent)", marginBottom: 4 }}>
            {stage.actual_progress}%
          </span>
          <div
            style={{
              width: "24px",
              height: factHeight,
              background: "var(--accent)",
              borderRadius: "4px 4px 0 0",
              boxShadow: "0 0 10px rgba(217,38,50,0.5)"
            }}
          />
        </div>
      </div>

      <div style={{ marginTop: 12, textAlign: "center", width: "100%" }}>
        <div
          style={{
            fontSize: 11,
            color: "#fff",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis"
          }}
          title={stage.name}
        >
          {stage.name}
        </div>
        <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 2 }}>
          ({days} дн.)
        </div>
      </div>
    </div>
  );
});

export default function Manager() {
  const [stats, setStats] = useState([]);
  const [allStages, setAllStages] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedStage, setSelectedStage] = useState(null);
  const [details, setDetails] = useState(null);
  const [error, setError] = useState("");
  const nav = useNavigate();

  const loadData = useCallback(() => {
    Promise.all([
      api.get("/stages/manager/stats"),
      api.get("/stages/manager/all"),
      api.get("/stages/manager/history")
    ])
      .then(([s, a, h]) => {
        setStats(s.data);
        setAllStages(a.data);
        setHistory(h.data);
      })
      .catch((e) => setError(e.response?.data?.error || "Ошибка загрузки"));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const loadDetails = useCallback(async (id) => {
    try {
      const { data } = await api.get(`/stages/manager/stage/${id}`);
      setDetails(data);
      setSelectedStage(id);
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleManagerUpdate = async () => {
    const currentComment = details.voice_commands?.[0]?.comment || "";
    const newText = prompt("Введите исправленный текст отчета:", currentComment);
    if (newText === null || newText === currentComment) return;

    try {
      await api.patch(`/stages/${selectedStage}/comment`, { comment: newText });
      alert("Текст отчета исправлен!");
      loadDetails(selectedStage);
      loadData();
    } catch (e) {
      alert("Ошибка исправления: " + (e.response?.data?.error || e.message));
    }
  };

  const handleGenerateCode = async () => {
    const phone = prompt("Введите номер телефона клиента (например, +79991234567):");
    if (!phone) return;

    const name = prompt("Введите имя клиента (необязательно):", "Клиент");

    try {
      const res = await api.post("/auth/generate-code", { phone, name });
      alert(`Код для входа: ${res.data.code}.\nОтправлен клиенту в ВК (если он привязан).`);
    } catch (e) {
      alert("Ошибка генерации: " + (e.response?.data?.error || e.message));
    }
  };

  const thStyle = { textAlign: "left", padding: "12px", borderBottom: "1px solid rgba(255,255,255,0.1)", color: "var(--muted)" };
  const tdStyle = { padding: "12px", borderBottom: "1px solid rgba(255,255,255,0.05)" };

  return (
    <RenderProfiler id="ManagerPage">
      <div>
        <div className="topbar">
          <h2 className="logo" style={{ fontSize: 28 }}>
            Дашборд <span className="accent">объектов</span>
          </h2>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-outline" onClick={handleGenerateCode}>
              Выдать доступ клиенту
            </button>
            <button className="btn btn-outline" onClick={() => { localStorage.clear(); nav("/"); }}>
              Выйти
            </button>
          </div>
        </div>

        <div className="container">
          {error && <div className="alert">{error}</div>}

          <div className="stats">
            {stats.map((s) => (
              <div key={s.project} className="stat">
                <h3>{s.project}</h3>
                <div className="value">{s.avg_progress ?? 0}%</div>
                <p className="muted">Этапов: {s.total_stages} · Опубликовано: {s.published}</p>
              </div>
            ))}
          </div>

          <h2 style={{ marginTop: 40 }}>Диаграмма выполнения (План vs Факт)</h2>
          <RenderProfiler id="ManagerChart">
            <div
              style={{
                background: "var(--bg-soft)",
                borderRadius: 16,
                padding: "32px 24px 16px 24px",
                marginTop: 16,
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "space-around",
                minHeight: "320px",
                overflowX: "auto",
                gap: "20px",
                border: "1px solid rgba(255,255,255,0.06)"
              }}
            >
              {allStages.map((s) => (
                <StageBar
                  key={s.id}
                  stage={s}
                  isSelected={selectedStage === s.id}
                  onOpen={loadDetails}
                />
              ))}
            </div>
          </RenderProfiler>

          <h2 style={{ marginTop: 40 }}>Детальная статистика и время</h2>
          <div style={{ marginTop: 16, background: "var(--bg-soft)", borderRadius: 16, padding: 16, overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr>
                  <th style={thStyle}>Этап</th>
                  <th style={thStyle}>В работе</th>
                  <th style={thStyle}>План</th>
                  <th style={thStyle}>Факт</th>
                  <th style={thStyle}>Осталось</th>
                  <th style={thStyle}>Статус</th>
                  <th style={thStyle}>Последнее обновление</th>
                </tr>
              </thead>
              <tbody>
                {allStages.map((s) => {
                  const days = getDaysInWork(s.created_at, s.updated_at);
                  const plan = s.planned_progress || 100;
                  const deviation = plan - s.actual_progress;

                  return (
                    <tr key={s.id} onClick={() => loadDetails(s.id)} style={{ cursor: "pointer", background: selectedStage === s.id ? "rgba(217,38,50,0.1)" : "transparent" }}>
                      <td style={tdStyle}><strong>{s.name}</strong><br/><span className="muted" style={{ fontSize: 11 }}>{s.project_name}</span></td>
                      <td style={tdStyle} className="muted">{days} дн.</td>
                      <td style={tdStyle}>{plan}%</td>
                      <td style={tdStyle} className="accent"><strong>{s.actual_progress}%</strong></td>
                      <td style={tdStyle}>
                        {deviation > 0 ? (
                          <span style={{ color: deviation > 50 ? "#ff4d4d" : "var(--muted)" }}>{deviation}%</span>
                        ) : (
                          <span style={{ color: "#4dff88" }}>Выполнено</span>
                        )}
                      </td>
                      <td style={tdStyle}>
                        <span style={{
                          padding: "4px 8px", borderRadius: 8, fontSize: 12,
                          background: s.status === "published" ? "rgba(217,38,50,0.2)" : "rgba(255,255,255,0.1)",
                          color: s.status === "published" ? "var(--accent)" : "var(--muted)"
                        }}>
                          {s.status === "published" ? "Опубликовано" : "Черновик"}
                        </span>
                      </td>
                      <td style={tdStyle} className="muted">{new Date(s.updated_at).toLocaleString("ru-RU")}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

                    {details && (
            <div style={{ position: "fixed", top: 0, right: 0, bottom: 0, width: "450px", background: "#1a0507", borderLeft: "1px solid rgba(255,255,255,0.1)", padding: 24, overflowY: "auto", zIndex: 100, boxShadow: "-10px 0 30px rgba(0,0,0,0.5)" }}>
              <button onClick={() => setDetails(null)} style={{ background: "transparent", border: "none", color: "#aaa", cursor: "pointer", marginBottom: 20 }}>✕ Закрыть</button>
              <h3>{details.name}</h3>
              <p className="muted">{details.project_name}</p>
              <p>Заявленный прогресс: <b className="accent">{details.actual_progress}%</b></p>

              <div style={{ marginTop: 20, padding: 15, background: "rgba(217,38,50,0.1)", borderRadius: 8, border: "1px solid rgba(217,38,50,0.3)" }}>
                <h4 style={{ color: "var(--accent)", margin: "0 0 10px 0" }}>📝 Заметки прораба</h4>
                {details.voice_commands?.filter(vc => !vc.comment.match(/\d+/)).length > 0 ? (
                  <ul style={{ paddingLeft: 20, margin: 0, fontSize: 14 }}>
                    {details.voice_commands.filter(vc => !vc.comment.match(/\d+/)).map((vc, i) => (
                      <li key={i} style={{ marginBottom: 10 }}>
                        <span style={{ color: "#aaa", fontSize: 12 }}>{new Date(vc.created_at).toLocaleString()}</span><br/>
                        {vc.comment}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted" style={{ fontSize: 12 }}>Заметок пока нет.</p>
                )}
              </div>

              <h4 style={{ marginTop: 20 }}>Все отчеты:</h4>
              {details.voice_commands?.length > 0 ? details.voice_commands.map((vc, i) => (
                <div key={i} style={{ background: "var(--bg-soft)", padding: 12, marginBottom: 10, borderRadius: 8 }}>
                  <p style={{ margin: 0, color: "#aaa", fontSize: 12 }}>{new Date(vc.created_at).toLocaleString()}</p>
                  <p style={{ margin: "8px 0" }}><b>Прораб:</b> {vc.foreman_name}</p>
                  <p style={{ margin: "8px 0", fontSize: 14 }}>«{vc.comment}»</p>
                </div>
              )) : <p className="muted">Отчетов пока нет</p>}

              {details.voice_commands?.length > 0 && (
                <button onClick={handleManagerUpdate} className="btn" style={{ marginTop: 10, width: "100%" }}>
                  Исправить текст последнего отчета
                </button>
              )}
            </div>
          )}

          <h2 style={{ marginTop: 40 }}>Лента событий</h2>
          <div style={{ marginTop: 16 }}>
            {history.map((h, i) => (
              <div key={i} className="stage-card" style={{ gridTemplateColumns: "1fr", padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <strong>{h.foreman_name}</strong>
                  <span className="muted">{new Date(h.created_at).toLocaleString("ru-RU")}</span>
                </div>
                <p className="muted" style={{ margin: "8px 0" }}>«{h.comment}»</p>
                <span className="accent" style={{ fontSize: 12 }}>Этап: {h.stage_name}</span>
              </div>
            ))}
          </div>

        </div>
      </div>
    </RenderProfiler>
  );
}

