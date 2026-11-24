import { fromNodeHeaders } from "better-auth/node";
import { auth, pool } from "../../src/lib/auth.js";

async function isAdmin(req) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(adminEmail && session?.user?.email?.trim().toLowerCase() === adminEmail);
}

export default async function handler(req, res) {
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
