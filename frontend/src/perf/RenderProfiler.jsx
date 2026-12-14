import { Profiler, useEffect, useState } from "react";

const store = (window.__PERF__ = window.__PERF__ || {});

function onRender(id, phase, actualDuration, baseDuration) {
  const rec = (store[id] = store[id] || { commits: 0, actual: 0, ms: 0 });
  rec.commits += 1;
  if (phase === "update") rec.actual += 1;
  rec.ms += baseDuration || 0;
  window.dispatchEvent(new Event("perf-update"));
}

export function RenderProfiler({ id, children }) {
  return (
    <Profiler id={id} onRender={onRender}>
      {children}
    </Profiler>
  );
}

export function PerfBadge() {
  const [, force] = useState(0);
  useEffect(() => {
    const h = () => force((n) => n + 1);
    window.addEventListener("perf-update", h);
    return () => window.removeEventListener("perf-update", h);
  }, []);

  if (!import.meta.env.DEV) return null;
  const rows = Object.entries(store);

  return (
    <div style={{ position: "fixed", bottom: 12, left: 12, zIndex: 9999, background: "#111", color: "#fff", border: "1px solid #ed2935", borderRadius: 10, padding: "10px 14px", font: "12px/1.5 monospace", maxWidth: 320 }}>
      <b style={{ color: "#ed2935" }}>RE-RENDERS</b>
      {rows.length === 0 && <div>нет данных</div>}
      {rows.map(([id, r]) => (
        <div key={id}>{id}: {r.commits} коммитов / {r.actual} update</div>
      ))}
      <button onClick={() => { Object.keys(store).forEach((k) => delete store[k]); force((n) => n + 1); }}
        style={{ marginTop: 8, background: "#ed2935", color: "#fff", border: 0, borderRadius: 6, padding: "4px 10px", cursor: "pointer" }}>
        сброс
      </button>
      <button onClick={() => { navigator.clipboard.writeText(JSON.stringify(store, null, 2)); }}
        style={{ marginTop: 8, marginLeft: 6, background: "transparent", color: "#fff", border: "1px solid #555", borderRadius: 6, padding: "4px 10px", cursor: "pointer" }}>
        копировать JSON
      </button>
    </div>
  );
}
