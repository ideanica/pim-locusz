# Locuzs Admin Authentication Setup

This project uses Better Auth with Neon PostgreSQL. Email/password login is enabled. Google OAuth and password-reset email are intentionally not configured.

## 1. Configure environment variables

Add these variables in Vercel Project Settings, under Environment Variables (Production, and Preview only if needed):

- `DATABASE_URL`: Neon PostgreSQL pooled connection string. Keep it server-side only.
- `BETTER_AUTH_SECRET`: at least 32 random bytes, for example generated with `openssl rand -base64 32`.
- `BETTER_AUTH_URL`: exact canonical deployed origin, including `https://` and no trailing slash.
- `ADMIN_SETUP_SECRET` (optional, temporary): a separate high-entropy secret used only while provisioning an admin account through `/api/admin/setup`.

Admin identity is **not** configured through environment variables. Who is an admin is stored in the database, in `user.role` (`admin` or `user`), so the account keeps working even if environment variables change.

Never add real values to GitHub, frontend variables (such as `VITE_*`), or chat messages.

## 2. Create Better Auth tables

From the project root, run:

```bash
npm install
npx auth@latest migrate
```

The migration creates Better Auth's user, session, account, and verification tables in the Neon database. Confirm the migration succeeds before continuing.

Then add the admin role column (safe to re-run):

```sql
alter table "user" add column if not exists role text not null default 'user';
```

New accounts default to `role = 'user'` and cannot open the admin panel until they are promoted.

## 3. Create the first admin account

After deploying with all environment variables configured, send a POST request to the deployed app's `/api/admin/setup` endpoint. Example using curl:

```bash
curl -X POST "https://your-production-domain.example/api/admin/setup" \\
  -H "Content-Type: application/json" \\
  -H "x-admin-setup-secret: YOUR_ADMIN_SETUP_SECRET" \\
  --data '{"name":"Locuzs Admin","email":"admin@your-domain.example","password":"USE-A-UNIQUE-PASSWORD-OF-AT-LEAST-12-CHARACTERS"}'
```

The email, name and password all come from the request body, and the resulting account is stored with `user.role = 'admin'`. If the email already exists, its password is reset and the account is promoted to admin. Without `ADMIN_SETUP_SECRET` configured (or with a wrong secret) the endpoint always answers `404`.

Immediately after the account is created, remove `ADMIN_SETUP_SECRET` from Vercel Environment Variables and redeploy. Do not leave the provisioning secret active.

To promote an existing account without any endpoint at all:

```sql
update "user" set role = 'admin', "updatedAt" = now() where lower(email) = 'admin@your-domain.example';
```

## 4. Verify

- Open the deployed site and choose the admin gear icon.
- Sign in with the email address used during provisioning and its password.
- Confirm the admin page opens and reload the page to verify the session persists.
- Sign out and confirm the admin page is no longer accessible.
- Try a different email and confirm it cannot enter the admin area.

## Notes

- Password reset and email delivery are not part of this implementation.
- Admin access is decided by `user.role = 'admin'` in the database. `ADMIN_EMAIL` is no longer read by the application; if it still exists in Vercel it can be deleted.
- Existing product and banner editing still uses browser local storage. This authentication change does not migrate catalog content to Neon or make catalog edits shared between visitors.
- Run the database migration before testing login. The application cannot authenticate until the Vercel environment variables and Neon schema are configured.
