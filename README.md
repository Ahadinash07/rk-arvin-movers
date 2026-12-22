# RK ARVIN MOVERS – bilingual landing page + CMS + lead CRM

One-page ads landing page (English `/`, Bahasa Malaysia `/ms`) plus Privacy Policy and Thank-you pages in both languages,
an admin panel at `/admin` (CMS + lead CRM), and JSON-file storage. Next.js 16 (App Router), TypeScript, Tailwind 4, Zod.

## Quick start
```bash
npm install
cp .env.example .env.local        # set NEXT_PUBLIC_SITE_URL, ADMIN_EMAIL, ADMIN_PASSWORD
npm run seed                      # creates the first admin (prints a generated password if ADMIN_PASSWORD is empty)
npm run dev                       # http://localhost:3000   admin: /admin
```
Production: `npm run build && npm start` (or Docker, see `docs/DEPLOY.md`).

## Structure
```
src/app/(en)/ …            English home, /privacy-policy, /thank-you
src/app/ms/ …              BM home, /ms/dasar-privasi, /ms/terima-kasih
src/app/admin/             login, admin app, draft preview
src/app/api/               lead (public), auth, admin/* (content, media, leads, users, stats, account)
src/app/media/[file]       serves uploaded WebP images from UPLOAD_DIR (outside /public)
src/lib/storage/json.ts    atomic writes, file lock, daily backup, Repository interface
src/lib/db.ts              the single data-access point (swap JsonRepository for a DB here)
src/lib/content.ts         default EN/BM copy (seed for the CMS)
scripts/                   seed, backup, restore, check-images
tests/                     Vitest unit tests, Playwright e2e (tests/e2e)
```
Data lives in `DATA_DIR` (default `./data`), uploads in `UPLOAD_DIR` (default `./uploads`); both are outside `public/` and git-ignored.

## Admin (roles)
| Role | Can |
|---|---|
| admin | everything: settings & tracking IDs, content, media, leads (incl. delete/erase), users |
| editor | content, testimonials, headlines, media, publish/restore (not settings, not leads) |
| sales | dashboard, leads, notes/status/owner/follow-up, CSV export (not content, not delete) |

- **Content → sections**: drag (or ↑/↓) to reorder, checkbox to hide, click to edit text in EN/BM. Add/remove list items applies to both languages.
- **Draft/publish**: edits save to a draft; *Publish* makes them live immediately (no redeploy). *Version history* lists published snapshots; *Restore to draft* then publish. Live preview iframe shows the saved draft.
- **Approved headlines**: add keys under *Approved headlines*; ad URL `…/?h=key` swaps the H1 (only listed keys work; those URLs are `noindex`).
- **Quote form fields** (admin): choose which fields show and which are required (name + phone are always required). Applied to the page and enforced on the server.
- **2FA**: *My account → Set up 2FA* shows a QR code (and the manual key) for any authenticator app.
- **Testimonials**: none are included. The section stays hidden until you add real ones.
- **Media**: uploads are re-encoded to WebP under 150KB (SVG and non-images are rejected). Assign them to hero (desktop/mobile) and vehicle cards under *Content*.
- **Settings & tracking** (admin only): phone/WhatsApp, GTM, GA4, Google Ads ID + conversion label, Meta Pixel, Search Console, Turnstile site key, alert email/webhook.

## Tracking
Params captured: all `utm_*`, `gclid gbraid wbraid fbclid fbc fbp msclkid ttclid li_fat_id twclid campaignid adgroupid adid keyword matchtype network device placement`, plus up to 20 other params (length-limited), landing URL, referrer, timestamp. First and last touch persist 90 days **only after consent**; both are stored on every lead.
Events pushed to `dataLayer` (and gtag when GTM is not used): `form_start`, `generate_lead` (once, only after the server saved the lead), `phone_click`, `whatsapp_click` (with `label`, e.g. `vehicle:3 Ton`, `service:…`), `scroll_depth` (25/50/75/90). Consent Mode v2 defaults to denied until the visitor accepts.
Meta: the browser Pixel `Lead` event and the server-side Conversions API call share the same `event_id` for deduplication (set `META_CAPI_TOKEN`).

## Scripts
`npm run lint` (tsc) · `npm test` (Vitest) · `npm run test:e2e` (Playwright; builds and starts its own server on :3210 with a throw-away data dir) · `npm run check-images` (also runs before every build; fails on any non-WebP or ≥150KB image in `public/` or `uploads/`) · `npm run backup` · `npm run restore -- <folder>`.
