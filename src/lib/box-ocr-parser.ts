import { PRODUCT_BRANDS } from "@/data/mock/products-data";
import type { ProductType, TechnicalSpecs } from "@/types/product";

/**
 * قراية المعلومات من الكتابة اللي ف الكارطونة.
 *
 * القاعدة الوحيدة هنا: **ما نخترعوش**. كان القديم كيدير عكس هادشي —
 * إلا لقا "PS4" كيقول الماركة Sony والنوع console، وإلا ما لقا حتى سمية
 * كياخد أول سطر مقروء كيف ما جا ولو كان خربقة ديال OCR. النتيجة كانت
 * معلومات غالطة بانت بحال الصحيحة، وهادي خطر أكثر من بلا معلومات.
 *
 * دابا: كل معلومة بغا دليل ف النص. واللي ما لقيناهش كنقولوه بصراحة
 * ف `notes` عوض ما نعمّروه بشي حاجة عشوائية.
 */

/** أسباب باش معلومة ما خرجاتش — الدياﻻگ هو اللي كيترجمهم. */
export type BoxNote =
  | "no-name"
  | "no-brand"
  | "generic-box"
  | "compat-not-brand"
  | "little-text";

export interface ParsedBoxInfo {
  name?: string;
  brand?: string;
  type?: ProductType;
  barcode?: string;
  serialNumber?: string;
  specs: Partial<TechnicalSpecs>;
  /** اللي ما عرفناهش، باش نقولوه للمستعمل */
  notes: BoxNote[];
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
    "Anker",
    "Baseus",
    "JBL",
    "Jabra",
    "Trust",
    "Redragon",
    "Spirit of Gamer",
    "Porodo",
    "Remax",
    "Hoco",
  ])
);

/**
 * أسماء المنصّات. كلمة منهم ف الكارطونة معناها غالبا **التوافق**
 * (هاد القطعة كتخدم مع PS4)، ماشي بلي الكارطونة هي PS4.
 */
const PLATFORM_WORDS: Array<[RegExp, string]> = [
  [/\bps\s*5\b|\bplaystation\s*5\b/i, "PS5"],
  [/\bps\s*4\b|\bplaystation\s*4\b/i, "PS4"],
  [/\bps\s*3\b/i, "PS3"],
  [/\bxbox(?:\s*(?:one|series\s*[sx]|360))?\b/i, "Xbox"],
  [/\bnintendo\s*switch\b|\bswitch\s*oled\b/i, "Switch"],
  [/\bpc\b|\bwindows\b/i, "PC"],
  [/\bmac\s*os\b|\bmacbook\b/i, "Mac"],
  [/\bandroid\b/i, "Android"],
  [/\bios\b|\biphone\b/i, "iOS"],
];

/** كلمات كتقول بصراحة بلي الكلام على التوافق. */
const COMPAT_CUE =
  /\b(for|pour|compatible|compatib\w*|works?\s+with|suitable\s+for|support(?:s|ed)?\s+(?:for|with))\b/i;

/** كلمات ديال زاكسيسوار — كافيين باش نعرفو النوع بلا تخمين. */
const ACCESSORY_WORDS =
  /\b(headset|headphones?|earphones?|earbuds?|casque|[ée]couteurs?|gamepad|controller|joystick|manette|microphone|mic\b|souris|mouse|keyboard|clavier|mousepad|tapis\s*de\s*souris|c[âa]ble|cable|chargeur|charger|adapt(?:er|ateur)|hub|power\s*bank|batterie\s*externe|coque|case\b|housse|protect(?:or|ion)|tempered\s*glass|verre\s*tremp[ée]|support|stand|dock|memory\s*card|carte\s*m[ée]moire|flash\s*disk|cl[ée]\s*usb|webcam|speaker|haut-?parleur|enceinte)\b/i;

/** علامات ديال كاسك: "5.1 Channel" وحدها كافية. */
const HEADSET_HINT =
  /\b([57][.,]1\s*(?:channel|surround)|surround\s*sound|stereo\s*gaming|noise\s*cancel)/i;

function matchFirst(text: string, patterns: RegExp[]): string | undefined {
  for (const re of patterns) {
    const m = text.match(re);
    if (m) return (m[1] || m[0]).trim().replace(/\s+/g, " ");
  }
  return undefined;
}

