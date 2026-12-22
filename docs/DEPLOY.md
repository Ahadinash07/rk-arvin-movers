# Deployment

JSON files need a **persistent disk** and a **single running instance** (file locks are per-host). Use a VPS or a host with a persistent volume (e.g. Fly.io/Render). Serverless hosts (Vercel etc.) will lose data.

## Node.js (VPS / Server)
```bash
npm ci
NEXT_PUBLIC_SITE_URL=https://www.yourdomain.com npm run build
npm run seed      # first admin (set ADMIN_EMAIL / ADMIN_PASSWORD in env)
npm start
```
Data and uploads are stored in `DATA_DIR` (default `./data`) and `UPLOAD_DIR` (default `./uploads`).

## Checklist
1. Put it behind HTTPS (Caddy/Nginx/Cloudflare). Cookies are `Secure` when `NEXT_PUBLIC_SITE_URL` starts with `https`.
2. Forward the real client IP in `X-Forwarded-For` (rate limits use it); make sure clients cannot spoof it past your proxy.
3. Set `NEXT_PUBLIC_SITE_URL` **at build time** (canonical/hreflang/sitemap use it).
4. Env secrets: `TURNSTILE_SECRET`, `META_CAPI_TOKEN`, `SMTP_URL`, `MAIL_FROM`. Tracking IDs are entered in the admin panel.
5. Log in at `/admin`, enable 2FA under *My account*, create Editor/Sales users, then review all copy and publish.
6. Submit `https://yourdomain/sitemap.xml` in Google Search Console.
7. Restrict `/admin` further if you can (IP allow-list or VPN) – the app already rate-limits logins.
