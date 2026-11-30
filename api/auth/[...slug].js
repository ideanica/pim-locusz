import { auth } from "../../src/lib/auth.js";

export default async function handler(req, res) {
  return auth.handler(req, res);
}
