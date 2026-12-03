import { timingSafeEqual } from "node:crypto";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../src/lib/auth.js";
import { getPayload, methodNotAllowed } from "./http.js";

/* ------------------------------------------------------------------ */
/* GET /api/admin/session                                              */
/* ------------------------------------------------------------------ */

export async function adminSession(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ message: "Method not allowed" });
  }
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

/* ------------------------------------------------------------------ */
/* GET/PATCH /api/admin/account                                        */
/* ------------------------------------------------------------------ */

export async function adminAccount(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!["GET", "PATCH"].includes(req.method)) {
    return methodNotAllowed(res, "GET, PATCH");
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
    const body = getPayload(req);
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

/* ------------------------------------------------------------------ */
/* POST /api/admin/setup                                               */
/* ------------------------------------------------------------------ */

async function credentialPassword(email, password) {
  const ctx = await auth.$context;
  const hash = await ctx.password.hash(password);
  const verified = await ctx.password.verify({ hash, password });
  if (!verified) throw new Error("Hash password gagal diverifikasi.");
  const found = await ctx.internalAdapter.findUserByEmail(email);
  const user = found?.user;
  if (!user) return { updated: false, hash };
  const accounts = found.accounts || await ctx.internalAdapter.findAccounts(user.id);
  const credential = (accounts || []).find((account) => account.providerId === "credential");
  if (credential) {
    await ctx.internalAdapter.updateAccount(credential.id, { password: hash });
  } else {
    await ctx.internalAdapter.linkAccount({
      userId: user.id,
      providerId: "credential",
      accountId: user.id,
      password: hash,
    });
  }
  return { updated: true, hash };
}

export async function adminSetup(req, res) {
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
  const { name, password, email: requestedEmail } = req.body || {};
  const normalizedRequest = typeof requestedEmail === "string" ? requestedEmail.trim().toLowerCase() : "";
  if (!email || typeof password !== "string" || password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: "Konfigurasi admin tidak valid. Password minimal 8 karakter, dan ADMIN_EMAIL wajib diisi." });
  }
  if (normalizedRequest && normalizedRequest !== email) {
    return res.status(400).json({
      message: `Email yang dikirim (${normalizedRequest}) tidak dipakai. Akun admin hanya ${email}. Login harus memakai email itu.`,
    });
  }
  const accountName = typeof name === "string" && name.trim() ? name.trim().slice(0, 100) : "Locuzs Admin";
  try {
    const existing = await credentialPassword(email, password);
    if (existing.updated) {
      return res.status(200).json({
        success: true,
        email,
        message: `Password untuk ${email} sudah diperbarui. Login dengan email ini, persis seperti yang tertulis.`,
      });
    }
    await auth.api.signUpEmail({ body: { name: accountName, email, password } });
    return res.status(201).json({
      success: true,
      email,
      message: `Akun admin dibuat untuk ${email}. Login harus memakai email ini, bukan email lain.`,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Akun admin tidak dapat dibuat.";
    return res.status(409).json({ message });
  }
}
