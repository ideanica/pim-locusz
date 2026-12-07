import { pool } from "../src/lib/auth.js";
import { getPayload, isAdmin, methodNotAllowed, validId } from "./http.js";
import { pricelistProducts } from "./pricelist.js";

/* ------------------------------------------------------------------ */
/* Products                                                            */
/* ------------------------------------------------------------------ */

let productsSchemaPromise;


async function ensureProductsTable() {
  if (!productsSchemaPromise) {
    productsSchemaPromise = (async () => {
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
        for (const product of pricelistProducts) {
          await pool.query(
            `INSERT INTO public.locusz_products (name, category, price, image, sold_count, stock_status, variants)
             VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb)`,
            [product.name, product.category, product.price, product.image, product.soldCount, product.stockStatus, JSON.stringify(product.variants || [])]
          );
        }
      }
    })().catch((error) => { productsSchemaPromise = null; throw error; });
  }
  await productsSchemaPromise;
}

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

function readProductInput(body) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const price = Number(body.price);
  return {
    name,
    price,
    category: normalizeCategory(body.category),
    image: typeof body.image === 'string' ? body.image.trim() : '',
    soldCount: Math.max(0, Number(body.soldCount) || 0),
    stockStatus: normalizeStock(body.stockStatus),
    variants: validateVariants(body.variants),
    variantsFromPrice: [{ label: '1 bulan', price }],
  };
}

