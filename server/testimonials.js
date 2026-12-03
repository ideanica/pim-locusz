import crypto from "node:crypto";
import { pool } from "../src/lib/auth.js";
import { getPayload, isAdmin, methodNotAllowed, validId } from "./http.js";

/* ------------------------------------------------------------------ */
/* Schema                                                              */
/* ------------------------------------------------------------------ */

let testimonialsSchemaPromise;

async function ensureTestimonialsTable() {
  if (!testimonialsSchemaPromise) {
    testimonialsSchemaPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS public.locusz_testimonials (
          id BIGSERIAL PRIMARY KEY,
          customer_name VARCHAR(80) NOT NULL,
          message VARCHAR(300) NOT NULL,
          rating SMALLINT NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
          status VARCHAR(12) NOT NULL DEFAULT 'approved' CHECK (status IN ('pending','approved','rejected')),
          photo_data TEXT,
          photo_mime VARCHAR(30),
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      // Older installations only had name, message, rating and created_at.
      // Existing rows are retained and default to approved.
      await pool.query(`
        ALTER TABLE public.locusz_testimonials
          ADD COLUMN IF NOT EXISTS status VARCHAR(12) NOT NULL DEFAULT 'approved',
          ADD COLUMN IF NOT EXISTS photo_data TEXT,
          ADD COLUMN IF NOT EXISTS photo_mime VARCHAR(30)
      `);
      await pool.query(`
        CREATE INDEX IF NOT EXISTS locusz_testimonials_public_created_idx
        ON public.locusz_testimonials (status, created_at DESC, id DESC)
      `);
    })().catch((error) => {
      testimonialsSchemaPromise = null;
      throw error;
    });
  }
  await testimonialsSchemaPromise;
}

let invitesSchemaPromise;

async function ensureInvitesTable() {
  if (!invitesSchemaPromise) {
    invitesSchemaPromise = (async () => {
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
      invitesSchemaPromise = null;
      throw error;
    });
  }
  await invitesSchemaPromise;
}

/* ------------------------------------------------------------------ */
/* Validation helpers                                                  */
/* ------------------------------------------------------------------ */

function validateContent(body) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const rating = Number(body.rating);
  if (!name || name.length > 80) {
    return { error: "Nama tampilan wajib diisi dan maksimal 80 karakter." };
  }
  if (!message || message.length > 300) {
    return { error: "Isi testimoni wajib diisi dan maksimal 300 karakter." };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: "Rating harus berupa angka 1 sampai 5." };
  }
  return { value: { name, message, rating } };
}

function validatePhoto(body) {
  if (!Object.prototype.hasOwnProperty.call(body, "photoData")) {
    return { included: false };
  }
  if (body.photoData === "" || body.photoData == null) {
    return { included: true, data: null, mime: null };
  }
  if (typeof body.photoData !== "string" || body.photoData.length > 1_000_000) {
    return { error: "Ukuran foto terlalu besar. Pilih foto lain." };
  }
  const match = body.photoData.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match) return { error: "Format foto tidak valid." };
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length > 700 * 1024) return { error: "Ukuran foto maksimal 700 KB setelah kompresi." };
  const mime = match[1];
  const validSignature = mime === "image/jpeg"
    ? buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
    : mime === "image/png"
      ? buffer.length > 8 && buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
      : buffer.length > 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
  if (!validSignature) return { error: "Isi file foto tidak sesuai dengan formatnya." };
  return { included: true, data: match[2], mime };
}

function validateInvitePhoto(body) {
  if (!Object.prototype.hasOwnProperty.call(body, "photoData")) return { data: null, mime: null };
  if (body.photoData === "" || body.photoData == null) return { data: null, mime: null };
  if (typeof body.photoData !== "string" || body.photoData.length > 1_000_000) {
    return { error: "Ukuran foto terlalu besar. Pilih foto lain." };
  }
  const match = body.photoData.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match) return { error: "Format foto tidak valid." };
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length > 700 * 1024) return { error: "Ukuran foto maksimal 700 KB setelah kompresi." };
  const mime = match[1];
  const validSignature = mime === "image/jpeg"
    ? buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
    : mime === "image/png"
      ? buffer.length > 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
      : buffer.length > 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP";
  if (!validSignature) return { error: "Isi file foto tidak sesuai dengan formatnya." };
  return { data: match[2], mime };
}

function mapTestimonial(row) {
  return {
    id: String(row.id),
    name: row.name,
    message: row.message,
    rating: Number(row.rating),
    status: row.status || "approved",
    createdAt: row.created_at,
    photoUrl: row.has_photo ? `/api/testimonials/photo?id=${row.id}` : null,
  };
}

