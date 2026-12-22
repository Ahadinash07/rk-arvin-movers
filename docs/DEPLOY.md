# Deployment

JSON files need a **persistent disk** and a **single running instance** (file locks are per-host). Use a VPS, Fly.io/Render with a volume, or Docker on any server. Serverless hosts (Vercel etc.) will lose data.

## Docker
```bash
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://www.yourdomain.com -t rk-arvin .
docker run -d --name rk-arvin -p 3000:3000 -v rk_data:/data --env-file .env.production rk-arvin
docker exec rk-arvin npm run seed      # first admin (set ADMIN_EMAIL / ADMIN_PASSWORD in the env file)
```
The container stores everything under the `/data` volume (`DATA_DIR=/data/data`, `UPLOAD_DIR=/data/uploads`).

## Checklist
1. Put it behind HTTPS (Caddy/Nginx/Cloudflare). Cookies are `Secure` when `NEXT_PUBLIC_SITE_URL` starts with `https`.
2. Forward the real client IP in `X-Forwarded-For` (rate limits use it); make sure clients cannot spoof it past your proxy.
3. Set `NEXT_PUBLIC_SITE_URL` **at build time** (canonical/hreflang/sitemap use it).
4. Env secrets: `TURNSTILE_SECRET`, `META_CAPI_TOKEN`, `SMTP_URL`, `MAIL_FROM`. Tracking IDs are entered in the admin panel.
5. Log in at `/admin`, enable 2FA under *My account*, create Editor/Sales users, then review all copy and publish.
6. Submit `https://yourdomain/sitemap.xml` in Google Search Console.
7. Restrict `/admin` further if you can (IP allow-list or VPN) – the app already rate-limits logins.
