import { auth } from "../src/lib/auth.js";
export default async function handler(req, res) {
  const path = req.query?.path ? "/api/auth/" + req.query.path : req.url;
  const host = req.headers?.host || "pim-locusz.vercel.app";
  const proto = req.headers?.["x-forwarded-proto"] || "https";
  req.url = `${proto}://${host}${path}`;
  return auth.handler(req, res);
}
