// Generates the illustrated scene images (vector art -> WebP <150KB) into seed-assets/. Run: node scripts/make-images.mjs
import sharp from "sharp";
import { promises as fs } from "fs";
const rnd = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const NAVY = "#0b2545", ORANGE = "#f26b0f";

function skyline(w, groundY, { colors, seed, minH, maxH, lit = false }) {
  const r = rnd(seed); let x = -20, out = "";
  while (x < w) {
    const bw = 50 + r() * 70, bh = minH + r() * (maxH - minH), c = colors[Math.floor(r() * colors.length)];
    out += `<rect x="${x}" y="${groundY - bh}" width="${bw}" height="${bh}" fill="${c}"/>`;
    if (r() > 0.6) out += `<rect x="${x + bw * 0.45}" y="${groundY - bh - 22}" width="4" height="22" fill="${c}"/>`;
    for (let wy = groundY - bh + 12; wy < groundY - 14; wy += 20) for (let wx = x + 8; wx < x + bw - 12; wx += 16)
      if (r() > (lit ? 0.45 : 0.78)) out += `<rect x="${wx}" y="${wy}" width="7" height="10" rx="1" fill="${lit ? "#ffd27a" : "#ffffff"}" opacity="${lit ? 0.9 : 0.18}"/>`;
    x += bw + 2 + r() * 6;
  }
  return out;
}
function cloud(x, y, s, o = 0.35) { return `<g opacity="${o}" fill="#fff"><ellipse cx="${x}" cy="${y}" rx="${60 * s}" ry="${16 * s}"/><ellipse cx="${x + 30 * s}" cy="${y - 12 * s}" rx="${34 * s}" ry="${18 * s}"/><ellipse cx="${x - 28 * s}" cy="${y - 6 * s}" rx="${28 * s}" ry="${14 * s}"/></g>`; }
const wheel = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="16" fill="#101820"/><circle cx="${cx}" cy="${cy}" r="9" fill="#cfd6df"/><circle cx="${cx}" cy="${cy}" r="3.5" fill="#6b7685"/>`;
function truck(type, x, y, s) {
  const T = { "1T": { L: 130, H: 66, wheels: 2 }, "3T": { L: 190, H: 82, wheels: 2 }, "5T": { L: 250, H: 98, wheels: 3 }, BOX: { L: 215, H: 100, wheels: 2 } }[type];
  const { L, H } = T, cx = L + 6, cw = 74, ch = 80, box = type === "BOX";
  const body = box ? ORANGE : "#ffffff", stripe = box ? "#fff" : ORANGE;
  let g = `<g transform="translate(${x},${y}) scale(${s})">`;
  g += `<ellipse cx="${(L + cw) / 2}" cy="2" rx="${(L + cw) / 2 + 8}" ry="9" fill="#000" opacity=".28"/>`;
  g += `<rect x="0" y="-26" width="${L + cw + 8}" height="12" rx="3" fill="#18202b"/>`;
  g += `<rect x="0" y="${-26 - H}" width="${L}" height="${H}" rx="7" fill="${body}" stroke="${NAVY}" stroke-width="3"/>`;
  if (box) { for (let i = 1; i < 5; i++) g += `<line x1="${i * L / 5}" y1="${-26 - H + 8}" x2="${i * L / 5}" y2="${-34}" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>`; g += `<rect x="${L - 26}" y="${-26 - H + 12}" width="14" height="${H - 30}" rx="3" fill="#fff" opacity=".22"/>`; }
  else { g += `<rect x="3" y="${-26 - H * 0.28}" width="${L - 6}" height="${H * 0.28 - 3}" rx="3" fill="${NAVY}"/>`; g += `<rect x="3" y="${-26 - H * 0.28 - 7}" width="${L - 6}" height="5" fill="${stripe}"/>`; }
  g += `<text x="${L / 2}" y="${-26 - H * (box ? 0.5 : 0.64)}" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="${Math.min(22, L / 8.5)}" fill="${box ? "#fff" : NAVY}">RK ARVIN</text>`;
  g += `<text x="${L / 2}" y="${-26 - H * (box ? 0.5 : 0.64) + Math.min(17, L / 11)}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="${Math.min(14, L / 13)}" letter-spacing="2" fill="${box ? "#ffe6d2" : ORANGE}">MOVERS</text>`;
  g += `<path d="M${cx} -26 V${-ch + 8} Q${cx} ${-ch - 6} ${cx + 14} ${-ch - 6} H${cx + cw * 0.58} L${cx + cw} ${-ch * 0.5} V-26 Z" fill="${ORANGE}" stroke="${NAVY}" stroke-width="3" stroke-linejoin="round"/>`;
  g += `<path d="M${cx + 9} ${-ch + 6} Q${cx + 9} ${-ch + 2} ${cx + 16} ${-ch + 2} H${cx + cw * 0.55} L${cx + cw - 9} ${-ch * 0.52} H${cx + 9} Z" fill="#bfe3ff"/>`;
  g += `<path d="M${cx + 14} ${-ch + 4} l16 0 l-12 ${ch * 0.44} l-8 0z" fill="#fff" opacity=".35"/>`;
  g += `<rect x="${cx + cw - 4}" y="-52" width="7" height="12" rx="2" fill="#ffe27a"/><rect x="${cx + cw - 3}" y="-30" width="8" height="8" rx="2" fill="#c9d1da"/>`;
  g += wheel(30, -14) + wheel(L - 22, -14) + (T.wheels === 3 ? wheel(L - 58, -14) : "") + wheel(cx + cw - 20, -14);
  return g + "</g>";
}
function person(x, y, s, shirt = ORANGE) { return `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="2" rx="16" ry="4" fill="#000" opacity=".25"/><rect x="-7" y="-30" width="5" height="30" fill="#1b2a41"/><rect x="2" y="-30" width="5" height="30" fill="#1b2a41"/><rect x="-11" y="-62" width="22" height="34" rx="6" fill="${shirt}"/><circle cx="0" cy="-72" r="9" fill="#e0a77c"/><path d="M-9 -76 Q0 -90 9 -76 Z" fill="#fbbf24"/><rect x="6" y="-56" width="30" height="26" rx="3" fill="#c98a4b" stroke="#8a5a2b" stroke-width="2"/><line x1="6" y1="-43" x2="36" y2="-43" stroke="#8a5a2b" stroke-width="2"/></g>`; }

