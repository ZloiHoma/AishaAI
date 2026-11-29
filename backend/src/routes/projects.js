
import express from "express";
import { pool } from "../db.js";
import { auth } from "../middleware/auth.js";
import { bot } from "../services/vk.js";

const router = express.Router();

// создать проект (менеджер)
router.post("/", auth("manager"), async (req, res) => {
  const { name, address, client_id, access_code } = req.body || {};
  if (!name) return res.status(400).json({ error: "name required" });

  try {
    const { rows } = await pool.query(
      `INSERT INTO projects(name, address, manager_id, client_id, access_code)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING *`,
      [name, address || null, req.user.id, client_id || null, access_code || null]
    );
    const project = rows[0];

    if (client_id) {
      const { rows: c } = await pool.query(
        `SELECT vk_id, name FROM users WHERE id = $1`,
        [client_id]
      );
      if (c[0]?.vk_id) {
        await bot.send(
          c[0].vk_id,
          `🏗 Вам назначен проект: ${name}\nМенеджер: ${req.user.name || "—"}`
        );
      }
    }

    res.json(project);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// список проектов (менеджер — свои, клиент — свои)
router.get("/", auth(["manager", "client"]), async (req, res) => {
  try {
    let sql, params;
    if (req.user.role === "manager") {
      sql = `SELECT * FROM projects WHERE manager_id = $1 ORDER BY created_at DESC`;
      params = [req.user.id];
    } else {
      sql = `SELECT * FROM projects WHERE client_id = $1 ORDER BY created_at DESC`;
      params = [req.user.id];
    }
    const { rows } = await pool.query(sql, params);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// один проект
router.get("/:id", auth(["manager", "client"]), async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT * FROM projects
        WHERE id = $1
          AND (manager_id = $2 OR client_id = $2)`,
      [req.params.id, req.user.id]
    );
    if (!rows.length) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// назначить бригадира
router.post("/:id/foremen", auth("manager"), async (req, res) => {
  const { foreman_id } = req.body || {};
  if (!foreman_id) return res.status(400).json({ error: "foreman_id required" });
  try {
    const own = await pool.query(
      `SELECT 1 FROM projects WHERE id = $1 AND manager_id = $2`,
      [req.params.id, req.user.id]
    );
    if (!own.rowCount) return res.status(403).json({ error: "Not your project" });

    await pool.query(
      `INSERT INTO project_foremen(project_id, foreman_id)
       VALUES ($1,$2) ON CONFLICT DO NOTHING`,
      [req.params.id, foreman_id]
    );

    const { rows } = await pool.query(
      `SELECT p.name AS project_name, u.vk_id
         FROM projects p, users u
        WHERE p.id = $1 AND u.id = $2`,
      [req.params.id, foreman_id]
    );
    if (rows[0]?.vk_id) {
      await bot.send(
        rows[0].vk_id,
        ` Вы назначены на проект: ${rows[0].project_name}`
      );
    }

    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;