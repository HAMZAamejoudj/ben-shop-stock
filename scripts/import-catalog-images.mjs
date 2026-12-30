/**
 * التصاور ديال الكاطالوݣ كاينين ف السيت benallainfo.ma. هاد السكريبت
 * كينزّلهم، كيكمبريسيهم، وكيطلّعهم ل Supabase Storage، ومن بعد كيبدّل
 * الروابط ف product_images.
 *
 * 589 تصويرة خام = 73 ميݣا. من بعد الكمبريساج كيوليو شي 8 ميݣا.
 *
 *   node --env-file=.env.local scripts/import-catalog-images.mjs
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { optimize } from "./optimize-images.mjs";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.SUPABASE_SECRET_KEY;
const TMP = "node_modules/.cache/catalog-images";
const OUT = "node_modules/.cache/catalog-webp";
const MAP_FILE = "scripts/.image-map.json";
const CONCURRENCY = 6;

fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const src = fs.readFileSync("src/data/mock/products-data.ts", "utf8");
const urls = [
  ...new Set(
    [...src.matchAll(/"(https:\/\/[^"]+\.(?:jpg|jpeg|png|webp))"/gi)].map((m) => m[1])
  ),
];

// سمية الملف من الرابط. إلا تكرّرات، كنزيدو 6 حروف من الهاش.
const used = new Set();
function slugFor(url) {
  let base = decodeURIComponent(url.split("/").pop())
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  if (!base) base = "img";
  if (used.has(base)) {
    base += "-" + crypto.createHash("sha1").update(url).digest("hex").slice(0, 6);
  }
  used.add(base);
  return base;
}

const map = {};
let done = 0;
let rawBytes = 0;
let webpBytes = 0;
const failed = [];

async function upload(file, name) {
  const buf = fs.readFileSync(file);
  const r = await fetch(`${URL_}/storage/v1/object/products/${name}`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${KEY}`,
      "content-type": "image/webp",
      "x-upsert": "true",
    },
    body: buf,
  });
  if (!r.ok) throw new Error(`${name}: ${r.status} ${(await r.text()).slice(0, 200)}`);
  return buf.length;
}

async function handle(url) {
  const slug = slugFor(url);
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const raw = Buffer.from(await res.arrayBuffer());
    rawBytes += raw.length;

    const tmp = path.join(TMP, slug + path.extname(new URL(url).pathname));
    fs.writeFileSync(tmp, raw);

    const r = await optimize(tmp, OUT);
    webpBytes += await upload(r.mainPath, `${slug}.webp`);
    webpBytes += await upload(r.thumbPath, `${slug}-thumb.webp`);

    map[url] = `${URL_}/storage/v1/object/public/products/${slug}.webp`;
    // على Windows، sharp كيبقى قافل الملف شوية من بعد ما يسالي.
    // التصويرة ديجا طلعات، فالتنضيف ماشي مشكل إلا فشل.
    try {
      fs.unlinkSync(tmp);
    } catch {}
  } catch (e) {
    failed.push({ url, error: String(e.message ?? e) });
  }
  done++;
  if (done % 25 === 0 || done === urls.length) {
    process.stdout.write(
      `\r  ${done}/${urls.length}  —  ${Math.round(rawBytes / 1048576)} Mo خام → ` +
        `${Math.round(webpBytes / 1048576)} Mo webp  (${failed.length} طاحو)   `
    );
  }
}

// شوية بشوية باش ما نثقلوش على السيت
const queue = [...urls];
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length) await handle(queue.shift());
  })
);

fs.writeFileSync(MAP_FILE, JSON.stringify(map, null, 2));
console.log(`\n\nتصاور واجدة : ${Object.keys(map).length}`);
console.log(`خام         : ${Math.round(rawBytes / 1048576)} Mo`);
console.log(`ف Supabase  : ${(webpBytes / 1048576).toFixed(1)} Mo  (${Math.round((1 - webpBytes / rawBytes) * 100)}% أقل)`);
if (failed.length) {
  console.log(`\nطاحو ${failed.length}:`);
  for (const f of failed.slice(0, 10)) console.log("  " + f.url + " — " + f.error);
}
