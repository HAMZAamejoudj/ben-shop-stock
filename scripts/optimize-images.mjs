/**
 * كمبريساج التصاور قبل ما يطلعو ل Supabase Storage.
 *
 * علاش: الكونط ديالنا free — 1 ݣيݣا ديال الستوكاج. تصويرة ديال 1024×1024
 * بـ JPEG خارجة من التيليفون كتاخد 300-400 كيلو. 500 سلعة = 180 ميݣا
 * على والو. WebP ف 800px كيعطي نفس الجودة ف 40-60 كيلو، يعني 7 مرات أقل.
 *
 * كل تصويرة كتخرج ف جوج قياسات:
 *   • <name>.webp        800×800  — صفحة السلعة والتشيكي
 *   • <name>-thumb.webp  300×300  — الكاردات ف الكيس وف الليستة
 * الكيس كيوري 12 سلعة ف نفس الوقت، فالتامبنايل هو اللي كيخلّي الصفحة خفيفة.
 *
 * الاستعمال:
 *   node scripts/optimize-images.mjs <dossier-ولا-fichier> [dossier-ديال-الخروج]
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const require = createRequire(import.meta.url);
// sharp مركّب عن طريق pnpm، فكنقلبو عليه ف المخزن ديالو
const sharpDir = fs
  .readdirSync("node_modules/.pnpm")
  .find((d) => d.startsWith("sharp@"));
const sharp = require(
  path.resolve(`node_modules/.pnpm/${sharpDir}/node_modules/sharp`)
);

export const MAIN_SIZE = 800;
export const THUMB_SIZE = 300;
export const MAIN_QUALITY = 78;
export const THUMB_QUALITY = 70;

export async function optimize(inputPath, outDir) {
  const base = path.basename(inputPath).replace(/\.[^.]+$/, "");
  fs.mkdirSync(outDir, { recursive: true });

  const main = path.join(outDir, `${base}.webp`);
  const thumb = path.join(outDir, `${base}-thumb.webp`);

  await sharp(inputPath)
    .resize(MAIN_SIZE, MAIN_SIZE, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: MAIN_QUALITY, effort: 6 })
    .toFile(main);

  await sharp(inputPath)
    .resize(THUMB_SIZE, THUMB_SIZE, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: THUMB_QUALITY, effort: 6 })
    .toFile(thumb);

  return {
    before: fs.statSync(inputPath).size,
    main: fs.statSync(main).size,
    thumb: fs.statSync(thumb).size,
    mainPath: main,
    thumbPath: thumb,
  };
}

const kb = (n) => String(Math.round(n / 1024)).padStart(4) + " KB";

// على Windows، file:// ديال import.meta.url ماشي هو argv[1] حرف بحرف
if (path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1])) {
  const input = process.argv[2];
  const outDir = process.argv[3] ?? "public/images/optimized";
  if (!input) {
    console.error("الاستعمال: node scripts/optimize-images.mjs <dossier|fichier> [sortie]");
    process.exit(1);
  }

  const files = fs.statSync(input).isDirectory()
    ? fs
        .readdirSync(input)
        .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
        .map((f) => path.join(input, f))
        // الـ placeholders ديال 1 كيلو ما عندهومش علاش يدوزو
        .filter((f) => fs.statSync(f).size > 5000)
    : [input];

  let before = 0;
  let after = 0;

  for (const f of files) {
    const r = await optimize(f, outDir);
    before += r.before;
    after += r.main + r.thumb;
    console.log(
      `${kb(r.before)} → ${kb(r.main)} + ${kb(r.thumb)} thumb   ${path.basename(f)}`
    );
  }

  const saved = Math.round((1 - after / before) * 100);
  console.log(
    `\n${files.length} تصويرة : ${kb(before)} → ${kb(after)}  (نقصو ${saved}%)`
  );
}
