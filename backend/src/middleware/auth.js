
import jwt from "jsonwebtoken";
import { pool } from "../db.js";

export function auth(requiredRoles = null) {
  const roles = requiredRoles
    ? Array.isArray(requiredRoles)
      ? requiredRoles
      : [requiredRoles]
    : null;

  return async (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "No token" });

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ error: "Invalid token" });
    }

    try {
      const { rows } = await pool.query(
        `SELECT u.id, u.role, u.name, u.phone,
                (SELECT p.id FROM projects p
                 WHERE p.client_id = u.id
                 ORDER BY p.created_at DESC LIMIT 1) AS project_id
         FROM users u WHERE u.id = $1`,
        [payload.id]
      );
      if (!rows.length) return res.status(401).json({ error: "User not found" });

      const u = rows[0];
      req.user = {
        id: u.id,
        role: u.role,
        name: u.name,
        phone: u.phone,
        projectId: u.project_id || null,
      };

      if (roles && !roles.includes(req.user.role)) {
        return res.status(403).json({ error: "Forbidden" });
      }
      next();
    } catch (e) {
      console.error("auth error:", e);
      res.status(500).json({ error: "Auth failed" });
    }
  };
}