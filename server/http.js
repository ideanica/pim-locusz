import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../src/lib/auth.js";

export function getPayload(req) {
  return req.body && typeof req.body === "object" ? req.body : {};
}

export function validId(value) {
  return /^(?:[1-9][0-9]*)$/.test(String(value ?? ""));
}

export async function isAdmin(req) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(adminEmail && session?.user?.email?.trim().toLowerCase() === adminEmail);
}

export function methodNotAllowed(res, allow) {
  res.setHeader("Allow", allow);
  return res.status(405).json({ message: "Method not allowed" });
}
