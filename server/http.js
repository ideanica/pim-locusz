import { fromNodeHeaders } from "better-auth/node";
import { auth, pool } from "../src/lib/auth.js";

export function getPayload(req) {
  return req.body && typeof req.body === "object" ? req.body : {};
}

export function validId(value) {
  return /^(?:[1-9][0-9]*)$/.test(String(value ?? ""));
}

/*
 * Status admin dibaca dari kolom `role` di tabel user, bukan dari variabel
 * environment. Jadi akun admin sepenuhnya hidup di database.
 */
export async function getAdminAccess(req) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  const userId = session?.user?.id;
  if (!userId) return { session: null, isAdmin: false };
  try {
    const { rows } = await pool.query('select role from "user" where id = $1', [userId]);
    return { session, isAdmin: rows[0]?.role === "admin" };
  } catch (error) {
    console.error("Admin role lookup failed:", error);
    return { session, isAdmin: false };
  }
}

export async function isAdmin(req) {
  return (await getAdminAccess(req)).isAdmin;
}

export function methodNotAllowed(res, allow) {
  res.setHeader("Allow", allow);
  return res.status(405).json({ message: "Method not allowed" });
}
