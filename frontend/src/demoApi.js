const STORAGE_KEY = "aisha_demo_db_v1";

function createInitialDb() {
  const now = Date.now();
  const day = 86400000;
  return {
    project: {
      id: "proj-1",
      name: "Коттедж на Рублёвке",
      address: "Москва, Рублёвка 1",
      access_code: "A1B2-C3D4",
    },
    users: [
      { id: "u-foreman", phone: "+79001111111", name: "Прораб Иван", role: "foreman", access_code: null },
      { id: "u-manager", phone: "+79002222222", name: "Начальник Пётр", role: "manager", access_code: null },
      { id: "u-client", phone: "+79003333333", name: "Клиент Анна", role: "client", access_code: "A1B2-C3D4" },
    ],
    stages: [
      {
        id: "st-1",
        name: "Потолки",
        project_name: "Коттедж на Рублёвке",
        planned_progress: 100,
        actual_progress: 20,
        status: "published",
        created_at: new Date(now - 5 * day).toISOString(),
        updated_at: new Date(now - 1 * day).toISOString(),
        voice_commands: [
          {
            foreman_name: "Прораб Иван",
            comment: "Потолки выполнены на 20%, смонтирован каркас в гостиной",
            created_at: new Date(now - 1 * day).toISOString(),
          },
        ],
      },
      {
        id: "st-2",
        name: "Укладка плитки",
        project_name: "Коттедж на Рублёвке",
        planned_progress: 100,
        actual_progress: 80,
        status: "published",
        created_at: new Date(now - 8 * day).toISOString(),
        updated_at: new Date(now - 6 * 3600000).toISOString(),
        voice_commands: [
          {
            foreman_name: "Прораб Иван",
            comment: "Укладка плитки готова на 80%, остался санузел на 2 этаже",
            created_at: new Date(now - 6 * 3600000).toISOString(),
          },
          {
            foreman_name: "Прораб Иван",
            comment: "Заказали дополнительный мешок клея для плитки",
            created_at: new Date(now - 2 * day).toISOString(),
          },
        ],
      },
      {
        id: "st-3",
        name: "Кровля",
        project_name: "Коттедж на Рублёвке",
        planned_progress: 100,
        actual_progress: 0,
        status: "draft",
        created_at: new Date(now - 2 * day).toISOString(),
        updated_at: new Date(now - 2 * day).toISOString(),
        voice_commands: [],
      },
    ],
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore corrupted storage
  }
  const db = createInitialDb();
  saveDb(db);
  return db;
}

function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore quota errors
  }
}

