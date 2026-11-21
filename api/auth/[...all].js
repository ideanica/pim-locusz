import { toNodeHandler } from "better-auth/node";
import { auth } from "../../src/lib/auth.js";

const handleAuth = toNodeHandler(auth);

export default async function handler(req, res) {
  // Public account creation is deliberately blocked. The first admin is provisioned
  // through /api/admin/setup using a one-time server-side secret instead.
  if (req.method === "POST" && req.url?.split("?")[0].endsWith("/sign-up/email")) {
    return res.status(403).json({ message: "Pendaftaran akun tidak tersedia." });
  }
  return handleAuth(req, res);
}
