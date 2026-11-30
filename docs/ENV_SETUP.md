# Environment Variables (Vercel)

## Wajib diisi (Production + Preview)
- DATABASE_URL
- BETTER_AUTH_SECRET
- BETTER_AUTH_URL
- ADMIN_EMAIL
- ADMIN_SETUP_SECRET

## Contoh DATABASE_URL
- Neon: postgresql://USER:PASSWORD@ep-xxxx.region.aws.neon.tech/DB?sslmode=require
- Supabase: postgresql://postgres:PASSWORD@db.xxxx.supabase.co:5432/postgres

## Redeploy setelah menambah env var
1. Vercel Dashboard -> Project -> Settings -> Environment Variables.
2. Tambahkan variabel untuk Production dan Preview.
3. Deployments -> Redeploy (tanpa cache) atau push commit baru.
4. Verifikasi: GET /api/products mengembalikan JSON.

## Catatan
Better Auth menyimpan password di tabel `account`, bukan `user`. Admin dibuat via POST /api/admin/setup dengan header x-admin-setup-secret.
