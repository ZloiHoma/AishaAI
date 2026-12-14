import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { pool } from "../db.js";
import { auth } from "../middleware/auth.js";
import { notifyStageUpdateVK } from "../services/vk.js";

const router = express.Router();

const UPLOADS_DIR = process.env.VERCEL ? "/tmp/uploads" : path.resolve("uploads");

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || ".bin";
    cb(null, `${Date.now()}_${crypto.randomUUID()}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 15 * 1024 * 1024 } });

function safeUnlink(url) {
  if (!url) return;
  const name = path.basename(url);
  const full = path.join(UPLOADS_DIR, name);
  if (!full.startsWith(UPLOADS_DIR)) return;
  fs.unlink(full, (e) => {
    if (e && e.code !== "ENOENT") console.warn("unlink:", full, e.message);
  });
}

router.post(
  "/:stageId/voice",
  auth("foreman"),
  upload.fields([
    { name: "audio", maxCount: 1 },
    { name: "photo", maxCount: 1 },
  ]),
  async (req, res) => {
    const { stageId } = req.params;
    const audioFile = req.files?.audio?.[0];
    const photoFile = req.files?.photo?.[0];

    let parsed;
    let transcript;

    if (req.body.text) {
      transcript = req.body.text;
      const match = transcript.match(/\d+/);
      let progress = match ? parseInt(match[0], 10) : 0;
      if (progress > 100) progress = 100;
      if (progress < 0) progress = 0;
      const cleanName = transcript
        .replace(/\d+/g, "")
        .replace(/%/g, "")
        .replace(/процентов/gi, "")
        .replace(/процента/gi, "")
        .replace(/процент/gi, "")
        .trim();
      parsed = { progress, comment: transcript, stage: cleanName };
    } else {
      transcript = "Голосовое сообщение (ИИ отключен)";
      parsed = { progress: 0, comment: transcript };
    }

    const progress = parsed.progress ?? 0;
    const comment = parsed.comment || transcript;
    const audioUrl = audioFile ? `/uploads/${audioFile.filename}` : null;
    const photoUrl = photoFile ? `/uploads/${photoFile.filename}` : null;

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      let actualStageId = stageId;

      if (stageId === "new") {
        const projRes = await client.query(
          `SELECT project_id FROM project_foremen WHERE foreman_id = $1 LIMIT 1`,
          [req.user.id]
        );
        if (!projRes.rows.length) {
          await client.query("ROLLBACK");
          safeUnlink(photoUrl);
          safeUnlink(audioUrl);
          return res.status(400).json({ error: "Foreman has no project" });
        }

        const projectId = projRes.rows[0].project_id;
        const stageName = parsed.stage || "Новый этап";

        const duplicateCheck = await client.query(
          `SELECT id, name FROM stages 
           WHERE project_id = $1 
           AND LOWER(TRIM(name)) = LOWER(TRIM($2))`,
          [projectId, stageName]
        );

        if (duplicateCheck.rows.length > 0) {
          await client.query("ROLLBACK");
          safeUnlink(photoUrl);
          safeUnlink(audioUrl);
          return res.status(409).json({
            error: `Этап "${stageName}" уже существует в этом проекте`,
          });
        }

        const newStage = await client.query(
          `INSERT INTO stages(project_id, name, planned_progress, actual_progress, status, created_at, updated_at)
           VALUES ($1,$2,100,$3,$4,NOW(),NOW()) RETURNING id`,
          [projectId, stageName, progress, photoFile ? "published" : "draft"]
        );
        actualStageId = newStage.rows[0].id;
      } else {
        const own = await client.query(
          `SELECT 1 FROM stages s
             JOIN project_foremen pf ON pf.project_id = s.project_id
            WHERE s.id = $1 AND pf.foreman_id = $2`,
          [actualStageId, req.user.id]
        );
        if (!own.rowCount) {
          await client.query("ROLLBACK");
          safeUnlink(photoUrl);
          safeUnlink(audioUrl);
          return res.status(403).json({ error: "Not your stage" });
        }

        let newStatus = "published";

        await client.query(
          `UPDATE stages
              SET actual_progress = $1,
                  updated_by      = $2,
                  updated_at      = NOW(),
                  status          = $3
            WHERE id = $4`,
          [progress, req.user.id, newStatus, actualStageId]
        );
      }

      await client.query(
        `INSERT INTO voice_commands(stage_id, foreman_id, transcript, parsed_payload, audio_url, comment)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [actualStageId, req.user.id, transcript, parsed, audioUrl, comment]
      );

      if (req.body.note) {
        await client.query(
          `INSERT INTO voice_commands(stage_id, foreman_id, transcript, comment)
           VALUES ($1,$2,$3,$4)`,
          [actualStageId, req.user.id, `[ЗАМЕТКА] ${req.body.note}`, `[ЗАМЕТКА] ${req.body.note}`]
        );
      }

      if (photoFile) {
        await client.query(
          `INSERT INTO stage_photos(stage_id, photo_url, uploaded_by)
           VALUES ($1,$2,$3)`,
          [actualStageId, photoUrl, req.user.id]
        );
      }

      const { rows: st } = await client.query(
        `SELECT status FROM stages WHERE id = $1`,
        [actualStageId]
      );
      const finalStatus = st[0]?.status || "draft";

      await client.query("COMMIT");

      try {
        const { rows } = await pool.query(
          `SELECT s.name AS stage_name, s.actual_progress, s.planned_progress, s.status,
                  p.name AS project_name, c.vk_id AS client_vk, m.vk_id AS manager_vk
             FROM stages s
             JOIN projects p ON p.id = s.project_id
             LEFT JOIN users c ON c.id = p.client_id
             LEFT JOIN users m ON m.id = p.manager_id
            WHERE s.id = $1`,
          [actualStageId]
        );
        const r = rows[0];
        if (r) {
          const isNew = stageId === "new";
          const payload = {
            projectName: r.project_name,
            stageName: r.stage_name,
            progress: r.actual_progress,
            plannedProgress: r.planned_progress,
            status: r.status,
            comment,
            isNew,
          };
          if (r.client_vk) await notifyStageUpdateVK({ peerId: r.client_vk, audience: "client", ...payload });
          if (r.manager_vk) await notifyStageUpdateVK({ peerId: r.manager_vk, audience: "manager", ...payload });
        }
      } catch (e) {
        console.warn("VK notify failed:", e.message);
      }

      res.json({
        stageId: actualStageId,
        status: finalStatus,
        parsed,
        transcript,
        comment,
        photo: photoUrl,
      });
    } catch (e) {
      await client.query("ROLLBACK");
      safeUnlink(photoUrl);
      safeUnlink(audioUrl);
      console.error("voice error:", e);
      res.status(500).json({ error: e.message });
    } finally {
      client.release();
    }
  }
);

