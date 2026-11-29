import { useEffect, useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";

export default function Client() {
  const [stages, setStages] = useState([]);
  const [error, setError] = useState("");
  const projectName = localStorage.getItem("projectName");
  const nav = useNavigate();

  useEffect(() => {
    api
      .get("/stages/my")
      .then((r) => setStages(r.data))
      .catch((e) => setError(e.response?.data?.error || "Ошибка загрузки"));
  }, []);

  return (
    <div>
      <div className="topbar">
        <h2 className="logo" style={{ fontSize: 28 }}>
          Ваш <span className="accent">дом</span>
        </h2>
        <button
          className="btn btn-outline"
          onClick={() => {
            localStorage.clear();
            nav("/");
          }}
        >
          Выйти
        </button>
      </div>

      <div className="container">
        <p className="muted">{projectName || ""} · только подтвержденные этапы</p>
        {error && <div className="alert">{error}</div>}

        <div style={{ marginTop: 24 }}>
          {stages.length === 0 && (
            <p className="muted">Пока нет опубликованных этапов.</p>
          )}
          {stages.map((s) => (
            <div key={s.id} className="stage-card" style={{ cursor: "default" }}>
              <div>
                <h3>{s.name}</h3>
                <p className="muted">
                  Обновлено: {new Date(s.updated_at).toLocaleDateString("ru-RU")}
                </p>
              </div>
              <div className="percent">{s.actual_progress}%</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}