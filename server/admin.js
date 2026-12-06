import { timingSafeEqual } from "node:crypto";
import { fromNodeHeaders } from "better-auth/node";
import { auth, pool } from "../src/lib/auth.js";
import { getAdminAccess, getPayload, methodNotAllowed } from "./http.js";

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
    const { session, isAdmin } = await getAdminAccess(req);
    if (!session?.user) return res.status(401).json({ authenticated: false });
    if (!isAdmin) {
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
    const { session, isAdmin } = await getAdminAccess(req);
    if (!session?.user || !isAdmin) {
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
  // Email datang dari request body; akun admin sepenuhnya ditentukan database.
  const { name, password, email: requestedEmail } = req.body || {};
  const email = typeof requestedEmail === "string" ? requestedEmail.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Email admin wajib diisi dengan format yang valid." });
  }
  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: "Password minimal 8 karakter dan maksimal 128 karakter." });
  }
  const accountName = typeof name === "string" && name.trim() ? name.trim().slice(0, 100) : "Locuzs Admin";
  const promote = (userId) =>
    pool.query('update "user" set role = $1, "updatedAt" = now() where id = $2', ["admin", userId]);
  try {
    const existing = await credentialPassword(email, password);
    if (existing.updated) {
      const found = await pool.query('select id from "user" where lower(email) = $1', [email]);
      if (found.rows[0]) await promote(found.rows[0].id);
      return res.status(200).json({
        success: true,
        email,
        role: "admin",
        message: `Password untuk ${email} sudah diperbarui dan akun ditandai sebagai admin.`,
      });
    }
    const created = await auth.api.signUpEmail({ body: { name: accountName, email, password } });
    if (created?.user?.id) await promote(created.user.id);
    return res.status(201).json({
      success: true,
      email,
      role: "admin",
      message: `Akun admin dibuat untuk ${email} dengan email dari request body.`,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Akun admin tidak dapat dibuat.";
    return res.status(409).json({ message });
  }
}
