import { fromNodeHeaders } from "better-auth/node";
import { auth, pool } from "../src/lib/auth.js";

let schemaPromise;

const initialProducts = [
  { name: 'Roblox Premium', category: 'game', price: 45000, image: 'https://drive.google.com/thumbnail?id=1CCGfutuBL1Me0g8iJ1AZWhcTXZyJazqX&sz=w1600', soldCount: 128, stockStatus: 'Tersedia', variants: [{label:'Robux 400',price:45000},{label:'Robux 800',price:89000},{label:'Robux 1.700',price:179000}] },
  { name: 'Mobile Legends Diamonds', category: 'game', price: 16000, image: 'https://drive.google.com/thumbnail?id=1m-Sjwh3yprDdYAZ_tl-EOqAuOyQnD1Qc&sz=w1600', soldCount: 246, stockStatus: 'Tersedia', variants: [{label:'86 Diamonds',price:16000},{label:'172 Diamonds',price:32000},{label:'257 Diamonds',price:47000},{label:'Weekly Diamond Pass',price:30000}] },
  { name: 'Free Fire Diamonds', category: 'game', price: 10000, image: 'https://drive.google.com/thumbnail?id=1pfJtQVGJ-qdcQyng9NtyF2Kslohi9DWb&sz=w1600', soldCount: 184, stockStatus: 'Tersedia', variants: [{label:'70 Diamonds',price:10000},{label:'140 Diamonds',price:20000},{label:'355 Diamonds',price:49000}] },
  { name: 'Valorant Points', category: 'game', price: 15000, image: 'https://drive.google.com/thumbnail?id=19DXwp5bai5nNWEvFQwVCcY3IVXoAtqf4&sz=w1600', soldCount: 76, stockStatus: 'Terbatas', variants: [{label:'125 VP',price:15000},{label:'420 VP',price:49000},{label:'700 VP',price:79000}] },
  { name: 'Spotify Premium', category: 'musik', price: 22000, image: 'https://drive.google.com/thumbnail?id=1CbT53nNHWMky_4PuPt7_bXOuGd7ljaue&sz=w1600', soldCount: 312, stockStatus: 'Tersedia', variants: [{label:'1 bulan',price:22000},{label:'3 bulan',price:60000},{label:'6 bulan',price:115000},{label:'12 bulan',price:220000}] },
  { name: 'YouTube Music Premium', category: 'musik', price: 25000, image: 'https://drive.google.com/thumbnail?id=1beeMH1IBH59we5ChjF3msXCnFBhd0PPk&sz=w1600', soldCount: 93, stockStatus: 'Tersedia', variants: [{label:'1 bulan',price:25000},{label:'3 bulan',price:69000},{label:'12 bulan',price:260000}] },
  { name: 'Apple Music', category: 'musik', price: 30000, image: 'https://drive.google.com/thumbnail?id=1NPmre9kpeaNMG_-cRqqe1bPPuqdFVclF&sz=w1600', soldCount: 58, stockStatus: 'Tersedia', variants: [{label:'1 bulan',price:30000},{label:'3 bulan',price:85000},{label:'12 bulan',price:330000}] },
  { name: 'ChatGPT Plus', category: 'edukasi', price: 75000, image: 'https://drive.google.com/thumbnail?id=1gLmfJOzoxn4dxtUZqWPf9pKcMoNiA71l&sz=w1600', soldCount: 142, stockStatus: 'Tersedia', variants: [{label:'1 bulan',price:75000},{label:'3 bulan',price:215000}] },
  { name: 'Claude Pro', category: 'edukasi', price: 85000, image: 'https://drive.google.com/thumbnail?id=1MO5Qhz31mVvHm2ksDUA39WIEnW9Jodbd&sz=w1600', soldCount: 41, stockStatus: 'Terbatas', variants: [{label:'1 bulan',price:85000},{label:'3 bulan',price:245000}] },
  { name: 'Google Gemini Advanced', category: 'edukasi', price: 79000, image: 'https://drive.google.com/thumbnail?id=1ILeYDIXeRVlq8-1IXMiQgl3ZMuK9vvLW&sz=w1600', soldCount: 67, stockStatus: 'Tersedia', variants: [{label:'1 bulan',price:79000},{label:'3 bulan',price:225000}] },
  { name: 'Netflix Premium', category: 'streaming', price: 35000, image: 'https://drive.google.com/thumbnail?id=10geXvRXcT-TIy_vwvs0joyynCRTk74AW&sz=w1600', soldCount: 205, stockStatus: 'Tersedia', variants: [{label:'1 bulan',price:35000},{label:'3 bulan',price:99000}] },
  { name: 'Disney+ Hotstar', category: 'streaming', price: 28000, image: 'https://drive.google.com/thumbnail?id=1VBOYOj3LI8NEm_vgXw8HnvgQK45FFosA&sz=w1600', soldCount: 88, stockStatus: 'Tersedia', variants: [{label:'1 bulan',price:28000},{label:'3 bulan',price:79000}] },
  { name: 'Canva Pro', category: 'desain', price: 20000, image: 'https://drive.google.com/thumbnail?id=1eZ-Sup_NTNNOm3LsO_rDbX-ASELCrnXz&sz=w1600', soldCount: 119, stockStatus: 'Tersedia', variants: [{label:'1 bulan',price:20000},{label:'3 bulan',price:55000},{label:'12 bulan',price:200000}] },
  { name: 'CapCut Pro', category: 'editing', price: 25000, image: 'https://drive.google.com/thumbnail?id=1htEgFgzv9Bp-IAN71_8lKnClyFH3Slh0&sz=w1600', soldCount: 97, stockStatus: 'Tersedia', variants: [{label:'1 bulan',price:25000},{label:'3 bulan',price:69000}] },
  { name: 'Picsart Gold', category: 'editing', price: 18000, image: '', soldCount: 54, stockStatus: 'Terbatas', variants: [{label:'1 bulan',price:18000},{label:'3 bulan',price:49000}] },
];

