import { fromNodeHeaders } from "better-auth/node";
import { auth, pool } from "../src/lib/auth.js";

let schemaPromise;

async function ensureSuppliersTable() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS public.locusz_suppliers (
          id BIGSERIAL PRIMARY KEY,
          name VARCHAR(120) NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          product_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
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

function normalizeProductIds(value) {
  if (!Array.isArray(value)) return [];
  const ids = value
    .map((item) => Number(item))
    .filter((id) => Number.isSafeInteger(id) && id > 0)
    .map((id) => String(id));
  return [...new Set(ids)].map(Number);
}

function mapSupplier(row) {
  return {
    id: Number(row.id),
    name: row.name,
    description: row.description || '',
    productIds: Array.isArray(row.product_ids) ? row.product_ids.map(Number) : [],
  };
}

async function readSuppliers() {
  const result = await pool.query(
    `SELECT id, name, description, product_ids FROM public.locusz_suppliers ORDER BY id ASC`
  );
  return result.rows.map(mapSupplier);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET','POST','PATCH','DELETE'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST, PATCH, DELETE');
    return res.status(405).json({ message: 'Method not allowed' });
  }
  try {
    await ensureSuppliersTable();
    const admin = await isAdmin(req);
    if (!admin) return res.status(403).json({ message: 'Akses admin diperlukan.' });

    if (req.method === 'GET') {
      return res.status(200).json({ suppliers: await readSuppliers() });
    }

    const body = getPayload(req);

    if (req.method === 'POST') {
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      if (!name || name.length > 120) return res.status(400).json({ message: 'Nama supplier wajib diisi.' });
      const description = typeof body.description === 'string' ? body.description.trim() : '';
      const productIds = normalizeProductIds(body.productIds);
      const result = await pool.query(
        `INSERT INTO public.locusz_suppliers (name, description, product_ids)
         VALUES ($1,$2,$3::jsonb)
         RETURNING id, name, description, product_ids`,
        [name, description, JSON.stringify(productIds)]
      );
      return res.status(201).json({ supplier: mapSupplier(result.rows[0]) });
    }

    if (!validId(body.id)) return res.status(400).json({ message: 'ID supplier tidak valid.' });

    if (req.method === 'PATCH') {
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      if (!name || name.length > 120) return res.status(400).json({ message: 'Nama supplier wajib diisi.' });
      const description = typeof body.description === 'string' ? body.description.trim() : '';
      const productIds = normalizeProductIds(body.productIds);
      const result = await pool.query(
        `UPDATE public.locusz_suppliers
         SET name=$1, description=$2, product_ids=$3::jsonb, updated_at=NOW()
         WHERE id=$4::bigint
         RETURNING id, name, description, product_ids`,
        [name, description, JSON.stringify(productIds), body.id]
      );
      if (!result.rowCount) return res.status(404).json({ message: 'Supplier tidak ditemukan.' });
      return res.status(200).json({ supplier: mapSupplier(result.rows[0]) });
    }

    const result = await pool.query('DELETE FROM public.locusz_suppliers WHERE id=$1::bigint RETURNING id', [body.id]);
    if (!result.rowCount) return res.status(404).json({ message: 'Supplier tidak ditemukan.' });
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Suppliers API error:', error);
    return res.status(500).json({ message: 'Layanan supplier sedang tidak tersedia.' });
  }
}
