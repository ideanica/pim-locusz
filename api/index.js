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
import { paymentProof } from "../server/payment-proof.js";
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
  "payment-proof": paymentProof,
  testimonials,
  "testimonials/photo": testimonialPhoto,
  "testimonial-invite": testimonialInvite,
  "testimonial-invites": testimonialInvites,
  "admin/session": adminSession,
  "admin/account": adminAccount,
  "admin/setup": adminSetup,
};

function splitUrl(rawUrl) {
  const url = String(rawUrl || "/");
  const index = url.indexOf("?");
  return index === -1 ? [url, ""] : [url.slice(0, index), url.slice(index + 1)];
}

function getRoute(pathname) {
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
  const [pathname, search] = splitUrl(req.url);
  const params = new URLSearchParams(search);

  /*
   * Vercel hanya mencocokkan satu segmen path untuk function di folder `api`
   * (tanpa framework), sehingga `/api/auth/sign-in/email` tidak pernah sampai
   * ke sini. vercel.json menulis ulang semua `/api/*` ke function ini dan
   * menitipkan path aslinya di `?__path=...`.
   */
  const forwarded = params.get("__path");
  params.delete("__path");

  const route = getRoute(forwarded !== null ? `/api/${forwarded}` : pathname);
  const query = params.toString();

  // Kembalikan URL asli supaya better-auth dan endpoint lain membaca path yang benar.
  req.url = `/api/${route}${query ? `?${query}` : ""}`;
  try {
    req.query = { ...(req.query || {}), ...Object.fromEntries(params) };
  } catch {
    // Sebagian runtime membuat req.query read-only; abaikan saja.
  }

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
