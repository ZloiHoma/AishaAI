import { useEffect, useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import VoiceRecorder from "../components/VoiceRecorder";

export default function Foreman() {
  const [stages, setStages] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const nav = useNavigate();

  const [newText, setNewText] = useState("");
  const [newPhoto, setNewPhoto] = useState(null);
  const [newNote, setNewNote] = useState("");

  const load = async () => {
    try {
      const { data } = await api.get("/stages/foreman/my");
      setStages(data);
    } catch (e) { console.error(e); }
  };

  useEffect(() => { load(); }, []);

  const submit = async (isNew = false) => {
    setError("");
    const currentPhoto = isNew ? newPhoto : photo;
    const currentText = isNew ? newText : text;
    const currentNote = isNew ? newNote : note;

    if (!currentText.trim()) { setError("Введите текст обновления."); return; }

    const fd = new FormData();
    if (currentText) fd.append("text", currentText);
    if (currentNote) fd.append("note", currentNote);
    if (currentPhoto) fd.append("photo", currentPhoto);

    setSending(true);
    try {
      const url = isNew ? "/stages/new/voice" : `/stages/${activeId}/voice`;
      const { data } = await api.post(url, fd);
      setPhoto(null); setText(""); setNote("");
      setNewPhoto(null); setNewText(""); setNewNote("");
      await load();
    } catch (e) {
      setError(e.response?.data?.error || "Ошибка отправки");
    } finally { setSending(false); }
  };

  const submitNote = async () => {
    if (!note.trim()) return;
    try {
      await api.post(`/stages/${activeId}/notes`, { note });
      alert("Заметка отправлена начальнику!");
      setNote("");
      await load();
    } catch (e) {
      alert("Ошибка сохранения заметки");
    }
  };

  const deleteStage = async (id, name) => {
    if (!window.confirm(`Вы уверены, что хотите удалить этап "${name}"?`)) return;
    try {
      await api.delete(`/stages/${id}`);
      load();
      if (activeId === id) setActiveId(null);
    } catch (e) { alert("Ошибка при удалении"); }
  };

  return (
    <div>
      <div className="topbar">
        <h2 className="logo" style={{ fontSize: 28 }}>Прораб<span className="accent">AI</span></h2>
        <button className="btn btn-outline" onClick={() => { localStorage.clear(); nav("/"); }}>Выйти</button>
      </div>

      <div className="container">
        {error && <div style={{ background: "#ff4444", color: "#fff", padding: 12, borderRadius: 8, marginBottom: 20 }}>⚠️ {error}</div>}

        <div style={{ marginTop: 24 }}>
          {stages.map((s) => (
            <div key={s.id} className={`stage-card ${s.status} ${activeId === s.id ? "selected" : ""}`} onClick={() => setActiveId(s.id)}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                <div>
                  <h3 style={{ margin: 0 }}>{s.name}</h3>
                  <p className="muted" style={{ margin: "4px 0 0 0" }}>{s.status === "published" ? "Опубликовано" : "Черновик"}</p>
                </div>
                
                <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                  <div className="percent">{s.actual_progress}%</div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={(e) => { e.stopPropagation(); setActiveId(s.id); window.scrollTo(0,0); }} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", padding: "6px 12px", borderRadius: 6, fontSize: 12, cursor: "pointer" }}>Изменить</button>
                    <button onClick={(e) => { e.stopPropagation(); deleteStage(s.id, s.name); }} style={{ background: "transparent", border: "1px solid rgba(217,38,50,0.5)", color: "#ed2935", padding: "6px 12px", borderRadius: 6, fontSize: 12, cursor: "pointer" }}>Удалить</button>
                  </div>
                </div>
              </div>
              
              {s.last_note && (
                <div style={{ marginTop: 16, padding: "12px", background: "rgba(217,38,50,0.1)", borderLeft: "4px solid #ed2935", borderRadius: "0 8px 8px 0" }}>
                  <strong style={{ color: "#ed2935", fontSize: 12, textTransform: "uppercase", display: "block", marginBottom: 4 }}>Ваша заметка:</strong>
                  <span style={{ color: "#fff", fontSize: 14 }}>{s.last_note}</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {activeId && (
          <div className="panel">
            <h3>Обновить этап</h3>
            <div className="row" style={{ marginBottom: 16 }}>
              <VoiceRecorder onTextReceived={(recognizedText) => setText(recognizedText)} />
              <span className="muted">Продиктуйте отчет (например: Сделал 50 процентов)</span>
            </div>
            <input className="input" placeholder="Текст отчета..." value={text} onChange={(e) => setText(e.target.value)} />
            <input type="file" accept="image/*" className="input" onChange={(e) => setPhoto(e.target.files[0])} />
            <div className="row">
              <button className="btn" onClick={() => submit(false)} disabled={sending}>{sending ? "..." : "Отправить обновление"}</button>
            </div>

            <hr style={{ margin: "30px 0", borderColor: "rgba(255,255,255,0.1)" }} />

            <h3> Заметка для начальника (клиент не увидит)</h3>
            <div className="row" style={{ marginBottom: 16 }}>
              <VoiceRecorder onTextReceived={(recognizedText) => setNote(recognizedText)} />
              <span className="muted">Продиктуйте заметку (например: Закончился цемент)</span>
            </div>
            <input className="input" placeholder="Текст заметки..." value={note} onChange={(e) => setNote(e.target.value)} />
            <button className="btn btn-outline" onClick={submitNote} style={{ marginTop: 12 }}>Отправить заметку</button>
          </div>
        )}

        <div className="panel" style={{ marginTop: 40 }}>
          <h3>Добавить новый этап голосом</h3>
          <div className="row" style={{ marginBottom: 16 }}>
            <VoiceRecorder onTextReceived={(recognizedText) => setNewText(recognizedText)} />
            <span className="muted">Нажмите и скажите название этапа</span>
          </div>
          <input className="input" placeholder="Или введите текстом: Начали укладку плитки на 10%..." value={newText} onChange={(e) => setNewText(e.target.value)} />
          <input type="file" accept="image/*" className="input" onChange={(e) => setNewPhoto(e.target.files[0])} />
          
          <hr style={{ margin: "20px 0", borderColor: "rgba(255,255,255,0.1)" }} />
          
          <div className="row" style={{ marginBottom: 16 }}>
            <VoiceRecorder onTextReceived={(recognizedText) => setNewNote(recognizedText)} />
            <span className="muted">Продиктуйте заметку к новому этапу (необязательно)</span>
          </div>
          <input className="input" placeholder="Текст заметки (необязательно)..." value={newNote} onChange={(e) => setNewNote(e.target.value)} />

          <button className="btn" onClick={() => submit(true)} disabled={sending} style={{ marginTop: 12 }}>
            {sending ? "Создание..." : "Создать новый этап"}
          </button>
        </div>
      </div>
    </div>
  );
}