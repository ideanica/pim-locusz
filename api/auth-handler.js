import { auth } from "../src/lib/auth.js";
export default async function handler(req, res) {
  if (req.query?.path) {
    req.url = "/api/auth/" + req.query.path;
  }
  return auth.handler(req, res);
}
