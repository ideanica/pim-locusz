import { pool } from "../src/lib/auth.js";
import { ensureTestimonialsTable } from "./testimonials.js";

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;

function invalid(res, status, reason, message) {
  return res.status(status).json({ valid: false, reason, message });
}

function validateContent(body) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const rating = Number(body.rating);
  if (!name || name.length > 80) return { error: "Nama wajib diisi dan maksimal 80 karakter." };
  if (!message || message.length > 300) return { error: "Isi testimoni wajib diisi dan maksimal 300 karakter." };
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "Rating harus berupa angka 1 sampai 5." };
  return { value: { name, message, rating } };
}

function validatePhoto(body) {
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

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!["GET", "POST"].includes(req.method)) {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ valid: false, message: "Method not allowed" });
  }
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const token = String(req.query?.token ?? body.token ?? "").trim();
  if (!TOKEN_PATTERN.test(token)) return invalid(res, 400, "invalid", "Link testimoni tidak valid.");

  try {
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

    const payload = req.body && typeof req.body === "object" ? req.body : {};
    const validated = validateContent(payload);
    if (validated.error) return res.status(400).json({ valid: true, message: validated.error });
    const photo = validatePhoto(payload);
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
