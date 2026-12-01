import { timingSafeEqual } from "node:crypto";
import { auth } from "../../src/lib/auth.js";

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