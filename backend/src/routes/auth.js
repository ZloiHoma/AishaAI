import express from "express";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";
import { sendVKMessage } from "../services/vk.js";

const router = express.Router();

router.post("/login", async (req, res) => {
  const phone = req.body.phone;
  const code = req.body.code || req.body.accessCode;

  if (!phone && !code) {
    return res.status(400).json({ error: "Введите телефон или код доступа" });
  }

  try {
    let user = null;

    if (phone) {
      const { rows } = await pool.query(
        `SELECT id, phone, name, role FROM users WHERE phone = $1`,
        [phone]
      );
      if (rows.length) user = rows[0];
    }

    if (!user && code) {
      const normCode = String(code).trim().toUpperCase();
      // 1) персональный код клиента (генерируется через /generate-code)
      const { rows } = await pool.query(
        `SELECT id, phone, name, role FROM users WHERE UPPER(access_code) = $1`,
        [normCode]
      );
      if (rows.length) user = rows[0];

      // 2) код доступа проекта -> клиент этого проекта
      if (!user) {
        const { rows: pRows } = await pool.query(
          `SELECT u.id, u.phone, u.name, u.role
             FROM projects p JOIN users u ON u.id = p.client_id
            WHERE UPPER(p.access_code) = $1`,
          [normCode]
        );
        if (pRows.length) user = pRows[0];
      }
    }

    if (!user) {
      return res.status(404).json({ error: "Пользователь не найден. Проверьте телефон или код." });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );

    res.json({ token, user });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post("/generate-code", async (req, res) => {
  const { phone, name } = req.body || {};
  if (!phone) return res.status(400).json({ error: "phone required" });

  try {
    const code = Math.random().toString(36).substring(2, 6).toUpperCase() + "-" + Math.random().toString(36).substring(2, 6).toUpperCase();

    let { rows } = await pool.query(`SELECT id FROM users WHERE phone = $1`, [phone]);
    let userId;
    
    if (!rows.length) {
      const newUser = await pool.query(
        `INSERT INTO users(phone, name, role) VALUES ($1, $2, 'client') RETURNING id`,
        [phone, name || "Клиент"]
      );
      userId = newUser.rows[0].id;
    } else {
      userId = rows[0].id;
    }

    await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS access_code VARCHAR(20)`);
    await pool.query(`UPDATE users SET access_code = $1 WHERE id = $2`, [code, userId]);

    const { rows: uRows } = await pool.query(`SELECT vk_id FROM users WHERE id = $1`, [userId]);
    if (uRows[0].vk_id) {
      await sendVKMessage({
        peerId: uRows[0].vk_id,
        text: ` Ваш код доступа для входа на сайт: ${code}`
      });
    }

    res.json({ code, message: "Code generated" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;