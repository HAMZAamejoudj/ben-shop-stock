/**
 * كيشغل نسخة ديال محل آخر من نفس الكود:
 *   node scripts/shop.mjs khalid dev
 * الإعدادات كتجي من .env.<المحل>، وحتى ساروت ديال .env.local ما كيدوز ليها.
 */
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const [shop, command = "dev", port = "3001"] = process.argv.slice(2);
const file = `.env.${shop}`;
if (!shop || !existsSync(file)) {
  console.error(`ما لقيتش ${file}. الاستعمال: node scripts/shop.mjs <المحل> [dev|build|start] [port]`);
  process.exit(1);
}

const parse = (path) =>
  Object.fromEntries(
    readFileSync(path, "utf8")
      .split(/\r?\n/)
      .map((line) => line.match(/^\s*([A-Za-z_]\w*)\s*=\s*(.*?)\s*$/))
      .filter(Boolean)
      .map(([, key, value]) => [key, value.replace(/^(["'])(.*)\1$/, "$2")])
  );

const own = parse(file);
// الفايلات اللي Next كيقرا بوحدو: أي متغير فيهم كنخويوه، باش ما يتسربش
const env = { ...process.env };
for (const other of [".env", ".env.local", ".env.development", ".env.development.local", ".env.production", ".env.production.local"]) {
  if (existsSync(other)) for (const key of Object.keys(parse(other))) env[key] = "";
}
Object.assign(env, own, { NEXT_DIST_DIR: `.next-${shop}` });

const main = existsSync(".env.local") ? parse(".env.local") : {};
if (!own.NEXT_PUBLIC_SUPABASE_URL || own.NEXT_PUBLIC_SUPABASE_URL === main.NEXT_PUBLIC_SUPABASE_URL) {
  console.error(`${file} خاصو NEXT_PUBLIC_SUPABASE_URL ديال باز بوحدها.`);
  process.exit(1);
}

const args = ["node_modules/next/dist/bin/next", command];
if (command !== "build") args.push("-p", port);
spawn(process.execPath, args, { stdio: "inherit", env }).on("exit", (code) => process.exit(code ?? 0));