async function ensureProductsTable() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS public.locusz_products (
          id BIGSERIAL PRIMARY KEY,
          name VARCHAR(120) NOT NULL,
          category VARCHAR(40) NOT NULL DEFAULT 'lainnya',
          price NUMERIC(12,2) NOT NULL DEFAULT 0,
          image TEXT NOT NULL DEFAULT '',
          sold_count INTEGER NOT NULL DEFAULT 0,
          stock_status VARCHAR(20) NOT NULL DEFAULT 'Tersedia',
          variants JSONB NOT NULL DEFAULT '[]'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM public.locusz_products');
      if (rows[0].count === 0) {
        for (const product of initialProducts) {
          await pool.query(
            `INSERT INTO public.locusz_products (name, category, price, image, sold_count, stock_status, variants)
             VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb)`,
            [product.name, product.category, product.price, product.image, product.soldCount, product.stockStatus, JSON.stringify(product.variants || [])]
          );
        }
      }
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

function normalizeCategory(value) {
  const v = String(value || '').trim().toLowerCase();
  const allowed = ['game','streaming','edukasi','editing','desain','musik','pulsa','e-wallet','lainnya'];
  return allowed.includes(v) ? v : 'lainnya';
}
function normalizeStock(value) {
  if (value === 'Terbatas' || value === 'Stok Terbatas') return 'Terbatas';
  if (value === 'Habis') return 'Habis';
  return 'Tersedia';
}
function validateVariants(value) {
  if (!Array.isArray(value)) return [];
  const result = [];
  for (const item of value) {
    const label = typeof item?.label === 'string' ? item.label.trim() : '';
    const price = Number(item?.price);
    if (!label || !Number.isFinite(price) || price < 0) continue;
    result.push({ label, price });
  }
  return result;
}

function mapProduct(row) {
  return {
    id: Number(row.id),
    name: row.name,
    category: row.category,
    price: Number(row.price),
    image: row.image || '',
    soldCount: Number(row.sold_count || 0),
    stockStatus: row.stock_status || 'Tersedia',
    variants: Array.isArray(row.variants) ? row.variants : [],
  };
}

async function readProducts() {
  const result = await pool.query(`SELECT id, name, category, price, image, sold_count, stock_status, variants FROM public.locusz_products ORDER BY id ASC`);
  return result.rows.map(mapProduct);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET','POST','PATCH','DELETE'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST, PATCH, DELETE');
    return res.status(405).json({ message: 'Method not allowed' });
  }
  try {
    await ensureProductsTable();
    if (req.method === 'GET') {
      return res.status(200).json({ products: await readProducts() });
    }
    const admin = await isAdmin(req);
    if (!admin) return res.status(403).json({ message: 'Akses admin diperlukan.' });
    const body = getPayload(req);

    if (req.method === 'POST') {
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      if (!name || name.length > 120) return res.status(400).json({ message: 'Nama produk wajib diisi.' });
      const category = normalizeCategory(body.category);
      const price = Number(body.price);
      if (!Number.isFinite(price) || price < 0) return res.status(400).json({ message: 'Harga tidak valid.' });
      const image = typeof body.image === 'string' ? body.image.trim() : '';
      const soldCount = Math.max(0, Number(body.soldCount) || 0);
      const stockStatus = normalizeStock(body.stockStatus);
      const variants = validateVariants(body.variants);
      const finalVariants = variants.length ? variants : [{ label: '1 bulan', price }];
      const result = await pool.query(
        `INSERT INTO public.locusz_products (name, category, price, image, sold_count, stock_status, variants)
         VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb)
         RETURNING id, name, category, price, image, sold_count, stock_status, variants`,
        [name, category, price, image, soldCount, stockStatus, JSON.stringify(finalVariants)]
      );
      return res.status(201).json({ product: mapProduct(result.rows[0]) });
    }

    if (!validId(body.id)) return res.status(400).json({ message: 'ID produk tidak valid.' });
    if (req.method === 'PATCH') {
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      if (!name || name.length > 120) return res.status(400).json({ message: 'Nama produk wajib diisi.' });
      const category = normalizeCategory(body.category);
      const price = Number(body.price);
      if (!Number.isFinite(price) || price < 0) return res.status(400).json({ message: 'Harga tidak valid.' });
      const image = typeof body.image === 'string' ? body.image.trim() : '';
      const soldCount = Math.max(0, Number(body.soldCount) || 0);
      const stockStatus = normalizeStock(body.stockStatus);
      const variants = validateVariants(body.variants);
      const finalVariants = variants.length ? variants : [{ label: '1 bulan', price }];
      const result = await pool.query(
        `UPDATE public.locusz_products
         SET name=$1, category=$2, price=$3, image=$4, sold_count=$5, stock_status=$6, variants=$7::jsonb, updated_at=NOW()
         WHERE id=$8::bigint
         RETURNING id, name, category, price, image, sold_count, stock_status, variants`,
        [name, category, price, image, soldCount, stockStatus, JSON.stringify(finalVariants), body.id]
      );
      if (!result.rowCount) return res.status(404).json({ message: 'Produk tidak ditemukan.' });
      return res.status(200).json({ product: mapProduct(result.rows[0]) });
    }

    const result = await pool.query('DELETE FROM public.locusz_products WHERE id=$1::bigint RETURNING id', [body.id]);
    if (!result.rowCount) return res.status(404).json({ message: 'Produk tidak ditemukan.' });
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Products API error:', error);
    return res.status(500).json({ message: 'Layanan katalog sedang tidak tersedia.' });
  }
}