import { PRODUCT_BRANDS } from "@/data/mock/products-data";
import type { ProductType, TechnicalSpecs } from "@/types/product";

export interface ParsedBoxInfo {
  name?: string;
  brand?: string;
  type?: ProductType;
  barcode?: string;
  serialNumber?: string;
  specs: Partial<TechnicalSpecs>;
  rawText: string;
}

const KNOWN_BRANDS: string[] = Array.from(
  new Set([
    ...PRODUCT_BRANDS.map((b) => b.name),
    "Lenovo",
    "HP",
    "Dell",
    "Asus",
    "Acer",
    "Apple",
    "Samsung",
    "Xiaomi",
    "MSI",
    "Gigabyte",
    "Logitech",
    "Sony",
    "Nintendo",
    "Kingston",
    "Crucial",
    "Corsair",
    "Sandisk",
    "TP-Link",
    "Epson",
    "Canon",
    "LG",
    "BenQ",
    "Razer",
    "HyperX",
    "Huawei",
    "Oppo",
    "Realme",
    "Redmi",
  ])
);

function matchFirst(text: string, patterns: RegExp[]): string | undefined {
  for (const re of patterns) {
    const m = text.match(re);
    if (m) return (m[1] || m[0]).trim().replace(/\s+/g, " ");
  }
  return undefined;
}

function detectBrand(text: string): string | undefined {
  const lower = text.toLowerCase();
  if (/\bthinkpad\b|\bideapad\b|\blegion\b|\byoga\b|\bloqs?\b/i.test(lower)) {
    return "Lenovo";
  }
  if (/\bpavilion\b|\belitebook\b|\bprobook\b|\bvictus\b|\bomen\b|\benvy\b/i.test(lower)) {
    return "HP";
  }
  if (/\blatitude\b|\binspiron\b|\bxps\b|\bvostro\b|\balienware\b/i.test(lower)) {
    return "Dell";
  }
  if (/\bvivobook\b|\bzenbook\b|\brog\b|\btuf\b/i.test(lower)) {
    return "Asus";
  }
  if (/\bmacbook\b|\biphone\b|\bipad\b|\bairpods\b/i.test(lower)) {
    return "Apple";
  }
  if (/\bgalaxy\b/i.test(lower)) {
    return "Samsung";
  }
  if (/\bplaystation\b|\bps5\b|\bps4\b/i.test(lower)) {
    return "Sony";
  }

  for (const b of KNOWN_BRANDS) {
    const escaped = b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`\\b${escaped}\\b`, "i").test(text)) {
      return b;
    }
  }
  return undefined;
}

function detectType(text: string): ProductType | undefined {
  const lower = text.toLowerCase();
  if (/\b(trottinette|scooter|m365|ninebot|segway)\b/i.test(lower)) return "scooter";
  if (/\b(playstation|ps5|ps4|xbox|nintendo|switch)\b/i.test(lower)) return "console";
  if (/\b(iphone|galaxy\s*s\d|galaxy\s*a\d|redmi|poco|smartphone|5g\s*dual\s*sim|imei)\b/i.test(lower)) {
    return "smartphone";
  }
  if (/\b(ipad|galaxy\s*tab|tablet|tablette)\b/i.test(lower)) return "tablet";
  if (/\b(laptop|notebook|thinkpad|ideapad|macbook|elitebook|probook|latitude|vivobook|zenbook|legion|victus|inspiron)\b/i.test(lower)) {
    return "laptop";
  }
  if (/\b(rtx\s*\d{4}|gtx\s*\d{4}|motherboard|carte\s*m[èe]re|power\s*supply|alimentation|ddr[45]\s*dimm|nvme\s*m\.2\s*ssd)\b/i.test(lower) && !/\b(ram|écran|display|battery)\b/i.test(lower)) {
    return "component";
  }
  if (/\b(mouse|souris|keyboard|clavier|headset|casque|cable|c[âa]ble|charger|chargeur|hub|adapter)\b/i.test(lower)) {
    return "accessory";
  }
  if (/\b(core\s*i[3579]|ryzen\s*[3579]|ssd|ram|windows\s*1[01])\b/i.test(lower)) {
    return "laptop";
  }
  return undefined;
}

/**
 * Parse raw OCR text from a product box sticker into structured fields.
 * Runs 100% locally in the browser with zero external API calls.
 */
