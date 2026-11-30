import crypto from "node:crypto";
import { fromNodeHeaders } from "better-auth/node";
import { auth, pool } from "../src/lib/auth.js";

let schemaPromise;

async function ensureInvitesTable() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS public.locusz_testimonial_invites (
          id BIGSERIAL PRIMARY KEY,
          token VARCHAR(64) NOT NULL UNIQUE,
          label VARCHAR(80) NOT NULL DEFAULT '',
          expires_at TIMESTAMPTZ NOT NULL,
          used_at TIMESTAMPTZ,
          testimonial_id BIGINT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await pool.query(`
        CREATE INDEX IF NOT EXISTS locusz_testimonial_invites_token_idx
        ON public.locusz_testimonial_invites (token)
      `);
    })().catch((error) => {
      schemaPromise = null;
      throw error;
    });
  }
  await schemaPromise;
}

async function isAdmin(req) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(adminEmail && session?.user?.email?.trim().toLowerCase() === adminEmail);
}

function mapInvite(row) {
  return {
    id: String(row.id),
    token: row.token,
    label: row.label || "",
    status: row.status,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    usedAt: row.used_at,
  };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!["GET", "POST", "DELETE"].includes(req.method)) {
    res.setHeader("Allow", "GET, POST, DELETE");
    return res.status(405).json({ message: "Method not allowed" });
  }
  try {
    await ensureInvitesTable();
    if (!(await isAdmin(req))) {
      return res.status(403).json({ message: "Akses admin diperlukan." });
    }

    if (req.method === "GET") {
      const result = await pool.query(`
        SELECT
          id::text AS id,
          token,
          label,
          created_at,
          expires_at,
          used_at,
          CASE
            WHEN used_at IS NOT NULL THEN 'used'
            WHEN expires_at <= NOW() THEN 'expired'
            ELSE 'active'
          END AS status
        FROM public.locusz_testimonial_invites
        ORDER BY created_at DESC, id DESC
        LIMIT 100
      `);
      return res.status(200).json({ invites: result.rows.map(mapInvite) });
    }

    const body = req.body && typeof req.body === "object" ? req.body : {};

    if (req.method === "POST") {
      const label = typeof body.label === "string" ? body.label.trim().slice(0, 80) : "";
      const requestedDays = Number(body.expiresInDays);
      const days = Number.isInteger(requestedDays) && requestedDays >= 1 && requestedDays <= 90 ? requestedDays : 14;
      const token = crypto.randomBytes(18).toString("base64url");
      const result = await pool.query(
        `INSERT INTO public.locusz_testimonial_invites (token, label, expires_at)
         VALUES ($1, $2, NOW() + ($3 || ' days')::interval)
         RETURNING id::text AS id, token, label, created_at, expires_at, used_at, 'active' AS status`,
        [token, label, String(days)]
      );
      return res.status(201).json({ invite: mapInvite(result.rows[0]) });
    }

    const id = body.id;
    if (!/^(?:[1-9][0-9]*)$/.test(String(id ?? ""))) {
      return res.status(400).json({ message: "ID link tidak valid." });
    }
    const result = await pool.query(
      "DELETE FROM public.locusz_testimonial_invites WHERE id = $1::bigint RETURNING id",
      [id]
    );
    if (!result.rowCount) return res.status(404).json({ message: "Link testimoni tidak ditemukan." });
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Testimonial invites API error:", error);
    return res.status(500).json({ message: "Layanan link testimoni sedang tidak tersedia." });
  }
}
