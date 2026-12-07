import { createHash, randomBytes } from "node:crypto";
import { pool } from "../src/lib/auth.js";
import { getPayload, methodNotAllowed } from "./http.js";

let schemaPromise;

async function ensurePaymentProofTable() {
  if (!schemaPromise) {
    schemaPromise = pool.query(`
      CREATE TABLE IF NOT EXISTS public.locusz_payment_proofs (
        id BIGSERIAL PRIMARY KEY,
        token_hash CHAR(64) NOT NULL UNIQUE,
        mime_type VARCHAR(40) NOT NULL,
        image_data BYTEA NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `).then(() => pool.query(
      "CREATE INDEX IF NOT EXISTS locusz_payment_proofs_expires_at_idx ON public.locusz_payment_proofs (expires_at)"
    )).catch((error) => {
      schemaPromise = null;
      throw error;
    });
  }
  await schemaPromise;
}

export async function paymentProof(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method === "POST") {
    try {
      await ensurePaymentProofTable();
      const body = getPayload(req);
      const match = typeof body.dataUrl === "string"
        ? body.dataUrl.match(/^data:(image\\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+=*)$/)
        : null;
      if (!match) return res.status(400).json({ message: "Format bukti pembayaran tidak valid." });

      const mimeType = match[1];
      const imageData = Buffer.from(match[2], "base64");
      if (!imageData.length || imageData.length > 720 * 1024) {
        return res.status(413).json({ message: "Ukuran bukti pembayaran maksimal 700 KB setelah kompresi." });
      }

      const token = randomBytes(32).toString("hex");
      const tokenHash = createHash("sha256").update(token).digest("hex");
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      await pool.query("DELETE FROM public.locusz_payment_proofs WHERE expires_at < NOW()");
      await pool.query(
        `INSERT INTO public.locusz_payment_proofs (token_hash, mime_type, image_data, expires_at)
         VALUES ($1, $2, $3, $4)`,
        [tokenHash, mimeType, imageData, expiresAt]
      );

      const host = req.headers["x-forwarded-host"] || req.headers.host;
      const protocol = req.headers["x-forwarded-proto"] || "https";
      const origin = `${protocol}://${host}`;
      return res.status(201).json({
        url: `${origin}/api/payment-proof?token=${token}`,
        expiresAt: expiresAt.toISOString(),
      });
    } catch (error) {
      console.error("Payment proof upload error:", error);
      return res.status(500).json({ message: "Penyimpanan bukti pembayaran sedang tidak tersedia." });
    }
  }

  if (req.method === "GET") {
    try {
      await ensurePaymentProofTable();
      const url = new URL(req.url, "https://locuzs.invalid");
      const token = url.searchParams.get("token") || "";
      if (!/^[a-f0-9]{64}$/.test(token)) return res.status(404).end("Bukti pembayaran tidak ditemukan atau sudah kedaluwarsa.");

      const tokenHash = createHash("sha256").update(token).digest("hex");
      const { rows } = await pool.query(
        `SELECT mime_type, image_data
         FROM public.locusz_payment_proofs
         WHERE token_hash = $1 AND expires_at > NOW()
         LIMIT 1`,
        [tokenHash]
      );
      if (!rows.length) return res.status(404).end("Bukti pembayaran tidak ditemukan atau sudah kedaluwarsa.");

      res.setHeader("Content-Type", rows[0].mime_type);
      res.setHeader("Content-Length", String(rows[0].image_data.length));
      res.setHeader("Content-Disposition", "inline; filename=payment-proof");
      res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
      return res.status(200).end(rows[0].image_data);
    } catch (error) {
      console.error("Payment proof read error:", error);
      return res.status(500).end("Bukti pembayaran tidak dapat ditampilkan.");
    }
  }

  return methodNotAllowed(res, "GET, POST");
}
