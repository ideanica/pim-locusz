import { timingSafeEqual } from "node:crypto";
import { auth } from "../../src/lib/auth.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ message: "Method not allowed" });
  const setupSecret = process.env.ADMIN_SETUP_SECRET;
  const suppliedSecret = req.headers["x-admin-setup-secret"];
  if (!setupSecret || typeof suppliedSecret !== "string") return res.status(404).json({ message: "Not found" });
  const expected = Buffer.from(setupSecret);
  const supplied = Buffer.from(suppliedSecret);
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
    return res.status(404).json({ message: "Not found" });
  }
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const { name, password } = req.body || {};
  if (!email || typeof password !== "string" || password.length < 12 || password.length > 128) {
    return res.status(400).json({ message: "Konfigurasi admin tidak valid. Password minimal 12 karakter." });
  }
  try {
    await auth.api.signUpEmail({ body: { name: typeof name === "string" && name.trim() ? name.trim().slice(0, 100) : "Locusz Admin", email, password } });
    return res.status(201).json({ success: true, message: "Akun admin berhasil dibuat. Silakan login melalui halaman admin." });
  } catch (error) {
    return res.status(409).json({ message: "Akun admin tidak dapat dibuat. Pastikan akun belum pernah dibuat dan periksa konfigurasi." });
  }
}
