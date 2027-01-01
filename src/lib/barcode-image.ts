"use client";

/**
 * قراية الكود بار من تصويرة واقفة (ماشي من فيديو).
 *
 * علاش هاد الفايل كاين: السكان ديال الكارطونة كان غير كيدير OCR — يعني
 * كيقرا الكتابة. والكود بار ماشي كتابة، راه خطوط. OCR عمرو ما غادي يقراه.
 * هنا كنفكّو الخطوط بصح، بنفس الديكودير اللي كيخدم ف الكاميرا.
 *
 * تصويرة ديال تيليفون نادرا ما تتفكّ من أول مرة: الكود بار كيكون صغير
 * ف وسط التصويرة، ولا مايل، ولا الضو ضعيف. سو كنعاودو شي مرات على
 * نسخ مكبّرة ومبيّضة ومدوّرة حتى يتفكّ ولا نسالّيو.
 */

export interface DecodedBarcode {
  /** الرقم كيف ما هو */
  value: string;
  /** EAN_13 / UPC_A / CODE_128 ... */
  format: string;
  /** واش شيك ديجي ديال EAN/UPC مزيان (كيبيّن بلي ما كاينش غلط ف القراية) */
  checksumValid: boolean;
  /** البلاد اللي سجّلات هاد الكود بار عند GS1 — ماشي بالضرورة بلاد الصنع */
  origin?: string;
}

/* ------------------------------------------------------------------ */
/* شيك ديجي                                                            */
/* ------------------------------------------------------------------ */

/**
 * الرقم الأخير ف EAN-13 / EAN-8 / UPC-A هو شيك ديجي محسوب من اللي قبلو.
 * إلا تافق، راه القراية صحيحة بنسبة عالية بزاف.
 */
export function gtinChecksumValid(code: string): boolean {
  if (!/^\d+$/.test(code)) return false;
  if (![8, 12, 13, 14].includes(code.length)) return false;

  const digits = code.split("").map(Number);
  const check = digits.pop() as number;

  // من اليمين للّيسر: 3, 1, 3, 1 ...
  let sum = 0;
  for (let i = digits.length - 1, w = 3; i >= 0; i--, w = w === 3 ? 1 : 3) {
    sum += digits[i] * w;
  }
  return (10 - (sum % 10)) % 10 === check;
}

/* ------------------------------------------------------------------ */
/* بلاد التسجيل (GS1 prefix)                                           */
/* ------------------------------------------------------------------ */