function parseBody(data) {
  if (!data) return {};
  if (typeof FormData !== "undefined" && data instanceof FormData) {
    const obj = {};
    for (const [k, v] of data.entries()) obj[k] = v;
    return obj;
  }
  if (typeof data === "string") {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
}

function normalizePhone(phone) {
  return String(phone || "").replace(/[^\d+]/g, "");
}

function makeResponse(config, data, status = 200) {
  return { data, status, statusText: "OK", headers: {}, config };
}

function makeError(config, status, message) {
  const err = new Error(message);
  err.response = { status, data: { error: message } };
  err.config = config;
  return Promise.reject(err);
}

export async function handleDemoRequest(config) {
  const method = (config.method || "get").toLowerCase();
  const rawUrl = (config.url || "").replace(/^https?:\/\/[^/]+/, "");
  const path = rawUrl.replace(/^\/api/, "").split("?")[0];
  const body = parseBody(config.data);
  const db = loadDb();

  // POST /auth/login
  if (method === "post" && path === "/auth/login") {
    const phone = normalizePhone(body.phone);
    const code = String(body.code || body.accessCode || "").trim().toUpperCase();

    let user = null;
    if (phone) {
      user = db.users.find((u) => normalizePhone(u.phone) === phone);
    }
    if (!user && code) {
      user = db.users.find((u) => u.access_code && u.access_code.toUpperCase() === code);
      if (!user && db.project.access_code.toUpperCase() === code) {
        user = db.users.find((u) => u.role === "client");
      }
    }
    if (!user) {
      return makeError(config, 404, "Пользователь не найден. Проверьте телефон или код.");
    }
    if (user.role === "client") {
      localStorage.setItem("projectName", db.project.name);
    }
    return makeResponse(config, {
      token: `demo-${user.role}-${Date.now()}`,
      user: { id: user.id, phone: user.phone, name: user.name, role: user.role },
    });
  }

  // POST /auth/generate-code
  if (method === "post" && path === "/auth/generate-code") {
    const phone = String(body.phone || "").trim();
    if (!phone) return makeError(config, 400, "phone required");
    const code =
      Math.random().toString(36).substring(2, 6).toUpperCase() +
      "-" +
      Math.random().toString(36).substring(2, 6).toUpperCase();
    let user = db.users.find((u) => normalizePhone(u.phone) === normalizePhone(phone));
    if (!user) {
      user = {
        id: `u-${Date.now()}`,
        phone,
        name: body.name || "Клиент",
        role: "client",
        access_code: code,
      };
      db.users.push(user);
    } else {
      user.access_code = code;
    }
    saveDb(db);
    return makeResponse(config, { code, message: "Code generated" });
  }

  // GET /stages/my (client — published only)
  if (method === "get" && path === "/stages/my") {
    return makeResponse(
      config,
      db.stages.filter((s) => s.status === "published")
    );
  }

  // GET /stages/foreman/my
  if (method === "get" && path === "/stages/foreman/my") {
    return makeResponse(config, db.stages);
  }

  // POST /stages/:id/voice or /stages/new/voice
  const voiceMatch = path.match(/^\/stages\/([^/]+)\/voice$/);
  if (method === "post" && voiceMatch) {
    const stageId = voiceMatch[1];
    const text = String(body.text || "").trim();
    const note = String(body.note || "").trim();
    const hasPhoto = Boolean(body.photo);
    const numMatch = text.match(/(\d{1,3})\s*%?/);
    const progress = numMatch ? Math.min(100, Math.max(0, parseInt(numMatch[1], 10))) : null;
    const nowIso = new Date().toISOString();

    let stage;
    if (stageId === "new") {
      const name = text.replace(/\d{1,3}\s*%?/g, "").replace(/[—–-]/g, " ").trim() || "Новый этап";
      stage = {
        id: `st-${Date.now()}`,
        name: name.charAt(0).toUpperCase() + name.slice(1),
        project_name: db.project.name,
        planned_progress: 100,
        actual_progress: progress ?? 0,
        status: hasPhoto ? "published" : "draft",
        created_at: nowIso,
        updated_at: nowIso,
        voice_commands: [],
      };
      db.stages.push(stage);
    } else {
      stage = db.stages.find((s) => s.id === stageId);
      if (!stage) return makeError(config, 404, "Этап не найден");
      if (progress !== null) stage.actual_progress = progress;
      if (hasPhoto) stage.status = "published";
      stage.updated_at = nowIso;
    }

    if (text) {
      stage.voice_commands.unshift({
        foreman_name: localStorage.getItem("name") || "Прораб Иван",
        comment: text,
        created_at: nowIso,
      });
    }
    if (note) {
      stage.voice_commands.unshift({
        foreman_name: localStorage.getItem("name") || "Прораб Иван",
        comment: note,
        created_at: nowIso,
      });
    }
    saveDb(db);
    return makeResponse(config, { ok: true, stage });
  }

  // POST /stages/:id/notes
  const notesMatch = path.match(/^\/stages\/([^/]+)\/notes$/);
  if (method === "post" && notesMatch) {
    const stage = db.stages.find((s) => s.id === notesMatch[1]);
    if (!stage) return makeError(config, 404, "Этап не найден");
    const nowIso = new Date().toISOString();
    stage.voice_commands.unshift({
      foreman_name: localStorage.getItem("name") || "Прораб Иван",
      comment: String(body.note || "").trim(),
      created_at: nowIso,
    });
    stage.updated_at = nowIso;
    saveDb(db);
    return makeResponse(config, { ok: true });
  }

  // DELETE /stages/:id
  const delMatch = path.match(/^\/stages\/([^/]+)$/);
  if (method === "delete" && delMatch) {
    db.stages = db.stages.filter((s) => s.id !== delMatch[1]);
    saveDb(db);
    return makeResponse(config, { ok: true });
  }

  // GET /stages/manager/stats
  if (method === "get" && path === "/stages/manager/stats") {
    const total = db.stages.length;
    const published = db.stages.filter((s) => s.status === "published").length;
    const avg = total
      ? Math.round(db.stages.reduce((acc, s) => acc + (s.actual_progress || 0), 0) / total)
      : 0;
    return makeResponse(config, [
      { project: db.project.name, avg_progress: avg, total_stages: total, published },
    ]);
  }

  // GET /stages/manager/all
  if (method === "get" && path === "/stages/manager/all") {
    return makeResponse(config, db.stages);
  }

  // GET /stages/manager/history
  if (method === "get" && path === "/stages/manager/history") {
    const history = db.stages
      .flatMap((s) =>
        (s.voice_commands || []).map((vc) => ({
          ...vc,
          stage_name: s.name,
        }))
      )
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return makeResponse(config, history);
  }

  // GET /stages/manager/stage/:id
  const stageDetailMatch = path.match(/^\/stages\/manager\/stage\/([^/]+)$/);
  if (method === "get" && stageDetailMatch) {
    const stage = db.stages.find((s) => s.id === stageDetailMatch[1]);
    if (!stage) return makeError(config, 404, "Этап не найден");
    return makeResponse(config, stage);
  }

  // PATCH /stages/:id/comment
  const patchCommentMatch = path.match(/^\/stages\/([^/]+)\/comment$/);
  if (method === "patch" && patchCommentMatch) {
    const stage = db.stages.find((s) => s.id === patchCommentMatch[1]);
    if (!stage || !stage.voice_commands?.length) {
      return makeError(config, 404, "Отчёт не найден");
    }
    stage.voice_commands[0].comment = String(body.comment || "");
    stage.updated_at = new Date().toISOString();
    saveDb(db);
    return makeResponse(config, { ok: true });
  }

  return makeError(config, 404, "Not found");
}