/** المنصّات اللي بانو ف النص، بلا تكرار. */
function platformsIn(text: string): string[] {
  const found: string[] = [];
  for (const [re, label] of PLATFORM_WORDS) {
    if (re.test(text) && !found.includes(label)) found.push(label);
  }
  return found;
}

/**
 * واش هادي كارطونة ديال زاكسيسوار كيخدم مع بزاف ديال الأجهزة؟
 *
 * جوج علامات كل وحدة كافية: كلمة توافق صريحة ("for PS4")، ولا جوج منصّات
 * ولا كثر ف نفس الكارطونة (PS4 / PS5 / PC) — حتى شي كونسول ما كتكتب
 * سمية كونسول أخرى حداها.
 */
function isCompatibilityList(text: string, platforms: string[]): boolean {
  if (platforms.length >= 2) return true;
  if (platforms.length === 1 && COMPAT_CUE.test(text)) return true;
  return false;
}

function detectBrand(text: string, compat: boolean): string | undefined {
  // عايلات الموديلات: هادو أسماء ديال منتوجات، ما كيتكتبوش ف التوافق.
  if (/\bthinkpad\b|\bideapad\b|\blegion\b|\byoga\b|\bloqs?\b/i.test(text)) return "Lenovo";
  if (/\bpavilion\b|\belitebook\b|\bprobook\b|\bvictus\b|\bomen\b|\benvy\b/i.test(text)) return "HP";
  if (/\blatitude\b|\binspiron\b|\bxps\b|\bvostro\b|\balienware\b/i.test(text)) return "Dell";
  if (/\bvivobook\b|\bzenbook\b|\brog\b|\btuf\b/i.test(text)) return "Asus";
  if (/\bmacbook\b|\biphone\b|\bipad\b|\bairpods\b/i.test(text)) return "Apple";
  if (/\bgalaxy\b/i.test(text)) return "Samsung";

  /*
   * PlayStation/Xbox/Switch كيعطيو الماركة غير إلا كانت الكارطونة ديال
   * الجهاز نيت. ف كارطونة ديال كاسك مكتوب فيها "PS4" الماركة ماشي Sony —
   * وهاد الغلط بالضبط هو اللي خرّج "Sony" ف كاسك صيني.
   */
  if (!compat) {
    if (/\bplaystation\b/i.test(text)) return "Sony";
    if (/\bxbox\b/i.test(text)) return "Microsoft";
    if (/\bnintendo\b/i.test(text)) return "Nintendo";
  }

  for (const b of KNOWN_BRANDS) {
    const escaped = b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`\\b${escaped}\\b`, "i").test(text)) return b;
  }
  return undefined;
}

function detectType(text: string, compat: boolean): ProductType | undefined {
  // زاكسيسوار قبل كلشي: كارطونة فيها "headset" هي كاسك حتى إلا كتب فيها PS5.
  if (ACCESSORY_WORDS.test(text) || HEADSET_HINT.test(text)) return "accessory";

  if (/\b(trottinette|scooter|m365|ninebot|segway)\b/i.test(text)) return "scooter";

  // الكونسول غير إلا ما كانتش لائحة توافق.
  if (!compat && /\b(playstation|xbox\s*(?:one|series)|nintendo\s*switch|console)\b/i.test(text)) {
    return "console";
  }

  if (/\b(iphone|galaxy\s*s\d|galaxy\s*a\d|redmi|poco|smartphone|5g\s*dual\s*sim|imei)\b/i.test(text)) {
    return "smartphone";
  }
  if (/\b(ipad|galaxy\s*tab|tablet|tablette)\b/i.test(text)) return "tablet";
  if (/\b(laptop|notebook|thinkpad|ideapad|macbook|elitebook|probook|latitude|vivobook|zenbook|legion|victus|inspiron)\b/i.test(text)) {
    return "laptop";
  }
  if (
    /\b(rtx\s*\d{4}|gtx\s*\d{4}|motherboard|carte\s*m[èe]re|power\s*supply|alimentation|ddr[45]\s*dimm|nvme\s*m\.2\s*ssd)\b/i.test(text) &&
    !/\b(ram|écran|display|battery)\b/i.test(text)
  ) {
    return "component";
  }
  if (/\b(core\s*i[3579]|ryzen\s*[3579]|ssd|windows\s*1[01])\b/i.test(text)) return "laptop";
  return undefined;
}

