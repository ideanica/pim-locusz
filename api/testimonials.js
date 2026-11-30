import { fromNodeHeaders } from "better-auth/node";
import { auth, pool } from "../src/lib/auth.js";

let schemaPromise;

export async function ensureTestimonialsTable() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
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
      schemaPromise = null;
      throw error;
    });
  }
  await schemaPromise;
}

function getPayload(req) {
  return req.body && typeof req.body === "object" ? req.body : {};
}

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

function validId(value) {
  return /^(?:[1-9][0-9]*)$/.test(String(value ?? ""));
}

async function isAdmin(req) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(adminEmail && session?.user?.email?.trim().toLowerCase() === adminEmail);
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

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!["GET", "POST", "PATCH", "DELETE"].includes(req.method)) {
    res.setHeader("Allow", "GET, POST, PATCH, DELETE");
    return res.status(405).json({ message: "Method not allowed" });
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