export async function products(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET','POST','PATCH','DELETE'].includes(req.method)) {
    return methodNotAllowed(res, 'GET, POST, PATCH, DELETE');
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
      const input = readProductInput(body);
      if (!input.name || input.name.length > 120) return res.status(400).json({ message: 'Nama produk wajib diisi.' });
      if (!Number.isFinite(input.price) || input.price < 0) return res.status(400).json({ message: 'Harga tidak valid.' });
      const finalVariants = input.variants.length ? input.variants : input.variantsFromPrice;
      const result = await pool.query(
        `INSERT INTO public.locusz_products (name, category, price, image, sold_count, stock_status, variants)
         VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb)
         RETURNING id, name, category, price, image, sold_count, stock_status, variants`,
        [input.name, input.category, input.price, input.image, input.soldCount, input.stockStatus, JSON.stringify(finalVariants)]
      );
      return res.status(201).json({ product: mapProduct(result.rows[0]) });
    }

    if (!validId(body.id)) return res.status(400).json({ message: 'ID produk tidak valid.' });
    if (req.method === 'PATCH') {
      const input = readProductInput(body);
      if (!input.name || input.name.length > 120) return res.status(400).json({ message: 'Nama produk wajib diisi.' });
      if (!Number.isFinite(input.price) || input.price < 0) return res.status(400).json({ message: 'Harga tidak valid.' });
      const finalVariants = input.variants.length ? input.variants : input.variantsFromPrice;
      const result = await pool.query(
        `UPDATE public.locusz_products
         SET name=$1, category=$2, price=$3, image=$4, sold_count=$5, stock_status=$6, variants=$7::jsonb, updated_at=NOW()
         WHERE id=$8::bigint
         RETURNING id, name, category, price, image, sold_count, stock_status, variants`,
        [input.name, input.category, input.price, input.image, input.soldCount, input.stockStatus, JSON.stringify(finalVariants), body.id]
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

/* ------------------------------------------------------------------ */
/* Suppliers                                                           */
/* ------------------------------------------------------------------ */

let suppliersSchemaPromise;

async function ensureSuppliersTable() {
  if (!suppliersSchemaPromise) {
    suppliersSchemaPromise = (async () => {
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
    })().catch((error) => { suppliersSchemaPromise = null; throw error; });
  }
  await suppliersSchemaPromise;
}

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

export async function suppliers(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET','POST','PATCH','DELETE'].includes(req.method)) {
    return methodNotAllowed(res, 'GET, POST, PATCH, DELETE');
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

/* ------------------------------------------------------------------ */
/* Slides                                                              */
/* ------------------------------------------------------------------ */

let slidesSchemaPromise;

const seedSlides = [
  { title: 'Banner Promo', caption: 'Promo spesial Locuzs', image: 'https://drive.google.com/thumbnail?id=1wYMG8hpDat4U8LFkpU9fb2_fJc4ONO4P&sz=w1600', tone: 'lavender' },
  { title: 'Banner Promo', caption: 'Promo spesial Locuzs', image: 'https://drive.google.com/thumbnail?id=111KCOgV3nUBF8lm0QQ4H8PtbfOez7IHf&sz=w1600', tone: 'pink' },
  { title: 'Banner Promo', caption: 'Promo spesial Locuzs', image: 'https://drive.google.com/file/d/1AnLyg9tZNADSYcrBgrqmTVQ8eeiRGTrD/view?usp=drive_link', tone: 'lavender' },
  { title: 'Banner Promo', caption: 'Promo spesial Locuzs', image: 'https://drive.google.com/file/d/1Lce1Dc5bcOdi3YmFgdjqQcIWcw8gssZt/view?usp=drive_link', tone: 'pink' },
  { title: 'Banner Promo', caption: 'Promo spesial Locuzs', image: 'https://drive.google.com/file/d/1h-vT5YcgQ_Y99hXjmPKO9lqwkDCimGjt/view?usp=drive_link', tone: 'cream' },
  { title: 'Banner Promo', caption: 'Promo spesial Locuzs', image: 'https://drive.google.com/file/d/1s22TDSyhbX3cgXIJbXGsaBcHz1bRfWE1/view?usp=drive_link', tone: 'lavender' },
];

async function ensureSlidesTable() {
  if (!slidesSchemaPromise) {
    slidesSchemaPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS public.locusz_slides (
          id BIGSERIAL PRIMARY KEY,
          title TEXT NOT NULL DEFAULT '',
          caption TEXT NOT NULL DEFAULT '',
          image TEXT NOT NULL DEFAULT '',
          tone VARCHAR(20) NOT NULL DEFAULT 'lavender',
          admin_title TEXT NOT NULL DEFAULT '',
          sort_order INTEGER NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM public.locusz_slides');
      if (rows[0].count === 0) {
        let order = 0;
        for (const slide of seedSlides) {
          await pool.query(
            `INSERT INTO public.locusz_slides (title, caption, image, tone, admin_title, sort_order)
             VALUES ($1,$2,$3,$4,$5,$6)`,
            [slide.title, slide.caption, slide.image, slide.tone, '', order++]
          );
        }
      }
    })().catch((error) => { slidesSchemaPromise = null; throw error; });
  }
  await slidesSchemaPromise;
}

function mapSlide(row) {
  return {
    id: Number(row.id),
    title: row.title || '',
    caption: row.caption || '',
    image: row.image || '',
    tone: row.tone || 'lavender',
    adminTitle: row.admin_title || '',
  };
}

async function readSlides() {
  const result = await pool.query(`SELECT id, title, caption, image, tone, admin_title FROM public.locusz_slides ORDER BY sort_order ASC, id ASC`);
  return result.rows.map(mapSlide);
}

export async function slides(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET','POST','PATCH','DELETE'].includes(req.method)) {
    return methodNotAllowed(res, 'GET, POST, PATCH, DELETE');
  }
  try {
    await ensureSlidesTable();
    if (req.method === 'GET') {
      return res.status(200).json({ slides: await readSlides() });
    }
    const admin = await isAdmin(req);
    if (!admin) return res.status(403).json({ message: 'Akses admin diperlukan.' });
    const body = getPayload(req);

    if (req.method === 'POST') {
      const title = typeof body.title === 'string' ? body.title : '';
      const caption = typeof body.caption === 'string' ? body.caption.trim() : '';
      const image = typeof body.image === 'string' ? body.image.trim() : '';
      const tone = ['lavender','pink','cream'].includes(body.tone) ? body.tone : 'lavender';
      const adminTitle = typeof body.adminTitle === 'string' ? body.adminTitle.trim() : '';
      const { rows } = await pool.query('SELECT COALESCE(MAX(sort_order),0)+1 AS next_order FROM public.locusz_slides');
      const result = await pool.query(
        `INSERT INTO public.locusz_slides (title, caption, image, tone, admin_title, sort_order)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, title, caption, image, tone, admin_title`,
        [title, caption, image, tone, adminTitle, rows[0].next_order]
      );
      return res.status(201).json({ slide: mapSlide(result.rows[0]) });
    }

    if (!validId(body.id)) return res.status(400).json({ message: 'ID banner tidak valid.' });
    if (req.method === 'PATCH') {
      const title = typeof body.title === 'string' ? body.title : undefined;
      const caption = typeof body.caption === 'string' ? body.caption.trim() : undefined;
      const image = typeof body.image === 'string' ? body.image.trim() : undefined;
      const tone = ['lavender','pink','cream'].includes(body.tone) ? body.tone : undefined;
      const adminTitle = typeof body.adminTitle === 'string' ? body.adminTitle.trim() : undefined;
      const result = await pool.query(
        `UPDATE public.locusz_slides
         SET title = COALESCE($1, title),
             caption = COALESCE($2, caption),
             image = COALESCE($3, image),
             tone = COALESCE($4, tone),
             admin_title = COALESCE($5, admin_title),
             updated_at = NOW()
         WHERE id = $6::bigint
         RETURNING id, title, caption, image, tone, admin_title`,
        [title, caption, image, tone, adminTitle, body.id]
      );
      if (!result.rowCount) return res.status(404).json({ message: 'Banner tidak ditemukan.' });
      return res.status(200).json({ slide: mapSlide(result.rows[0]) });
    }

    const result = await pool.query('DELETE FROM public.locusz_slides WHERE id=$1::bigint RETURNING id', [body.id]);
    if (!result.rowCount) return res.status(404).json({ message: 'Banner tidak ditemukan.' });
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Slides API error:', error);
    return res.status(500).json({ message: 'Layanan banner sedang tidak tersedia.' });
  }
}

/* ------------------------------------------------------------------ */
/* Rekap orders                                                        */
/* ------------------------------------------------------------------ */

let rekapSchemaPromise;

async function ensureRekapTable() {
  if (!rekapSchemaPromise) {
    rekapSchemaPromise = (async () => {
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
    })().catch((error) => { rekapSchemaPromise = null; throw error; });
  }
  await rekapSchemaPromise;
}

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

export async function rekap(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET','POST','PATCH','DELETE'].includes(req.method)) {
    return methodNotAllowed(res, 'GET, POST, PATCH, DELETE');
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

/* ------------------------------------------------------------------ */
/* Payment proofs                                                        */
/* ------------------------------------------------------------------ */

let paymentProofsSchemaPromise;

async function ensurePaymentProofsTable() {
  if (!paymentProofsSchemaPromise) {
    paymentProofsSchemaPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS public.locusz_payment_proofs (
          id BIGSERIAL PRIMARY KEY,
          payment_code VARCHAR(60) NOT NULL UNIQUE,
          buyer_name VARCHAR(120) NOT NULL DEFAULT '',
          items JSONB NOT NULL DEFAULT '[]'::jsonb,
          total NUMERIC(12,2) NOT NULL DEFAULT 0,
          proof_image TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      await pool.query(
        `CREATE INDEX IF NOT EXISTS locusz_payment_proofs_created_at_idx ON public.locusz_payment_proofs (created_at DESC)`
      );
    })().catch((error) => { paymentProofsSchemaPromise = null; throw error; });
  }
  await paymentProofsSchemaPromise;
}

function mapPaymentProof(row) {
  return {
    id: Number(row.id),
    paymentCode: row.payment_code,
    buyerName: row.buyer_name || '',
    items: Array.isArray(row.items) ? row.items : [],
    total: Number(row.total || 0),
    proofImage: row.proof_image || '',
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

async function readPaymentProofs() {
  const result = await pool.query(
    `SELECT id, payment_code, buyer_name, items, total, proof_image, created_at
     FROM public.locusz_payment_proofs
     ORDER BY created_at DESC, id DESC`
  );
  return result.rows.map(mapPaymentProof);
}

function generatePaymentCode() {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `PB-${stamp}-${random}`;
}

export async function paymentProofs(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET','POST','DELETE'].includes(req.method)) {
    return methodNotAllowed(res, 'GET, POST, DELETE');
  }
  try {
    await ensurePaymentProofsTable();

    if (req.method === 'GET') {
      const admin = await isAdmin(req);
      if (!admin) return res.status(403).json({ message: 'Akses admin diperlukan.' });
      return res.status(200).json({ proofs: await readPaymentProofs() });
    }

    const body = getPayload(req);

    if (req.method === 'POST') {
      const buyerName = typeof body.buyerName === 'string' ? body.buyerName.trim() : '';
      const items = Array.isArray(body.items) ? body.items : [];
      const total = Number(body.total);
      const proofImage = typeof body.proofImage === 'string' ? body.proofImage.trim() : '';
      if (!buyerName) return res.status(400).json({ message: 'Nama pelanggan wajib diisi.' });
      if (!items.length) return res.status(400).json({ message: 'Daftar item wajib diisi.' });
      if (!Number.isFinite(total) || total < 0) return res.status(400).json({ message: 'Total tidak valid.' });
      if (!proofImage) return res.status(400).json({ message: 'Bukti pembayaran wajib diupload.' });

      let paymentCode = generatePaymentCode();
      for (let attempt = 0; attempt < 5; attempt++) {
        try {
          const result = await pool.query(
            `INSERT INTO public.locusz_payment_proofs (payment_code, buyer_name, items, total, proof_image)
             VALUES ($1,$2,$3::jsonb,$4,$5)
             RETURNING id, payment_code, buyer_name, items, total, proof_image, created_at`,
            [paymentCode, buyerName, JSON.stringify(items), total, proofImage]
          );
          return res.status(201).json({ proof: mapPaymentProof(result.rows[0]) });
        } catch (error) {
          if (error?.code === '23505') {
            paymentCode = generatePaymentCode();
            continue;
          }
          throw error;
        }
      }
      return res.status(500).json({ message: 'Gagal membuat kode pembayaran.' });
    }

    const admin = await isAdmin(req);
    if (!admin) return res.status(403).json({ message: 'Akses admin diperlukan.' });
    if (!validId(body.id)) return res.status(400).json({ message: 'ID bukti tidak valid.' });
    const result = await pool.query('DELETE FROM public.locusz_payment_proofs WHERE id=$1::bigint RETURNING id', [body.id]);
    if (!result.rowCount) return res.status(404).json({ message: 'Bukti tidak ditemukan.' });
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Payment proofs API error:', error);
    return res.status(500).json({ message: 'Layanan bukti pembayaran sedang tidak tersedia.' });
  }
}



let settingsSchemaPromise;

const defaultSettings = {
  admin_whatsapp: '6281234567890',
  whatsapp_handle: '+62 812-3456-7890',
  x_url: 'https://x.com/locusz',
  order_whatsapp: '6281234567890',
  qris_image: '',
  order_greeting: 'Halo Locuzs! Saya ingin konfirmasi pesanan:',
  home_greeting: 'Halo, selamat berbelanja! 👋',
};

async function ensureSettingsTable() {
  if (!settingsSchemaPromise) {
    settingsSchemaPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS public.locusz_settings (
          key VARCHAR(80) PRIMARY KEY,
          value TEXT NOT NULL DEFAULT '',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      for (const [key, value] of Object.entries(defaultSettings)) {
        await pool.query(
          `INSERT INTO public.locusz_settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO NOTHING`,
          [key, value]
        );
      }
    })().catch((error) => { settingsSchemaPromise = null; throw error; });
  }
  await settingsSchemaPromise;
}

async function readSettings() {
  const result = await pool.query('SELECT key, value FROM public.locusz_settings');
  const map = { ...defaultSettings };
  for (const row of result.rows) map[row.key] = row.value;
  return {
    adminWhatsApp: map.admin_whatsapp,
    whatsappHandle: map.whatsapp_handle,
    xUrl: map.x_url,
    orderWhatsApp: map.order_whatsapp,
    qrisImage: map.qris_image,
    orderGreeting: map.order_greeting,
    homeGreeting: map.home_greeting,
  };
}

const settingsFields = [
  ['adminWhatsApp', 'admin_whatsapp'],
  ['whatsappHandle', 'whatsapp_handle'],
  ['xUrl', 'x_url'],
  ['orderWhatsApp', 'order_whatsapp'],
  ['qrisImage', 'qris_image'],
  ['orderGreeting', 'order_greeting'],
  ['homeGreeting', 'home_greeting'],
];

export async function settings(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET','PATCH'].includes(req.method)) {
    return methodNotAllowed(res, 'GET, PATCH');
  }
  try {
    await ensureSettingsTable();
    if (req.method === 'GET') {
      return res.status(200).json({ settings: await readSettings() });
    }
    const admin = await isAdmin(req);
    if (!admin) return res.status(403).json({ message: 'Akses admin diperlukan.' });
    const body = getPayload(req);
    const updates = [];
    for (const [field, key] of settingsFields) {
      if (typeof body[field] === 'string') updates.push([key, body[field].trim()]);
    }
    for (const [key, value] of updates) {
      await pool.query(
        `INSERT INTO public.locusz_settings (key, value, updated_at) VALUES ($1,$2,NOW())
         ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=NOW()`,
        [key, value]
      );
    }
    return res.status(200).json({ settings: await readSettings() });
  } catch (error) {
    console.error('Settings API error:', error);
    return res.status(500).json({ message: 'Layanan pengaturan sedang tidak tersedia.' });
  }
}
