import { fromNodeHeaders } from "better-auth/node";
import { auth, pool } from "../src/lib/auth.js";

let schemaPromise;

const seedSlides = [
  { title: 'Discover|the Best Deals!', caption: 'Shop smarter, live better', image: '', tone: 'lavender' },
  { title: 'Little Things,|Big Happiness', caption: 'Find your everyday favorites', image: '', tone: 'pink' },
  { title: 'Make Every Day|a Little Brighter', caption: 'Lovely picks for lovely days', image: '', tone: 'cream' },
  { title: 'Banner Promo', caption: 'Promo spesial Locusz', image: 'https://drive.google.com/thumbnail?id=1wYMG8hpDat4U8LFkpU9fb2_fJc4ONO4P&sz=w1600', tone: 'lavender' },
  { title: 'Banner Promo', caption: 'Promo spesial Locusz', image: 'https://drive.google.com/thumbnail?id=111KCOgV3nUBF8lm0QQ4H8PtbfOez7IHf&sz=w1600', tone: 'pink' },
  { title: 'Banner Promo', caption: 'Promo spesial Locusz', image: 'https://drive.google.com/file/d/1AnLyg9tZNADSYcrBgrqmTVQ8eeiRGTrD/view?usp=drive_link', tone: 'lavender' },
  { title: 'Banner Promo', caption: 'Promo spesial Locusz', image: 'https://drive.google.com/file/d/1Lce1Dc5bcOdi3YmFgdjqQcIWcw8gssZt/view?usp=drive_link', tone: 'pink' },
  { title: 'Banner Promo', caption: 'Promo spesial Locusz', image: 'https://drive.google.com/file/d/1h-vT5YcgQ_Y99hXjmPKO9lqwkDCimGjt/view?usp=drive_link', tone: 'cream' },
  { title: 'Banner Promo', caption: 'Promo spesial Locusz', image: 'https://drive.google.com/file/d/1s22TDSyhbX3cgXIJbXGsaBcHz1bRfWE1/view?usp=drive_link', tone: 'lavender' },
];

async function ensureSlidesTable() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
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

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET','POST','PATCH','DELETE'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST, PATCH, DELETE');
    return res.status(405).json({ message: 'Method not allowed' });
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