/* ------------------------------------------------------------------ */
/* السمية                                                              */
/* ------------------------------------------------------------------ */

/** سطور ما عمرهم يكونو سمية ديال سلعة. */
const JUNK_LINE =
  /^(made\s+in\b|fabriqu[ée]\s+(?:en|au)\b|disclaimer\b|warning\b|attention\b|caution\b|www\.|https?:|contents?\s*:|qty\b|quantity\b|model\s*no\.?\s*$|\d[\d\s.,-]*$|[^\p{L}]*$)/iu;

const MODEL_KEYWORDS =
  /\b(thinkpad|ideapad|legion|loq|elitebook|probook|pavilion|victus|latitude|inspiron|vostro|xps|vivobook|zenbook|macbook|iphone|ipad|galaxy|redmi|poco|playstation|switch|rtx|gtx|core\s*i|ryzen|gaming|wireless|bluetooth|pro\b|max\b|plus\b|ultra\b)/i;

const SPEC_KEYWORDS =
  /\b(gb|go|tb|to|ghz|mhz|mah|watt|\d+\s*w\b|hz|mm|channel|dpi|rgb)\b/i;

/**
 * كلمات ما كيعطيوش سمية بوحدهم: أرقام، وحدات، أسماء منصّات، وحروف
 * طايحة بوحدها (OCR كيخرّج بزاف منهم من الخطوط والدواير ديال الكارطونة).
 */
const NOT_A_NAME_TOKEN =
  /(\b\d+[.,]?\d*\s*(?:gb|go|tb|to|ghz|mhz|mah|hz|mm|w|channel|dpi|bit|ms|pcs?)\b|\b(?:channel|surround|stereo|ps\s*[345]|xbox|switch|pc|rgb|led|usb|made|in|china|new|original|genuine|qty|pcs?)\b|\b\p{L}\b|[\d.,/|\\()[\]{}*+°~^_-]+)/giu;

/**
 * نقطة ديال سطر كسمية محتملة.
 *
 * كنحسبو بالنقط عوض ما ناخدو أول سطر: OCR كيخرّج خربقة بحال "/ ze" ولا
 * "|| ||| |" من الخطوط ديال الكود بار، وهاد الخربقة كيبان ليها سطر عادي
 * حتى تقيسها. نقطة قاسحة كتحيّدها.
 */