router.delete("/:id", auth("foreman"), async (req, res) => {
  const { id } = req.params;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const own = await client.query(
      `SELECT 1 FROM stages s
         JOIN project_foremen pf ON pf.project_id = s.project_id
        WHERE s.id = $1 AND pf.foreman_id = $2`,
      [id, req.user.id]
    );
    if (!own.rowCount) {
      await client.query("ROLLBACK");
      return res.status(403).json({ error: "Not your stage" });
    }

    const { rows: photos } = await client.query(
      `SELECT photo_url FROM stage_photos WHERE stage_id = $1`,
      [id]
    );
    const { rows: voices } = await client.query(
      `SELECT audio_url FROM voice_commands WHERE stage_id = $1 AND audio_url IS NOT NULL`,
      [id]
    );

    await client.query("DELETE FROM stages WHERE id = $1", [id]);
    await client.query("COMMIT");

    for (const r of photos) safeUnlink(r.photo_url);
    for (const r of voices) safeUnlink(r.audio_url);

    res.json({ ok: true });
  } catch (e) {
    await client.query("ROLLBACK");
    res.status(500).json({ error: e.message });
  } finally {
    client.release();
  }
});

router.get("/foreman/my", auth("foreman"), async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT s.id, s.name, s.actual_progress, s.status, s.updated_at,
              (SELECT photo_url FROM stage_photos ph
                WHERE ph.stage_id = s.id
                ORDER BY ph.created_at DESC LIMIT 1) AS photo,
              (SELECT comment FROM voice_commands vc
                WHERE vc.stage_id = s.id AND vc.comment LIKE '[ЗАМЕТКА]%'
                ORDER BY vc.created_at DESC LIMIT 1) AS last_note
         FROM stages s
         JOIN project_foremen pf ON pf.project_id = s.project_id
        WHERE pf.foreman_id = $1
        ORDER BY s.updated_at DESC`,
      [req.user.id]
    );
    
    const mapped = rows.map(r => ({
      ...r,
      last_note: r.last_note ? r.last_note.replace('[ЗАМЕТКА] ', '') : null
    }));

    res.json(mapped);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get("/my", auth("client"), async (req, res) => {
  if (!req.user.projectId) return res.json([]);
  try {
    const { rows } = await pool.query(
      `SELECT s.id, s.name, s.actual_progress, s.planned_progress, s.updated_at,
              (SELECT COUNT(*)::int FROM stage_photos ph WHERE ph.stage_id = s.id) AS photos_count
         FROM stages s
        WHERE s.project_id = $1 AND s.status = 'published'
        ORDER BY s.updated_at DESC`,
      [req.user.projectId]
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get("/client/:stageId", auth("client"), async (req, res) => {
  const { stageId } = req.params;
  try {
    const { rows } = await pool.query(
      `SELECT s.id, s.name, s.actual_progress, s.planned_progress, s.status,
              s.updated_at, p.name AS project_name
         FROM stages s
         JOIN projects p ON p.id = s.project_id
        WHERE s.id = $1 AND p.client_id = $2 AND s.status = 'published'`,
      [stageId, req.user.id]
    );
    if (!rows.length) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get("/manager/stats", auth("manager"), async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT p.id, p.name AS project,
              COUNT(s.id)::int AS total_stages,
              COUNT(s.id) FILTER (WHERE s.status = 'published')::int AS published,
              COALESCE(ROUND(AVG(s.actual_progress))::int, 0) AS avg_progress,
              MAX(s.updated_at) AS last_update
         FROM projects p
         LEFT JOIN stages s ON s.project_id = p.id
        WHERE p.manager_id = $1
        GROUP BY p.id ORDER BY p.name`,
      [req.user.id]
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get("/manager/all", auth("manager"), async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT s.id, s.name, s.actual_progress, s.planned_progress, s.status,
              s.updated_at, s.created_at, p.name AS project_name,
              (SELECT photo_url FROM stage_photos ph
                WHERE ph.stage_id = s.id
                ORDER BY ph.created_at DESC LIMIT 1) AS photo,
              (SELECT COUNT(*)::int FROM stage_photos ph WHERE ph.stage_id = s.id) AS photos_count
         FROM stages s
         JOIN projects p ON p.id = s.project_id
        WHERE p.manager_id = $1
        ORDER BY s.updated_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get("/manager/stage/:id", auth("manager"), async (req, res) => {
  const { id } = req.params;
  try {
    const { rows } = await pool.query(
      `SELECT s.*, p.name AS project_name
         FROM stages s
         JOIN projects p ON p.id = s.project_id
        WHERE s.id = $1 AND p.manager_id = $2`,
      [id, req.user.id]
    );
    if (!rows.length) return res.status(404).json({ error: "Not found" });

    const { rows: voices } = await pool.query(
      `SELECT vc.id, vc.transcript, vc.comment, vc.audio_url, vc.parsed_payload,
              vc.created_at, u.name AS foreman_name
         FROM voice_commands vc
         LEFT JOIN users u ON u.id = vc.foreman_id
        WHERE vc.stage_id = $1 ORDER BY vc.created_at DESC`,
      [id]
    );
    res.json({ ...rows[0], voice_commands: voices });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get("/manager/history", auth("manager"), async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT vc.created_at, vc.comment, s.name AS stage_name, u.name AS foreman_name
         FROM voice_commands vc
         JOIN stages s ON s.id = vc.stage_id
         JOIN projects p ON p.id = s.project_id
         JOIN users u ON u.id = vc.foreman_id
        WHERE p.manager_id = $1
        ORDER BY vc.created_at DESC LIMIT 50`,
      [req.user.id]
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch("/:stageId/comment", auth("manager"), async (req, res) => {
  const { comment } = req.body;
  if (!comment) return res.status(400).json({ error: "comment required" });

  try {
    const own = await pool.query(
      `SELECT 1 FROM stages s JOIN projects p ON p.id = s.project_id 
       WHERE s.id = $1 AND p.manager_id = $2`,
      [req.params.stageId, req.user.id]
    );
    if (!own.rowCount) return res.status(403).json({ error: "Not your project" });

    await pool.query(
      `UPDATE voice_commands SET comment = $1 
       WHERE id = (SELECT id FROM voice_commands WHERE stage_id = $2 ORDER BY created_at DESC LIMIT 1)`,
      [comment, req.params.stageId]
    );

    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post("/:stageId/notes", auth("foreman"), async (req, res) => {
  const { note } = req.body;
  if (!note) return res.status(400).json({ error: "Текст заметки обязателен" });

  try {
    const own = await pool.query(
      `SELECT 1 FROM stages s
       JOIN project_foremen pf ON pf.project_id = s.project_id
       WHERE s.id = $1 AND pf.foreman_id = $2`,
      [req.params.stageId, req.user.id]
    );
    if (!own.rowCount) return res.status(403).json({ error: "Not your stage" });

    await pool.query(
      `INSERT INTO voice_commands(stage_id, foreman_id, transcript, comment)
       VALUES ($1, $2, $3, $4)`,
      [req.params.stageId, req.user.id, `[ЗАМЕТКА] ${note}`, `[ЗАМЕТКА] ${note}`]
    );

    res.json({ ok: true, message: "Заметка сохранена" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;