import { fromNodeHeaders } from "better-auth/node";
import { auth, pool } from "../src/lib/auth.js";

let schemaPromise;

async function ensureTestimonialsTable() {
  if (!schemaPromise) {
    schemaPromise = pool.query(`
      CREATE TABLE IF NOT EXISTS public.locusz_testimonials (
        id BIGSERIAL PRIMARY KEY,
        customer_name VARCHAR(80) NOT NULL,
        message VARCHAR(300) NOT NULL,
        rating SMALLINT NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `).catch((error) => {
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
    createdAt: row.created_at,
  };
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
      const result = await pool.query(`
        SELECT id::text AS id, customer_name AS name, message, rating, created_at
        FROM public.locusz_testimonials
        ORDER BY created_at DESC, id DESC
      `);
      return res.status(200).json({ testimonials: result.rows.map(mapTestimonial) });
    }

    if (!(await isAdmin(req))) {
      return res.status(403).json({ message: "Akses admin diperlukan untuk mengelola testimoni." });
    }

    const body = getPayload(req);
    if (req.method === "POST") {
      const validated = validateContent(body);
      if (validated.error) return res.status(400).json({ message: validated.error });
      const { name, message, rating } = validated.value;
      const result = await pool.query(`
        INSERT INTO public.locusz_testimonials (customer_name, message, rating)
        VALUES ($1, $2, $3)
        RETURNING id::text AS id, customer_name AS name, message, rating, created_at
      `, [name, message, rating]);
      return res.status(201).json({ testimonial: mapTestimonial(result.rows[0]) });
    }

    if (!validId(body.id)) {
      return res.status(400).json({ message: "ID testimoni tidak valid." });
    }

    if (req.method === "PATCH") {
      const validated = validateContent(body);
      if (validated.error) return res.status(400).json({ message: validated.error });
      const { name, message, rating } = validated.value;
      const result = await pool.query(`
        UPDATE public.locusz_testimonials
        SET customer_name = $1, message = $2, rating = $3
        WHERE id = $4::bigint
        RETURNING id::text AS id, customer_name AS name, message, rating, created_at
      `, [name, message, rating, body.id]);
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