async function readTestimonials(admin = false) {
  const result = await pool.query(`
    SELECT
      id::text AS id,
      customer_name AS name,
      message,
      rating,
      status,
      created_at,
      (photo_data IS NOT NULL) AS has_photo
    FROM public.locusz_testimonials
    ${admin ? "" : "WHERE status = 'approved'"}
    ORDER BY created_at DESC, id DESC
  `);
  return result.rows.map(mapTestimonial);
}

/* ------------------------------------------------------------------ */
/* GET/POST/PATCH/DELETE /api/testimonials                             */
/* ------------------------------------------------------------------ */

export async function testimonials(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!["GET", "POST", "PATCH", "DELETE"].includes(req.method)) {
    return methodNotAllowed(res, "GET, POST, PATCH, DELETE");
  }

  try {
    await ensureTestimonialsTable();

    if (req.method === "GET") {
      const adminView = req.query?.admin === "1";
      if (adminView && !(await isAdmin(req))) {
        return res.status(403).json({ message: "Akses admin diperlukan." });
      }
      return res.status(200).json({ testimonials: await readTestimonials(adminView) });
    }

    const admin = await isAdmin(req);
    const body = getPayload(req);

    if (req.method === "POST") {
      if (!admin) return res.status(403).json({ message: "Akses admin diperlukan untuk menambahkan testimoni." });
      const validated = validateContent(body);
      if (validated.error) return res.status(400).json({ message: validated.error });
      const photo = validatePhoto(body);
      if (photo.error) return res.status(400).json({ message: photo.error });
      const { name, message, rating } = validated.value;
      const status = ["pending", "approved", "rejected"].includes(body.status) ? body.status : "approved";
      const result = await pool.query(`
        INSERT INTO public.locusz_testimonials
          (customer_name, message, rating, status, photo_data, photo_mime)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id::text AS id, customer_name AS name, message, rating, status, created_at,
          (photo_data IS NOT NULL) AS has_photo
      `, [name, message, rating, status, photo.data ?? null, photo.mime ?? null]);
      return res.status(201).json({ testimonial: mapTestimonial(result.rows[0]), pending: status === "pending" });
    }

    if (!admin) return res.status(403).json({ message: "Akses admin diperlukan untuk mengelola testimoni." });
    if (!validId(body.id)) return res.status(400).json({ message: "ID testimoni tidak valid." });

    if (req.method === "PATCH") {
      const validated = validateContent(body);
      if (validated.error) return res.status(400).json({ message: validated.error });
      if (!["pending", "approved", "rejected"].includes(body.status)) {
        return res.status(400).json({ message: "Status testimoni tidak valid." });
      }
      const photo = validatePhoto(body);
      if (photo.error) return res.status(400).json({ message: photo.error });
      const { name, message, rating } = validated.value;
      const result = await pool.query(`
        UPDATE public.locusz_testimonials
        SET customer_name = $1,
            message = $2,
            rating = $3,
            status = $4,
            photo_data = CASE WHEN $5::boolean THEN $6::text ELSE photo_data END,
            photo_mime = CASE WHEN $5::boolean THEN $7::varchar ELSE photo_mime END
        WHERE id = $8::bigint
        RETURNING id::text AS id, customer_name AS name, message, rating, status, created_at,
          (photo_data IS NOT NULL) AS has_photo
      `, [name, message, rating, body.status, photo.included, photo.data ?? null, photo.mime ?? null, body.id]);
      if (!result.rowCount) return res.status(404).json({ message: "Testimoni tidak ditemukan." });
      return res.status(200).json({ testimonial: mapTestimonial(result.rows[0]) });
    }

    const result = await pool.query(
      "DELETE FROM public.locusz_testimonials WHERE id = $1::bigint RETURNING id",
      [body.id]
    );
    if (!result.rowCount) return res.status(404).json({ message: "Testimoni tidak ditemukan." });
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Testimonials API error:", error);
    return res.status(500).json({ message: "Layanan testimoni sedang tidak tersedia." });
  }
}

/* ------------------------------------------------------------------ */
/* GET /api/testimonials/photo?id=...                                  */
/* ------------------------------------------------------------------ */

