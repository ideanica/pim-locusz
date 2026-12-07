import { writeFileSync } from 'node:fs';
import { Pool } from 'pg';
import { pricelistProducts } from '../server/pricelist.js';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const run = async () => {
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

  const existing = await pool.query(
    'SELECT id, name, category, price, image, sold_count, stock_status, variants FROM public.locusz_products ORDER BY id ASC'
  );
  if (existing.rows.length) {
    const backupPath = `/tmp/locusz-products-backup-${Date.now()}.json`;
    writeFileSync(backupPath, JSON.stringify(existing.rows, null, 2));
    console.log(`Backup ${existing.rows.length} produk lama: ${backupPath}`);
  }

  await pool.query('DELETE FROM public.locusz_products');
  console.log('Tabel katalog dikosongkan.');

  let order = 0;
  for (const product of pricelistProducts) {
    await pool.query(
      `INSERT INTO public.locusz_products (name, category, price, image, sold_count, stock_status, variants)
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb)`,
      [product.name, product.category, product.price, product.image, product.soldCount, product.stockStatus, JSON.stringify(product.variants)]
    );
    order += 1;
  }
  const count = await pool.query('SELECT COUNT(*)::int AS count FROM public.locusz_products');
  console.log(`Selesai: ${order} produk baru, total di tabel ${count.rows[0].count}.`);
};

run()
  .catch((error) => {
    console.error('Gagal mengisi ulang katalog:', error.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
