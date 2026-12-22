# Backups and restore

- **Automatic**: the first write of each UTC day copies every `data/*.json` into `data/backups/YYYY-MM-DD/` (14 days kept).
- **Manual**: `npm run backup` → `data/backups/manual-<timestamp>/` (includes `uploads/`).
- **Restore** (stop the app first): `npm run restore -- 2026-12-22` (or a `manual-…` folder). The current state is saved to `data/backups/pre-restore-<ts>/` first.
- **Off-site**: the daily folders live on the same disk. Copy `DATA_DIR` and `UPLOAD_DIR` off the server (cron + rsync/rclone/S3) – a disk failure would otherwise take the backups too.
- Backups contain personal data (leads). Protect and expire them accordingly; erasure requests (*Users & privacy → erase*) do not rewrite old backups, which age out after 14 days.
- Moving to a database later: implement `Repository<T>` (`src/lib/storage/json.ts`) for each collection in `src/lib/db.ts`; UI and API code do not change.
