import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../../src/lib/auth.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).json({ message: "Method not allowed" });
  try {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    if (!session?.user) return res.status(401).json({ authenticated: false });
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    if (!adminEmail || session.user.email?.trim().toLowerCase() !== adminEmail) {
      return res.status(403).json({ authenticated: false, message: "Akun ini bukan administrator." });
    }
    return res.status(200).json({ authenticated: true, user: { name: session.user.name, email: session.user.email } });
  } catch {
    return res.status(401).json({ authenticated: false });
  }
}
