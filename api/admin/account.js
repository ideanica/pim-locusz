import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../../src/lib/auth.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!["GET", "PATCH"].includes(req.method)) {
    res.setHeader("Allow", "GET, PATCH");
    return res.status(405).json({ message: "Method not allowed" });
  }
  try {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    if (!session?.user || !adminEmail || session.user.email?.trim().toLowerCase() !== adminEmail) {
      return res.status(403).json({ message: "Akses admin diperlukan." });
    }
    if (req.method === "GET") {
      return res.status(200).json({ user: { name: session.user.name, email: session.user.email } });
    }
    const body = req.body && typeof req.body === "object" ? req.body : {};
    if (typeof body.name === "string" && body.name.trim()) {
      await auth.api.updateUser({ headers: fromNodeHeaders(req.headers), body: { name: body.name.trim().slice(0, 100) } });
    }
    if (typeof body.email === "string" && body.email.trim()) {
      await auth.api.updateUser({ headers: fromNodeHeaders(req.headers), body: { email: body.email.trim().toLowerCase() } });
    }
    if (typeof body.newPassword === "string" && body.newPassword.length >= 8) {
      if (typeof body.currentPassword !== "string") {
        return res.status(400).json({ message: "Password saat ini diperlukan." });
      }
      await auth.api.changePassword({
        headers: fromNodeHeaders(req.headers),
        body: { currentPassword: body.currentPassword, newPassword: body.newPassword, revokeOtherSessions: true },
      });
    }
    const updated = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    return res.status(200).json({ user: { name: updated?.user?.name, email: updated?.user?.email } });
  } catch (error) {
    console.error("Account API error:", error);
    return res.status(500).json({ message: error?.message || "Gagal memperbarui akun." });
  }
}
