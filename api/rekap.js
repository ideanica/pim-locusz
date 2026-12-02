import { fromNodeHeaders } from "better-auth/node";
import { auth, pool } from "../src/lib/auth.js";

let schemaPromise;

async function ensureRekapTable() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS public.locusz_rekap_orders (
          id BIGSERIAL PRIMARY KEY,
          product_id BIGINT NOT NULL,
          supplier_id BIGINT NOT NULL,
          qty INTEGER NOT NULL DEFAULT 1,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await pool.query(
        `CREATE INDEX IF NOT EXISTS locusz_rekap_orders_created_at_idx ON public.locusz_rekap_orders (created_at DESC)`
      );
    })().catch((error) => { schemaPromise = null; throw error; });
  }
  await schemaPromise;
}

function getPayload(req) { return req.body && typeof req.body === 'object' ? req.body : {}; }

async function isAdmin(req) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(adminEmail && session?.user?.email?.trim().toLowerCase() === adminEmail);
}

function validId(value) { return /^(?:[1-9][0-9]*)$/.test(String(value ?? "")); }

function mapOrder(row) {
  return {
    id: Number(row.id),
    productId: Number(row.product_id),
    supplierId: Number(row.supplier_id),
    qty: Number(row.qty || 1),
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

async function readOrders() {
  const result = await pool.query(
    `SELECT id, product_id, supplier_id, qty, created_at
     FROM public.locusz_rekap_orders
     ORDER BY created_at DESC, id DESC`
  );
  return result.rows.map(mapOrder);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET','POST','PATCH','DELETE'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST, PATCH, DELETE');
    return res.status(405).json({ message: 'Method not allowed' });
  }
  try {
    await ensureRekapTable();
    const admin = await isAdmin(req);
    if (!admin) return res.status(403).json({ message: 'Akses admin diperlukan.' });

    if (req.method === 'GET') {
      return res.status(200).json({ orders: await readOrders() });
    }

    const body = getPayload(req);

    if (req.method === 'POST') {
      if (!validId(body.productId) || !validId(body.supplierId)) {
        return res.status(400).json({ message: 'Produk dan supplier wajib dipilih.' });
      }
      const qty = Math.max(1, Math.floor(Number(body.qty) || 1));
      if (!Number.isFinite(qty)) return res.status(400).json({ message: 'Jumlah tidak valid.' });
      const result = await pool.query(
        `INSERT INTO public.locusz_rekap_orders (product_id, supplier_id, qty)
         VALUES ($1::bigint,$2::bigint,$3)
         RETURNING id, product_id, supplier_id, qty, created_at`,
        [body.productId, body.supplierId, qty]
      );
      return res.status(201).json({ order: mapOrder(result.rows[0]) });
    }

    if (!validId(body.id)) return res.status(400).json({ message: 'ID rekap tidak valid.' });

    if (req.method === 'PATCH') {
      if (!validId(body.productId) || !validId(body.supplierId)) {
        return res.status(400).json({ message: 'Produk dan supplier wajib dipilih.' });
      }
      const qty = Math.max(1, Math.floor(Number(body.qty) || 1));
      if (!Number.isFinite(qty)) return res.status(400).json({ message: 'Jumlah tidak valid.' });
      const result = await pool.query(
        `UPDATE public.locusz_rekap_orders
         SET product_id=$1::bigint, supplier_id=$2::bigint, qty=$3, updated_at=NOW()
         WHERE id=$4::bigint
         RETURNING id, product_id, supplier_id, qty, created_at`,
        [body.productId, body.supplierId, qty, body.id]
      );
      if (!result.rowCount) return res.status(404).json({ message: 'Rekap tidak ditemukan.' });
      return res.status(200).json({ order: mapOrder(result.rows[0]) });
    }

    const result = await pool.query('DELETE FROM public.locusz_rekap_orders WHERE id=$1::bigint RETURNING id', [body.id]);
    if (!result.rowCount) return res.status(404).json({ message: 'Rekap tidak ditemukan.' });
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Rekap API error:', error);
    return res.status(500).json({ message: 'Layanan rekap sedang tidak tersedia.' });
  }
}