const GS1_RANGES: Array<[number, number, string]> = [
  [0, 19, "أمريكا / كندا"],
  [20, 29, "كود داخلي ديال محل (ماشي كود عالمي)"],
  [30, 39, "أمريكا"],
  [40, 49, "كود داخلي ديال محل (ماشي كود عالمي)"],
  [50, 59, "قسيمة / كوبون"],
  [60, 139, "أمريكا / كندا"],
  [200, 299, "كود داخلي ديال محل (ماشي كود عالمي)"],
  [300, 379, "فرنسا"],
  [380, 380, "بلغاريا"],
  [383, 383, "سلوفينيا"],
  [385, 385, "كرواتيا"],
  [387, 387, "البوسنة"],
  [400, 440, "ألمانيا"],
  [450, 459, "اليابان"],
  [460, 469, "روسيا"],
  [471, 471, "تايوان"],
  [474, 474, "إستونيا"],
  [480, 480, "الفيليبين"],
  [489, 489, "هونغ كونغ"],
  [490, 499, "اليابان"],
  [500, 509, "بريطانيا"],
  [520, 521, "اليونان"],
  [528, 528, "لبنان"],
  [529, 529, "قبرص"],
  [535, 535, "مالطا"],
  [539, 539, "إيرلندا"],
  [540, 549, "بلجيكا / لوكسمبورغ"],
  [560, 560, "البرتغال"],
  [569, 569, "آيسلندا"],
  [570, 579, "الدنمارك"],
  [590, 590, "بولونيا"],
  [594, 594, "رومانيا"],
  [599, 599, "المجر"],
  [600, 601, "جنوب إفريقيا"],
  [608, 608, "البحرين"],
  [609, 609, "موريس"],
  [611, 611, "المغرب"],
  [613, 613, "الجزائر"],
  [615, 615, "نيجيريا"],
  [616, 616, "كينيا"],
  [619, 619, "تونس"],
  [621, 621, "سوريا"],
  [622, 622, "مصر"],
  [624, 624, "ليبيا"],
  [625, 625, "الأردن"],
  [626, 626, "إيران"],
  [627, 627, "الكويت"],
  [628, 628, "السعودية"],
  [629, 629, "الإمارات"],
  [640, 649, "فنلندا"],
  [690, 699, "الصين"],
  [700, 709, "النرويج"],
  [729, 729, "إسرائيل"],
  [730, 739, "السويد"],
  [740, 745, "أمريكا الوسطى"],
  [750, 750, "المكسيك"],
  [754, 755, "كندا"],
  [759, 759, "فنزويلا"],
  [760, 769, "سويسرا"],
  [770, 771, "كولومبيا"],
  [773, 773, "أوروݣواي"],
  [775, 775, "بيرو"],
  [777, 777, "بوليفيا"],
  [778, 779, "الأرجنتين"],
  [780, 780, "تشيلي"],
  [784, 784, "باراݣواي"],
  [786, 786, "الإكوادور"],
  [789, 790, "البرازيل"],
  [800, 839, "إيطاليا"],
  [840, 849, "إسبانيا"],
  [850, 850, "كوبا"],
  [858, 858, "سلوفاكيا"],
  [859, 859, "التشيك"],
  [860, 860, "صربيا"],
  [867, 867, "كوريا الشمالية"],
  [868, 869, "تركيا"],
  [870, 879, "هولندا"],
  [880, 880, "كوريا الجنوبية"],
  [884, 884, "كمبوديا"],
  [885, 885, "تايلاند"],
  [888, 888, "سنغافورة"],
  [890, 890, "الهند"],
  [893, 893, "ﭬيتنام"],
  [896, 896, "الباكستان"],
  [899, 899, "إندونيسيا"],
  [900, 919, "النمسا"],
  [930, 939, "أستراليا"],
  [940, 949, "نيوزيلندا"],
  [955, 955, "ماليزيا"],
  [958, 958, "ماكاو"],
  [977, 977, "مجلة / دورية"],
  [978, 979, "كتاب (ISBN)"],
  [980, 980, "قسيمة استرجاع"],
];

/**
 * البلاد اللي سجّلات الكود بار عند GS1.
 *
 * انتبه: هادي بلاد الشركة اللي خدات الرقم، ماشي بالضرورة بلاد الصنع.
 * شركة مغربية تقدر تصنع ف الصين ويبقى الكود 611.
 */
export function gs1Origin(code: string): string | undefined {
  if (!/^\d{12,14}$/.test(code)) return undefined;
  const ean13 = code.length === 14 ? code.slice(1) : code.padStart(13, "0");
  const prefix = Number(ean13.slice(0, 3));
  for (const [lo, hi, name] of GS1_RANGES) {
    if (prefix >= lo && prefix <= hi) return name;
  }
  return undefined;
}

/* ------------------------------------------------------------------ */
/* تحضير التصويرة                                                      */
/* ------------------------------------------------------------------ */

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image load failed"));
    img.src = src;
  });
}

type Variant = { label: string; dataUrl: string };

/**
 * نسخ ديال نفس التصويرة باش نزيدو الشانس ديال القراية.
 *
 * جوج برك، وهادشي مقيس ماشي مخمّن. جرّبنا أربعة: الأصلية، مكبّرة،
 * مبيّضة بكونتراست، ومدوّرة. الـ binarizer ديال ZXing كيدبّر راسو ديجا
 * مع التصويرة الضلماء ولا الباهتة ولا الصغيرة — التكبير والكونتراست ما
 * ربحو حتى حالة، والكونتراست بعلاماتو الثابتة خسّر تصويرة ضلماء كانت
 * كتقرا بلاه. بقا غير الدوران، وهو وحدو اللي ربح حالة حقيقية:
 * كود بار مصوّر واقف عوض مّدود، ZXing ما كيلقاهش بوحدو.
 *
 * التصويرة المهزوزة (blur) ما كتقرا بحتى وحدة منهم — ملي الخطوط تمحاو
 * ما كاين حتى معالجة كتردّهم. علاش الدياﻻگ كيقول للمستعمل يعاود التصويرة
 * عوض ما يدوّر ف الحيط.
 */
