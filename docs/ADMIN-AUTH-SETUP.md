# Locuzs Admin Authentication Setup

This project uses Better Auth with Neon PostgreSQL. Email/password login is enabled. Google OAuth and password-reset email are intentionally not configured.

## 1. Configure environment variables

Add these variables in Vercel Project Settings, under Environment Variables (Production, and Preview only if needed):

- `DATABASE_URL`: Neon PostgreSQL pooled connection string. Keep it server-side only.
- `BETTER_AUTH_SECRET`: at least 32 random bytes, for example generated with `openssl rand -base64 32`.
- `BETTER_AUTH_URL`: exact canonical deployed origin, including `https://` and no trailing slash.
- `ADMIN_EMAIL`: the one email address permitted to access the admin panel.
- `ADMIN_SETUP_SECRET`: a separate high-entropy temporary secret used only to provision the first admin.

Never add real values to GitHub, frontend variables (such as `VITE_*`), or chat messages.

## 2. Create Better Auth tables

From the project root, run:

```bash
npm install
npx auth@latest migrate
```

The migration creates Better Auth's user, session, account, and verification tables in the Neon database. Confirm the migration succeeds before continuing.

## 3. Create the first admin account

After deploying with all environment variables configured, send a POST request to the deployed app's `/api/admin/setup` endpoint. Example using curl:

```bash
curl -X POST "https://your-production-domain.example/api/admin/setup" \\
  -H "Content-Type: application/json" \\
  -H "x-admin-setup-secret: YOUR_ADMIN_SETUP_SECRET" \\
  --data '{"name":"Locuzs Admin","password":"USE-A-UNIQUE-PASSWORD-OF-AT-LEAST-12-CHARACTERS"}'
```

The email address is taken from `ADMIN_EMAIL`, not from the request body. The endpoint is inaccessible without the temporary secret. Public Better Auth sign-up requests are blocked separately.

Immediately after the account is created, remove `ADMIN_SETUP_SECRET` from Vercel Environment Variables and redeploy. Do not leave the provisioning secret active.

## 4. Verify

- Open the deployed site and choose the admin gear icon.
- Sign in with the configured `ADMIN_EMAIL` and the password used during provisioning.
- Confirm the admin page opens and reload the page to verify the session persists.
- Sign out and confirm the admin page is no longer accessible.
- Try a different email and confirm it cannot enter the admin area.

## Notes

- Password reset and email delivery are not part of this implementation.
- The admin allowlist currently contains exactly one email: `ADMIN_EMAIL`.
- Existing product and banner editing still uses browser local storage. This authentication change does not migrate catalog content to Neon or make catalog edits shared between visitors.
- Run the database migration before testing login. The application cannot authenticate until the Vercel environment variables and Neon schema are configured.
