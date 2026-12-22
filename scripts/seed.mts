import crypto from "crypto";
import { users } from "../src/lib/db.ts";
import { hashPassword, passwordOk } from "../src/lib/auth.ts";
import { getStore } from "../src/lib/site-doc.ts";
// Creates the first admin. Uses ADMIN_EMAIL / ADMIN_PASSWORD, or generates a password and prints it once.
const email = (process.env.ADMIN_EMAIL || "").toLowerCase();
if (!email) { console.error("Set ADMIN_EMAIL (and optionally ADMIN_PASSWORD)."); process.exit(1); }
let pw = process.env.ADMIN_PASSWORD || ""; let generated = false;
if (!pw) { pw = crypto.randomBytes(12).toString("base64url") + "9a"; generated = true; }
if (!passwordOk(pw)) { console.error("ADMIN_PASSWORD needs 12+ characters with letters and numbers."); process.exit(1); }
if ((await users.list()).some((u) => u.email === email)) { console.log("User already exists."); }
else { await users.create({ email, name: "Admin", role: "admin", hash: await hashPassword(pw), totpEnabled: false, active: true, createdAt: new Date().toISOString() }); console.log(`Admin created: ${email}`); if (generated) console.log(`Generated password (shown once): ${pw}`); }
await getStore();
const { seedImages } = await import("./seed-images.mts");
await seedImages();
console.log("Done.");
