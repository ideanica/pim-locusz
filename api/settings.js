import { fromNodeHeaders } from "better-auth/node";
import { auth, pool } from "../src/lib/auth.js";

let schemaPromise;

const defaults = {
  admin_whatsapp: '6281234567890',
  whatsapp_handle: '+62 812-3456-7890',
  x_url: 'https://x.com/locusz',
  order_whatsapp: '6281234567890',
  qris_image: '',
  order_greeting: 'Halo Locuzs! Saya ingin konfirmasi pesanan:',
  home_greeting: 'Halo, selamat berbelanja! 👋',
};

async function ensureSettingsTable() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS public.locusz_settings (
          key VARCHAR(80) PRIMARY KEY,
          value TEXT NOT NULL DEFAULT '',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
      for (const [key, value] of Object.entries(defaults)) {
        await pool.query(
          `INSERT INTO public.locusz_settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO NOTHING`,
          [key, value]
        );
      }
    })().catch((error) => { schemaPromise = null; throw error; });
  }
  await schemaPromise;
}

async function isAdmin(req) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(adminEmail && session?.user?.email?.trim().toLowerCase() === adminEmail);
}

async function readSettings() {
  const result = await pool.query('SELECT key, value FROM public.locusz_settings');
  const map = { ...defaults };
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

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET','PATCH'].includes(req.method)) {
    res.setHeader('Allow', 'GET, PATCH');
    return res.status(405).json({ message: 'Method not allowed' });
  }
  try {
    await ensureSettingsTable();
    if (req.method === 'GET') {
      return res.status(200).json({ settings: await readSettings() });
    }
    const admin = await isAdmin(req);
    if (!admin) return res.status(403).json({ message: 'Akses admin diperlukan.' });
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const updates = [];
    if (typeof body.adminWhatsApp === 'string') updates.push(['admin_whatsapp', body.adminWhatsApp.trim()]);
    if (typeof body.whatsappHandle === 'string') updates.push(['whatsapp_handle', body.whatsappHandle.trim()]);
    if (typeof body.xUrl === 'string') updates.push(['x_url', body.xUrl.trim()]);
    if (typeof body.orderWhatsApp === 'string') updates.push(['order_whatsapp', body.orderWhatsApp.trim()]);
    if (typeof body.qrisImage === 'string') updates.push(['qris_image', body.qrisImage.trim()]);
    if (typeof body.orderGreeting === 'string') updates.push(['order_greeting', body.orderGreeting.trim()]);
    if (typeof body.homeGreeting === 'string') updates.push(['home_greeting', body.homeGreeting.trim()]);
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