
import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import { pool } from "./db.js";
import authRoutes from "./routes/auth.js";
import projectRoutes from "./routes/projects.js";
import stageRoutes from "./routes/stages.js";
import { startVKBot, stopVKBot } from "./services/vk.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.use(
  "/uploads",
  express.static(path.resolve("uploads"), { maxAge: "7d" })
);

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/stages", stageRoutes);

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));

const PORT = process.env.PORT || 4000;

async function bootstrap() {
  fs.mkdirSync(path.resolve("uploads"), { recursive: true });

  if (process.env.RUN_SCHEMA === "true") {
    const schemaPath = path.resolve("src/schema.sql");
    if (fs.existsSync(schemaPath)) {
      const sql = fs.readFileSync(schemaPath, "utf8");
      await pool.query(sql);
      console.log("schema applied");
    }
  }

  try {
    await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS vk_id BIGINT`);
    await pool.query(`ALTER TABLE voice_commands ADD COLUMN IF NOT EXISTS comment TEXT`);
  } catch (e) {
    console.warn("schema patch warn:", e.message);
  }

  app.listen(PORT, () => console.log(`Backend on :${PORT}`));

  await startVKBot();
}

bootstrap().catch((e) => {
  console.error("Bootstrap error:", e);
  process.exit(1);
});

process.on("SIGTERM", async () => {
  console.log("SIGTERM: closing");
  stopVKBot();
  await pool.end();
  process.exit(0);
});