async function buildVariants(dataUrl: string): Promise<Variant[]> {
  const out: Variant[] = [{ label: "original", dataUrl }];
  try {
    const img = await loadImage(dataUrl);
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!w || !h) return out;

    const canvas = document.createElement("canvas");
    canvas.width = h;
    canvas.height = w;
    const ctx = canvas.getContext("2d");
    if (!ctx) return out;
    ctx.translate(h / 2, w / 2);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(img, -w / 2, -h / 2);
    out.push({ label: "rotated", dataUrl: canvas.toDataURL("image/png") });
  } catch {
    // إلا ما قدرناش نحضّرو النسخة المدوّرة، نبقاو غير بالأصلية.
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* الديكودير                                                           */
/* ------------------------------------------------------------------ */

const FORMATS = [
  "ean_13",
  "ean_8",
  "upc_a",
  "upc_e",
  "code_128",
  "code_39",
  "itf",
  "codabar",
  "qr_code",
] as const;

interface DetectedBarcode {
  rawValue: string;
  format?: string;
}
interface BarcodeDetectorLike {
  detect: (source: CanvasImageSource) => Promise<DetectedBarcode[]>;
}
interface BarcodeDetectorCtor {
  new (options?: { formats?: readonly string[] }): BarcodeDetectorLike;
}

async function tryNative(dataUrl: string): Promise<DecodedBarcode | null> {
  const Ctor = (globalThis as unknown as { BarcodeDetector?: BarcodeDetectorCtor })
    .BarcodeDetector;
  if (!Ctor) return null;
  try {
    let detector: BarcodeDetectorLike;
    try {
      detector = new Ctor({ formats: FORMATS });
    } catch {
      detector = new Ctor();
    }
    const img = await loadImage(dataUrl);
    const codes = await detector.detect(img);
    if (!codes.length) return null;
    const value = codes[0].rawValue.trim();
    if (!value) return null;
    return {
      value,
      format: (codes[0].format ?? "unknown").toUpperCase(),
      checksumValid: gtinChecksumValid(value),
      origin: gs1Origin(value),
    };
  } catch {
    return null;
  }
}

async function tryZxing(dataUrl: string): Promise<DecodedBarcode | null> {
  try {
    const [{ BrowserMultiFormatReader }, { DecodeHintType, BarcodeFormat }] =
      await Promise.all([import("@zxing/browser"), import("@zxing/library")]);

    const hints = new Map();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [
      BarcodeFormat.EAN_13,
      BarcodeFormat.EAN_8,
      BarcodeFormat.UPC_A,
      BarcodeFormat.UPC_E,
      BarcodeFormat.CODE_128,
      BarcodeFormat.CODE_39,
      BarcodeFormat.ITF,
      BarcodeFormat.CODABAR,
      BarcodeFormat.QR_CODE,
    ]);
    // TRY_HARDER كيخلّي ZXing يقلّب بالمهل — غير هنا، حيت التصويرة واقفة.
    hints.set(DecodeHintType.TRY_HARDER, true);

    const reader = new BrowserMultiFormatReader(hints);
    const result = await reader.decodeFromImageUrl(dataUrl);
    const value = result.getText().trim();
    if (!value) return null;
    return {
      value,
      format: String(BarcodeFormat[result.getBarcodeFormat()] ?? "unknown"),
      checksumValid: gtinChecksumValid(value),
      origin: gs1Origin(value),
    };
  } catch {
    return null;
  }
}

/**
 * كيفكّ الكود بار من تصويرة. كيرجع null إلا ما كان حتى كود مقروء.
 *
 * كيجرّب الديكودير ديال الناﭭيݣاتور لوّل ملي كيكون (أندرويد كيفكّو ف
 * الكود الأصلي ديال الجهاز، بزربة)، ومن بعد ZXing. وكل واحد منهم كيتجرّب
 * على كل نسخة ديال التصويرة حتى يلقى.
 */
export async function decodeBarcodeFromImage(
  dataUrl: string
): Promise<DecodedBarcode | null> {
  const variants = await buildVariants(dataUrl);

  for (const v of variants) {
    const hit = await tryNative(v.dataUrl);
    if (hit) return hit;
  }
  for (const v of variants) {
    const hit = await tryZxing(v.dataUrl);
    if (hit) return hit;
  }
  return null;
}