export async function testimonialPhoto(req, res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).end();
  }
  const id = req.query?.id;
  if (!/^[1-9][0-9]*$/.test(String(id ?? ""))) return res.status(400).end();
  try {
    const result = await pool.query(
      "SELECT photo_data, photo_mime, status FROM public.locusz_testimonials WHERE id = $1::bigint",
      [id]
    );
    if (!result.rowCount || !result.rows[0].photo_data) return res.status(404).end();
    const item = result.rows[0];
    if (item.status !== "approved" && !(await isAdmin(req))) return res.status(404).end();
    const buffer = Buffer.from(item.photo_data, "base64");
    res.setHeader("Content-Type", item.photo_mime || "image/jpeg");
    res.setHeader("Content-Length", String(buffer.length));
    res.setHeader("Cache-Control", item.status === "approved" ? "public, max-age=300, stale-while-revalidate=3600" : "private, no-store");
    return res.status(200).end(buffer);
  } catch (error) {
    console.error("Testimonial photo API error:", error);
    return res.status(500).end();
  }
}

/* ------------------------------------------------------------------ */
/* GET/POST/DELETE /api/testimonial-invites                            */
/* ------------------------------------------------------------------ */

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

export async function testimonialInvites(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!["GET", "POST", "DELETE"].includes(req.method)) {
    return methodNotAllowed(res, "GET, POST, DELETE");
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

    const body = getPayload(req);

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

/* ------------------------------------------------------------------ */
/* GET/POST /api/testimonial-invite?token=...                          */
/* ------------------------------------------------------------------ */

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;

function invalid(res, status, reason, message) {
  return res.status(status).json({ valid: false, reason, message });
}

export async function testimonialInvite(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!["GET", "POST"].includes(req.method)) {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ valid: false, message: "Method not allowed" });
  }
  const body = getPayload(req);
  const token = String(req.query?.token ?? body.token ?? "").trim();
  if (!TOKEN_PATTERN.test(token)) return invalid(res, 400, "invalid", "Link testimoni tidak valid.");

  try {
    await ensureInvitesTable();

    if (req.method === "GET") {
      const result = await pool.query(
        `SELECT label, expires_at, used_at,
          CASE
            WHEN used_at IS NOT NULL THEN 'used'
            WHEN expires_at <= NOW() THEN 'expired'
            ELSE 'active'
          END AS status
         FROM public.locusz_testimonial_invites
         WHERE token = $1`,
        [token]
      );
      if (!result.rowCount) return invalid(res, 404, "not_found", "Link testimoni tidak ditemukan.");
      const invite = result.rows[0];
      if (invite.status === "used") return invalid(res, 409, "used", "Link ini sudah pernah dipakai.");
      if (invite.status === "expired") return invalid(res, 410, "expired", "Link testimoni sudah kedaluwarsa.");
      return res.status(200).json({ valid: true, label: invite.label || "", expiresAt: invite.expires_at });
    }

    const validated = validateContent(body);
    if (validated.error) return res.status(400).json({ valid: true, message: validated.error });
    const photo = validateInvitePhoto(body);
    if (photo.error) return res.status(400).json({ valid: true, message: photo.error });

    await ensureTestimonialsTable();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const inviteResult = await client.query(
        `SELECT id, used_at, expires_at,
          CASE
            WHEN used_at IS NOT NULL THEN 'used'
            WHEN expires_at <= NOW() THEN 'expired'
            ELSE 'active'
          END AS status
         FROM public.locusz_testimonial_invites
         WHERE token = $1
         FOR UPDATE`,
        [token]
      );
      if (!inviteResult.rowCount) {
        await client.query("ROLLBACK");
        return invalid(res, 404, "not_found", "Link testimoni tidak ditemukan.");
      }
      const invite = inviteResult.rows[0];
      if (invite.status === "used") {
        await client.query("ROLLBACK");
        return invalid(res, 409, "used", "Link ini sudah pernah dipakai.");
      }
      if (invite.status === "expired") {
        await client.query("ROLLBACK");
        return invalid(res, 410, "expired", "Link testimoni sudah kedaluwarsa.");
      }

      const { name, message, rating } = validated.value;
      const inserted = await client.query(
        `INSERT INTO public.locusz_testimonials
          (customer_name, message, rating, status, photo_data, photo_mime)
         VALUES ($1, $2, $3, 'pending', $4, $5)
         RETURNING id::text AS id`,
        [name, message, rating, photo.data ?? null, photo.mime ?? null]
      );
      await client.query(
        "UPDATE public.locusz_testimonial_invites SET used_at = NOW(), testimonial_id = $1 WHERE id = $2",
        [inserted.rows[0].id, invite.id]
      );
      await client.query("COMMIT");
      return res.status(201).json({ valid: true, success: true, testimonialId: inserted.rows[0].id });
    } catch (error) {
      await client.query("ROLLBACK").catch(() => {});
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error("Testimonial invite API error:", error);
    return res.status(500).json({ valid: true, message: "Testimoni belum dapat dikirim. Coba lagi." });
  }
}
