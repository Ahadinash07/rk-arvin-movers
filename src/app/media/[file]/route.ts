import { promises as fs } from "fs";
import path from "path";
import { UPLOAD_DIR } from "@/lib/storage/json";
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!/^[a-f0-9]{32}\.webp$/.test(file)) return new Response("Not found", { status: 404 }); // strict allowlist: no traversal possible
  try {
    const buf = await fs.readFile(path.join(UPLOAD_DIR, file));
    return new Response(new Uint8Array(buf), { headers: { "content-type": "image/webp", "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'" } });
  } catch { return new Response("Not found", { status: 404 }); }
}
