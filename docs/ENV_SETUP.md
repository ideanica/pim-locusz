# Environment Variables (Vercel)

## Wajib diisi (Production + Preview)
- DATABASE_URL
- BETTER_AUTH_SECRET
- BETTER_AUTH_URL

## Opsional (sementara)
- ADMIN_SETUP_SECRET — hanya untuk provisioning admin via POST /api/admin/setup.

Status admin TIDAK diatur lewat env. Disimpan di kolom `user.role` (`admin`/`user`).

## Contoh DATABASE_URL
- Neon: postgresql://USER:PASSWORD@ep-xxxx.region.aws.neon.tech/DB?sslmode=require
- Supabase: postgresql://postgres:PASSWORD@db.xxxx.supabase.co:5432/postgres

## Redeploy setelah menambah env var
1. Vercel Dashboard -> Project -> Settings -> Environment Variables.
2. Tambahkan variabel untuk Production dan Preview.
3. Deployments -> Redeploy (tanpa cache) atau push commit baru.
4. Verifikasi: GET /api/products mengembalikan JSON.

## Catatan
Better Auth menyimpan password di tabel `account`, bukan `user`. Admin dibuat lewat POST /api/admin/setup (body: `email`, `password`, `name`) atau langsung dengan `update "user" set role = 'admin'`.
