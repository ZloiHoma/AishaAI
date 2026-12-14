
// Вместо import express from "express";
import express from "express";
const app = express(); // <--- Важно взять .default
import cors from "cors";
import fs from "fs";
import path from "path";
import 'dotenv/config';
import { pool } from "./db.js";
import authRoutes from "./routes/auth.js";
import projectRoutes from "./routes/projects.js";
import stageRoutes from "./routes/stages.js";
import { startVKBot, stopVKBot } from "./services/vk.js";


app.use(cors());
app.use(express.json({ limit: "2mb" }));

const UPLOADS_DIR = process.env.VERCEL ? "/tmp/uploads" : path.resolve("uploads");

app.use(
  "/uploads",
  express.static(UPLOADS_DIR, { maxAge: "7d" })
);

app.get("/api/health", (_req, res) => res.json({ ok: true }));

let dbInitPromise = null;
app.use(async (_req, _res, next) => {
  if (process.env.VERCEL) {
    if (!dbInitPromise) dbInitPromise = initDb();
    await dbInitPromise;
  }
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/stages", stageRoutes);

// диагностика: есть ли связь с БД
app.get("/api/health/db", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ db: "ok" });
  } catch (e) {
    res.status(500).json({ db: "error", error: e.message });
  }
});

app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));

const PORT = process.env.PORT || 4000;

async function initDb() {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  if (process.env.RUN_SCHEMA === "true") {
    const schemaPath = new URL("./schema.sql", import.meta.url);
    if (fs.existsSync(schemaPath)) {
      try {
        const sql = fs.readFileSync(schemaPath, "utf8");
        await pool.query(sql);
        console.log("schema applied");
      } catch (e) {
        console.error("schema error:", e.message);
      }
    }
  }

  try {
    await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS vk_id BIGINT`);
    await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS access_code VARCHAR(20)`);
    await pool.query(`ALTER TABLE voice_commands ADD COLUMN IF NOT EXISTS comment TEXT`);
  } catch (e) {
    console.warn("schema patch warn:", e.message);
  }

  try {
    const { rows } = await pool.query(`SELECT COUNT(*)::int AS cnt FROM users`);
    if (rows[0].cnt === 0) {
      await pool.query(`
        INSERT INTO users(phone, name, role) VALUES
          ('+79001111111', 'Прораб Иван', 'foreman'),
          ('+79002222222', 'Начальник Пётр', 'manager'),
          ('+79003333333', 'Клиент Анна', 'client')
        ON CONFLICT (phone) DO NOTHING;
      `);
      await pool.query(`
        INSERT INTO projects(name, address, manager_id, client_id, access_code)
        SELECT 'Коттедж на Рублёвке', 'Москва, Рублёвка 1',
               (SELECT id FROM users WHERE phone='+79002222222'),
               (SELECT id FROM users WHERE phone='+79003333333'),
               'A1B2-C3D4'
        ON CONFLICT (access_code) DO NOTHING;
      `);
      await pool.query(`
        INSERT INTO project_foremen(project_id, foreman_id)
        SELECT p.id, u.id FROM projects p, users u
        WHERE p.access_code='A1B2-C3D4' AND u.phone='+79001111111'
        ON CONFLICT DO NOTHING;
      `);
      await pool.query(`
        INSERT INTO stages(project_id, name, planned_progress, actual_progress, status)
        SELECT p.id, v.name, 100, v.actual, v.status
        FROM projects p
        CROSS JOIN (VALUES
          ('Потолки', 20, 'published'),
          ('Укладка плитки', 80, 'published'),
          ('Кровля', 0, 'draft')
        ) AS v(name, actual, status)
        WHERE p.access_code='A1B2-C3D4';
      `);
      console.log("Demo seed applied");
    }
  } catch (e) {
    console.warn("seed warn:", e.message);
  }
}

async function bootstrap() {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });

  if (!process.env.VERCEL) {
    // Сначала открываем порт, чтобы хостинг видел, что приложение живо
    app.listen(PORT, "0.0.0.0", () => console.log(`Backend on :${PORT}`));
    console.log("DB init...");
    await initDb();
    console.log("DB init done");
    try {
      await startVKBot();
    } catch (e) {
      console.error("VK bot error:", e.message);
    }
  }
}

bootstrap().catch((e) => {
  console.error("Bootstrap error:", e);
});

export default app;

process.on("SIGTERM", async () => {
  console.log("SIGTERM: closing");
  stopVKBot();
  await pool.end();
  process.exit(0);
});