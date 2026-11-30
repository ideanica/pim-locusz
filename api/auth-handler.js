import { toNodeHandler } from "better-auth/node";
import { auth } from "../src/lib/auth.js";
const nodeHandler = toNodeHandler(auth);
export default async function handler(req, res) {
  return nodeHandler(req, res);
}