export function parseBoxOcrText(rawText: string): ParsedBoxInfo {
  const clean = rawText.replace(/\r/g, "\n").trim();
  const lines = clean
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length >= 3);

  const brand = detectBrand(clean);
  const type = detectType(clean);

  // Barcode (EAN-13, UPC-12, or EAN-8 — avoiding 15-digit IMEIs)
  const barcode = matchFirst(clean, [
    /(?:EAN|UPC|BARCODE|GTIN)\s*[:#-]?\s*(\d{8,14})/i,
    /\b(\d{13})\b/,
    /\b(\d{12})\b/,
  ]);

  // Serial / IMEI
  const serialNumber = matchFirst(clean, [
    /(?:IMEI(?:\s*1)?)\s*[:#-]?\s*(\d{15})/i,
    /(?:S\/N|SN|Serial(?:\s*No\.?)?)\s*[:#-]?\s*([A-Z0-9-]{6,20})/i,
  ]);

  // Processor
  const processor = matchFirst(clean, [
    /((?:Intel\s*)?Core\s*(?:Ultra\s*[579]|i[3579])(?:[-\s]\d{4,5}[A-Z]{0,2})?)/i,
    /((?:AMD\s*)?Ryzen\s*[3579](?:\s*\d{4}[A-Z]{0,2})?)/i,
    /(Apple\s*M[1-4](?:\s*(?:Pro|Max|Ultra))?)/i,
    /(Snapdragon\s*\d+(?:\s*Gen\s*\d)?)/i,
    /(Intel\s*(?:Celeron|Pentium|N\d{3,4}))/i,
  ]);

  // RAM
  const ram = matchFirst(clean, [
    /(?:RAM|Memory|Mémoire)\s*[:#-]?\s*(\d{1,3}\s*(?:GB|Go)(?:\s*DDR[45X]?)?)/i,
    /\b((?:4|6|8|12|16|24|32|64)\s*(?:GB|Go)\s*(?:DDR[45X]?|LPDDR[45X]?))\b/i,
    /\b((?:8|12|16|32|64)\s*(?:GB|Go))\s*(?:RAM|Memory)/i,
  ]);

  // Storage
  const storage = matchFirst(clean, [
    /(?:SSD|Storage|Stockage|HDD|ROM|Disque)\s*[:#-]?\s*(\d{1,4}\s*(?:GB|Go|TB|To)(?:\s*(?:NVMe|M\.2|PCIe|SSD))?)/i,
    /\b((?:128|256|512)\s*(?:GB|Go)\s*(?:SSD|NVMe|UFS)?|[124]\s*(?:TB|To)\s*(?:SSD|NVMe|HDD)?)\b/i,
  ]);

  // GPU
  const gpu = matchFirst(clean, [
    /((?:NVIDIA\s*)?(?:GeForce\s*)?(?:RTX|GTX)\s*\d{4}(?:\s*(?:Ti|Super))?(?:\s*\d+G[Bo])?)/i,
    /((?:AMD\s*)?Radeon\s*(?:RX\s*\d{4}[A-Z]*|Graphics))/i,
    /(Intel\s*(?:Iris\s*Xe|UHD|Arc)\s*Graphics?)/i,
  ]);

  // Screen
  const screenSize = matchFirst(clean, [
    /\b(1[1-7](?:[.,]\d)?\s*(?:"|''|pouces|inch|in))\b/i,
    /\b(2[1-9](?:[.,]\d)?\s*(?:"|''|pouces|inch))\b/i,
    /\b([56][.,]\d\s*(?:"|''|pouces|inch))\b/i,
  ]);

  // Resolution
  const resolution = matchFirst(clean, [
    /(\d{3,4}\s*[x×]\s*\d{3,4}(?:\s*\d{2,3}\s*Hz)?)/i,
    /\b(Full\s*HD|FHD|QHD|WUXGA|4K\s*UHD|OLED(?:\s*\d{2,3}Hz)?|144\s*Hz|120\s*Hz)\b/i,
  ]);

  // OS
  const os = matchFirst(clean, [
    /(Windows\s*1[01](?:\s*(?:Pro|Home|Famille))?)/i,
    /\b(macOS|FreeDOS|DOS|Ubuntu|Linux|Android\s*\d*|iOS\s*\d*)\b/i,
  ]);

  // Color
  const color = matchFirst(clean, [
    /(?:Color|Couleur|Colou?r)\s*[:#-]?\s*([A-Za-zÀ-ÿ\s]{3,20})/i,
    /\b(Black|Noir|Silver|Argent|Grey|Gray|Gris|Blue|Bleu|White|Blanc|Graphite|Midnight|Titanium)\b/i,
  ]);

  // Connectivity
  const connectivity = matchFirst(clean, [
    /(Wi-?Fi\s*[567]E?(?:\s*\+\s*Bluetooth(?:\s*[\d.]+)?)?)/i,
    /(Bluetooth\s*[\d.]+|USB-?C|5G)/i,
  ]);

  // Model / Product Name heuristic: pick the most informative line containing brand/model keywords
  const modelLine =
    lines.find((l) =>
      /\b(thinkpad|ideapad|legion|loq|elitebook|probook|pavilion|victus|latitude|inspiron|vostro|xps|vivobook|zenbook|macbook|iphone|ipad|galaxy|redmi|playstation|ps5|switch|rtx|core|ryzen)\b/i.test(
        l
      )
    ) ??
    lines.find((l) => brand && l.toLowerCase().includes(brand.toLowerCase())) ??
    lines[0];

  const nameParts = [
    modelLine,
    processor && !modelLine?.toLowerCase().includes(processor.toLowerCase())
      ? processor
      : null,
    ram && !modelLine?.toLowerCase().includes(ram.toLowerCase()) ? ram : null,
    storage && !modelLine?.toLowerCase().includes(storage.toLowerCase())
      ? storage
      : null,
  ].filter(Boolean);

  const name =
    nameParts.length > 0
      ? nameParts.join(" — ").slice(0, 120)
      : undefined;

  return {
    name,
    brand,
    type,
    barcode,
    serialNumber,
    specs: {
      processor,
      ram,
      storage,
      gpu,
      screenSize,
      resolution,
      os,
      color,
      connectivity,
    },
    rawText: clean,
  };
}
