import { toNodeHandler } from "better-auth/node";
import { auth } from "../src/lib/auth.js";
import {
  products,
  rekap,
  settings,
  slides,
  suppliers,
} from "../server/catalog.js";
import {
  adminAccount,
  adminSession,
  adminSetup,
} from "../server/admin.js";
import {
  testimonialInvite,
  testimonialInvites,
  testimonialPhoto,
  testimonials,
} from "../server/testimonials.js";

const authHandler = toNodeHandler(auth);

const routes = {
  products,
  suppliers,
  slides,
  rekap,
  settings,
  testimonials,
  "testimonials/photo": testimonialPhoto,
  "testimonial-invite": testimonialInvite,
  "testimonial-invites": testimonialInvites,
  "admin/session": adminSession,
  "admin/account": adminAccount,
  "admin/setup": adminSetup,
};

function getRoute(req) {
  const url = String(req.url || "/");
  const pathname = url.split("?")[0].split("#")[0];
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    // Biarkan path mentah jika ada karakter escape yang tidak valid.
  }
  return decoded
    .replace(/^\/api(?=\/|$)/i, "")
    .replace(/^\/+/, "")
    .replace(/\/+$/, "");
}

export default async function handler(req, res) {
  const route = getRoute(req);

  // better-auth menangani sendiri semua sub-path /api/auth/*.
  if (route === "auth" || route.startsWith("auth/")) {
    return authHandler(req, res);
  }

  const endpoint = Object.prototype.hasOwnProperty.call(routes, route) ? routes[route] : null;
  if (!endpoint) {
    res.setHeader("Cache-Control", "no-store");
    return res.status(404).json({ message: "Endpoint tidak ditemukan." });
  }

  return endpoint(req, res);
}