function scene({ w, h, sky, sun, groundY, trucks = [], people = [], clouds = [], sk, night = false }) {
  const road = `<rect y="${groundY}" width="${w}" height="${h - groundY}" fill="url(#road)"/><rect y="${groundY}" width="${w}" height="10" fill="#8e99a8"/>` +
    Array.from({ length: Math.ceil(w / 120) }, (_, i) => `<rect x="${i * 120 + 20}" y="${groundY + (h - groundY) * 0.55}" width="64" height="6" rx="3" fill="#f3f5f8" opacity=".8"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${sky.map((c, i) => `<stop offset="${i / (sky.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>
<linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4452"/><stop offset="1" stop-color="#1f2630"/></linearGradient>
<radialGradient id="sun"><stop offset="0" stop-color="#fff3d1"/><stop offset=".45" stop-color="#ffc27a" stop-opacity=".9"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient></defs>
<rect width="${w}" height="${h}" fill="url(#sky)"/>
${night ? Array.from({ length: 70 }, (_, i) => { const r = rnd(i + 9); return `<circle cx="${r() * w}" cy="${r() * groundY * 0.55}" r="${0.8 + r() * 1.4}" fill="#fff" opacity="${0.4 + r() * 0.5}"/>`; }).join("") : ""}
${sun ? `<circle cx="${sun.x}" cy="${sun.y}" r="${sun.r * 2.6}" fill="url(#sun)"/><circle cx="${sun.x}" cy="${sun.y}" r="${sun.r}" fill="${night ? "#f4f1e6" : "#fff0c8"}"/>` : ""}
${clouds.map((c) => cloud(...c)).join("")}
${skyline(w, groundY, { ...sk[0] })}${skyline(w, groundY, { ...sk[1] })}
${road}${people.map((p) => person(...p)).join("")}${trucks.map((t) => truck(...t)).join("")}</svg>`;
}
const sunset = ["#0b2545", "#27508c", "#c8567a", "#ff9a55", "#ffd08a"];
const skA = (seed) => [{ colors: ["#1b3a66", "#21447a", "#183259"], seed, minH: 90, maxH: 250 }, { colors: ["#0f2447", "#122a52", "#0d2040"], seed: seed + 5, minH: 60, maxH: 170 }];

async function out(name, svg, max = 150 * 1024 - 8000) {
  for (const q of [88, 80, 72, 64, 56, 48, 40, 32]) {
    const b = await sharp(Buffer.from(svg)).webp({ quality: q, effort: 6, smartSubsample: true }).toBuffer();
    if (b.length < max) { await fs.writeFile(`seed-assets/${name}.webp`, b); console.log(name, (b.length / 1024).toFixed(1) + "KB q" + q); return; }
  }
  throw new Error("too big " + name);
}
await fs.mkdir("seed-assets", { recursive: true });
await out("hero-desktop", scene({ w: 1600, h: 700, sky: sunset, sun: { x: 1180, y: 300, r: 70 }, groundY: 590, clouds: [[300, 120, 1.2], [900, 90, 1], [1400, 170, 1.4]], sk: skA(7),
  trucks: [["1T", 600, 640, 0.86], ["3T", 815, 650, 0.9], ["5T", 1090, 662, 0.92], ["BOX", 1425, 645, 0.5]], people: [[545, 668, 1.1]] }));
await out("hero-mobile", scene({ w: 800, h: 900, sky: sunset, sun: { x: 590, y: 330, r: 60 }, groundY: 700, clouds: [[160, 130, 1.1], [560, 90, 0.9]], sk: skA(21),
  trucks: [["3T", 30, 840, 1.25], ["BOX", 430, 800, 0.95]], people: [[395, 830, 1.2]] }));
const v = [["1T", ["#17324f", "#2f7ea1", "#9fd8e6", "#f6e7c8"], 31], ["3T", ["#1b2a52", "#6a5fa8", "#f0a27c", "#ffe0b0"], 41], ["5T", sunset, 51], ["BOX", ["#0b2545", "#3a4f8c", "#f26b0f", "#ffc88a"], 61]];
for (const [t, sky, seed] of v) await out(`vehicle-${t.toLowerCase()}`, scene({ w: 800, h: 600, sky, sun: { x: 640, y: 210, r: 46 }, groundY: 470, clouds: [[160, 100, 0.9], [520, 70, 0.7]], sk: skA(seed), trucks: [[t, t === "5T" ? 90 : t === "1T" ? 210 : t === "3T" ? 130 : 110, 565, t === "1T" ? 2.2 : t === "3T" ? 1.9 : t === "5T" ? 1.6 : 1.8]], people: t === "1T" ? [[150, 570, 1.7]] : [] }));
await out("skyline-night", scene({ w: 1600, h: 520, sky: ["#071a31", "#10264a", "#2b2f6b", "#6b3f78"], sun: { x: 1330, y: 120, r: 36 }, night: true, groundY: 470, sk: [{ colors: ["#0f2447", "#132b55", "#0c1f3d"], seed: 77, minH: 120, maxH: 330, lit: true }, { colors: ["#0a1a33", "#0c2040"], seed: 91, minH: 70, maxH: 200, lit: true }], trucks: [["3T", 380, 505, 0.55]] }));
