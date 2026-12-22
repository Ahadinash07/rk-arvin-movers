# Still needs your input

1. **Real photos** of the four vehicles and a hero image (see IMAGE-PROMPTS.md). Until then illustrations are shown.
2. **Real testimonials / numbers / offers** – none were provided, so none are shown.
3. **Domain** → `NEXT_PUBLIC_SITE_URL` (build time). Sitemap/canonical currently default to localhost.
4. **IDs**: GTM, GA4, Google Ads ID + conversion label, Meta Pixel, Search Console token (admin → Settings & tracking).
5. **Secrets (env)**: `TURNSTILE_SECRET` + site key, `META_CAPI_TOKEN`, `SMTP_URL`/`MAIL_FROM` and an alert email, optional webhook URL.
   Without `TURNSTILE_SECRET` the captcha check is skipped (honeypot + rate limit still apply).
6. **Legal**: the Privacy Policy is a good-faith draft based on your brief and Malaysia's PDPA 2010 – have it reviewed. A Terms page was not requested and is not included.
7. **Business confirmation**: the area list and FAQ answers use only facts from your brief (no prices, insurance, licences, years). Confirm they are all correct.
8. **Hosting** with a persistent disk (see DEPLOY.md) and off-site backups.
9. First admin: run `npm run seed` and enable 2FA.

## Known limitations
- Rate limits are in memory (single instance). CSP allows inline scripts because Next.js and GTM require them.
- Form fields are configurable (show/hide, required/optional) in Admin → Content → Quote form fields; name and phone are always required. Field labels are edited under Quote form.
- Webhook URLs are checked against private addresses at save and send time; DNS-rebinding between check and request is not fully excluded.
- Lighthouse performance varies between runs on a laptop (85–93 mobile in my runs); verify on your production host.