function scoreNameLine(line: string, brand?: string): number {
  const letters = (line.match(/\p{L}/gu) ?? []).length;
  const compact = line.replace(/\s/g, "");
  if (!compact.length) return -100;

  // خربقة: حروف قليلة ولا أغلبية علامات.
  if (letters < 4) return -100;
  if (letters / compact.length < 0.55) return -100;
  if (JUNK_LINE.test(line.trim())) return -100;

  const words = line.trim().split(/\s+/).filter((w) => /\p{L}/u.test(w));
  if (words.length === 0) return -100;
  // كلمة وحدة وقصيرة ماشي سمية ديال سلعة.
  if (words.length === 1 && letters < 6) return -100;

  /*
   * "O 5.1 Channel O PS4" فيه حروف وكلمات، ولكن ما فيه حتى سمية.
   * كنحيّدو الأرقام والوحدات وأسماء المنصّات والحروف الطايحة؛ اللي بقا
   * هو السمية الحقيقية. إلا ما بقا والو، هاد السطر مواصفات ماشي سمية.
   */
  const residue = line.replace(NOT_A_NAME_TOKEN, " ");
  if ((residue.match(/\p{L}/gu) ?? []).length < 4) return -100;

  /*
   * الخطوط ديال الكود بار نيتهم كيقراهم OCR بحال "|II| IIIl |Il I|I" —
   * حروف بصح، ولكن غير I و l معاودين. سمية حقيقية فيها تنويع ديال
   * الحروف؛ سطر ديال حرف ولا جوج معاودين هو الكود بار، ماشي سمية.
   */
  /*
   * "ZR mM ne nn Boe om" فيه حروف متنوعة وبزاف ديال "الكلمات"، ولكن حتى
   * وحدة ما هي كلمة. سمية حقيقية فيها على الأقل كلمة من 4 حروف فيها صوت.
   */
  const hasRealWord = (line.match(/\p{L}{4,}/gu) ?? []).some((w) =>
    /[aeiouyàâéèêîôû]/i.test(w)
  );
  if (!hasRealWord) return -100;

  const distinct = new Set(line.toLowerCase().match(/\p{L}/gu) ?? []).size;
  if (letters >= 6 && distinct <= 3) return -100;

  let score = 0;
  if (brand && new RegExp(brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(line)) score += 4;
  if (MODEL_KEYWORDS.test(line)) score += 3;
  if (words.length >= 2 && words.length <= 8) score += 2;
  if (/\b[A-Z][A-Za-z0-9-]{2,}\b/.test(line)) score += 1;
  if (SPEC_KEYWORDS.test(line)) score += 1;
  if (letters >= 10) score += 1;
  // سطر طويل بزاف راه جملة ديال تحذير، ماشي سمية.
  if (words.length > 10) score -= 4;

  return score;
}

/** أقل نقطة باش نقبلو سمية. تحت منها كنقولو "ما عرفناهاش". */
const NAME_THRESHOLD = 4;

/**
 * قراية نص الكارطونة وتحويلو لمعلومات.
 *
 * كلشي كيتدار ف الناﭭيݣاتور، بلا حتى كليما وبلا حتى طلبة للخارج.
 * الكود بار كيجي من الديكودير الحقيقي (`barcode-image.ts`) — هنا كنقراوه
 * من النص غير كاحتياط ملي الخطوط ما تفكّاتش والرقم مكتوب تحتهم.
 */
export function parseBoxOcrText(rawText: string, knownBarcode?: string): ParsedBoxInfo {
  const clean = rawText.replace(/\r/g, "\n").trim();
  const lines = clean
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length >= 3);

  const notes: BoxNote[] = [];
  const platforms = platformsIn(clean);
  const compat = isCompatibilityList(clean, platforms);

  const brand = detectBrand(clean, compat);
  const type = detectType(clean, compat);

  const barcode =
    knownBarcode ||
    matchFirst(clean, [
      /(?:EAN|UPC|BARCODE|GTIN)\s*[:#-]?\s*(\d{8,14})/i,
      /\b(\d{13})\b/,
      /\b(\d{12})\b/,
    ]);

  const serialNumber = matchFirst(clean, [
    /(?:IMEI(?:\s*1)?)\s*[:#-]?\s*(\d{15})/i,
    /(?:S\/N|SN|Serial(?:\s*No\.?)?)\s*[:#-]?\s*([A-Z0-9-]{6,20})/i,
  ]);

  const processor = matchFirst(clean, [
    /((?:Intel\s*)?Core\s*(?:Ultra\s*[579]|i[3579])(?:[-\s]\d{4,5}[A-Z]{0,2})?)/i,
    /((?:AMD\s*)?Ryzen\s*[3579](?:\s*\d{4}[A-Z]{0,2})?)/i,
    /(Apple\s*M[1-4](?:\s*(?:Pro|Max|Ultra))?)/i,
    /(Snapdragon\s*\d+(?:\s*Gen\s*\d)?)/i,
    /(Intel\s*(?:Celeron|Pentium|N\d{3,4}))/i,
  ]);

  /*
   * الترتيب هنا مهم. "8GB DDR4 RAM 512GB SSD" — إلا قلّبنا أول على
   * "RAM" ومن بعدها رقم، غادي ناخدو 512 ديال الديسك ونحسبوها راما.
   * سو: الرقم اللي حداه DDR لوّل، ومن بعد الرقم اللي قبل كلمة RAM،
   * وف الأخير "RAM: 8GB" بعلامة صريحة.
   */
  const ram = matchFirst(clean, [
    /\b((?:2|4|6|8|12|16|24|32|64)\s*(?:GB|Go)\s*(?:DDR[45X]?|LPDDR[45X]?))\b/i,
    /\b((?:4|8|12|16|24|32|64)\s*(?:GB|Go))\s*(?:RAM|Memory|Mémoire)\b/i,
    /(?:RAM|Memory|Mémoire)\s*[:#=-]\s*(\d{1,3}\s*(?:GB|Go)(?:\s*DDR[45X]?)?)/i,
  ]);

  const storage = matchFirst(clean, [
    /(?:SSD|Storage|Stockage|HDD|ROM|Disque)\s*[:#-]?\s*(\d{1,4}\s*(?:GB|Go|TB|To)(?:\s*(?:NVMe|M\.2|PCIe|SSD))?)/i,
    /\b((?:128|256|512)\s*(?:GB|Go)\s*(?:SSD|NVMe|UFS)?|[124]\s*(?:TB|To)\s*(?:SSD|NVMe|HDD)?)\b/i,
  ]);

  const gpu = matchFirst(clean, [
    /((?:NVIDIA\s*)?(?:GeForce\s*)?(?:RTX|GTX)\s*\d{4}(?:\s*(?:Ti|Super))?(?:\s*\d+G[Bo])?)/i,
    /((?:AMD\s*)?Radeon\s*(?:RX\s*\d{4}[A-Z]*|Graphics))/i,
    /(Intel\s*(?:Iris\s*Xe|UHD|Arc)\s*Graphics?)/i,
  ]);

  const screenSize = matchFirst(clean, [
    /\b(1[1-7](?:[.,]\d)?\s*(?:"|''|pouces|inch|in))\b/i,
    /\b(2[1-9](?:[.,]\d)?\s*(?:"|''|pouces|inch))\b/i,
    /\b([56][.,]\d\s*(?:"|''|pouces|inch))\b/i,
  ]);

  const resolution = matchFirst(clean, [
    /(\d{3,4}\s*[x×]\s*\d{3,4}(?:\s*\d{2,3}\s*Hz)?)/i,
    /\b(Full\s*HD|FHD|QHD|WUXGA|4K\s*UHD|OLED(?:\s*\d{2,3}Hz)?|144\s*Hz|120\s*Hz)\b/i,
  ]);

  const os = matchFirst(clean, [
    /(Windows\s*1[01](?:\s*(?:Pro|Home|Famille))?)/i,
    /\b(macOS|FreeDOS|DOS|Ubuntu|Linux|Android\s*\d*|iOS\s*\d*)\b/i,
  ]);

  const color = matchFirst(clean, [
    /(?:Color|Couleur|Colou?r)\s*[:#-]?\s*([A-Za-zÀ-ÿ\s]{3,20})/i,
    /\b(Black|Noir|Silver|Argent|Grey|Gray|Gris|Blue|Bleu|White|Blanc|Graphite|Midnight|Titanium)\b/i,
  ]);

  const connectivity = matchFirst(clean, [
    /(Wi-?Fi\s*[567]E?(?:\s*\+\s*Bluetooth(?:\s*[\d.]+)?)?)/i,
    /(Bluetooth\s*[\d.]+|USB-?C|5G)/i,
  ]);

  /*
   * "PS4 / PS5 / PC" ماشي ماركة وماشي نوع — هي **التوافق**، وهادي
   * معلومة مفيدة بحالها: كتدخل ف خانة التوافق ديال السلعة.
   */
  const isCompat = compat || type === "accessory";
  const compatibility = isCompat && platforms.length ? platforms.join(" / ") : undefined;
  if (compatibility) notes.push("compat-not-brand");

  // السمية: أحسن سطر، وإلا والو.
  let name: string | undefined;
  let best = { line: "", score: NAME_THRESHOLD - 1 };
  for (const line of lines) {
    const s = scoreNameLine(line, brand);
    if (s > best.score) best = { line, score: s };
  }
  if (best.line) {
    const parts = [best.line];
    for (const extra of [processor, ram, storage]) {
      if (!extra) continue;
      const low = extra.toLowerCase();
      // ماشي غير ف السطر — حتى ف اللي زدنا قبيلة، باش ما نعاودوش "512GB".
      if (parts.some((p) => p.toLowerCase().includes(low))) continue;
      parts.push(extra);
    }
    name = parts.join(" — ").slice(0, 120);
  } else {
    notes.push("no-name");
  }

  if (!brand) notes.push("no-brand");
  if (!brand && !name) notes.push("generic-box");
  if (clean.replace(/\s/g, "").length < 25) notes.push("little-text");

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
      compatibility,
    },
    notes,
    rawText: clean,
  };
}
