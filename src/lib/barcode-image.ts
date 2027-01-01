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
  /**
   * واش جوج قرايات مستقلين ولا كثر عطاو نفس الرقم.
   * شيك ديجي وحدو ما كافيش: قراية غالطة فيها جوج أرقام مبدلين دازت منو
   * (6955400008351 عوض 6955409008352). غير هادي كتسمح نقولو "محقّق".
   */
  confirmed: boolean;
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

/** قصّة من التصويرة (نسب من 0 حتى 1) بعرض معيّن. */
interface View {
  /** الجزء من العرض والطول اللي كنقصّو */
  fw: number;
  fh: number;
  /** فين كتبدا القصّة طوليا: 0 = الفوق، 1 = التحت */
  oy: number;
  /** العرض ديال الصورة اللي غادي نفكّوها، بالبيكسل */
  width: number;
  rotate?: boolean;
}

/**
 * القصّات اللي كنجرّبو.
 *
 * الكود بار ف تصويرة ديال تيليفون كيكون صغير، وقراية وحدة على التصويرة
 * كاملة تقدر تغلط ف رقم. قصّ شرائط أفقية وتكبيرها بأحجام مختلفة كيعطي
 * عشرات القرايات المستقلين، والصحيح هو اللي كيتعاود.
 */
const VIEWS: View[] = (() => {
  const views: View[] = [];
  for (const width of [1440, 1080, 1800]) {
    views.push({ fw: 1, fh: 1, oy: 0, width });
    for (const f of [0.8, 0.6]) {
      for (const oy of [0.5, 0.75, 0.25, 1, 0]) {
        views.push({ fw: f, fh: f / 2, oy, width: Math.round(width * f) });
      }
    }
  }
  views.push({ fw: 1, fh: 1, oy: 0, width: 1440, rotate: true });
  views.push({ fw: 1, fh: 1, oy: 0, width: 1080, rotate: true });
  return views;
})();

function renderView(img: HTMLImageElement, v: View): HTMLCanvasElement | null {
  const sw = Math.round(img.naturalWidth * v.fw);
  const sh = Math.round(img.naturalHeight * v.fh);
  if (!sw || !sh) return null;
  const sx = Math.round((img.naturalWidth - sw) / 2);
  const sy = Math.round((img.naturalHeight - sh) * v.oy);
  const dw = v.width;
  const dh = Math.round((sh * dw) / sw);

  const canvas = document.createElement("canvas");
  canvas.width = v.rotate ? dh : dw;
  canvas.height = v.rotate ? dw : dh;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.imageSmoothingQuality = "high";
  if (v.rotate) {
    ctx.translate(dh / 2, dw / 2);
    ctx.rotate(Math.PI / 2);
    ctx.translate(-dw / 2, -dh / 2);
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
  return canvas;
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

type Read = { value: string; format: string };
type Reader = (canvas: HTMLCanvasElement) => Promise<Read | null>;

/** الديكودير ديال الناﭭيݣاتور (أندرويد، وشوية ديال الديسكتوب). */
function nativeReader(): Reader | null {
  const Ctor = (globalThis as unknown as { BarcodeDetector?: BarcodeDetectorCtor })
    .BarcodeDetector;
  if (!Ctor) return null;
  let detector: BarcodeDetectorLike;
  try {
    detector = new Ctor({ formats: FORMATS });
  } catch {
    detector = new Ctor();
  }
  return async (canvas) => {
    try {
      const [hit] = await detector.detect(canvas);
      const value = hit?.rawValue.trim();
      return value ? { value, format: (hit.format ?? "unknown").toUpperCase() } : null;
    } catch {
      return null;
    }
  };
}

async function zxingReader(): Promise<Reader | null> {
  try {
    const z = await import("@zxing/library");
    const hints = new Map();
    hints.set(z.DecodeHintType.POSSIBLE_FORMATS, [
      z.BarcodeFormat.EAN_13,
      z.BarcodeFormat.EAN_8,
      z.BarcodeFormat.UPC_A,
      z.BarcodeFormat.UPC_E,
      z.BarcodeFormat.CODE_128,
      z.BarcodeFormat.CODE_39,
      z.BarcodeFormat.ITF,
      z.BarcodeFormat.CODABAR,
      z.BarcodeFormat.QR_CODE,
    ]);
    // TRY_HARDER كيخلّي ZXing يقلّب بالمهل — غير هنا، حيت التصويرة واقفة.
    hints.set(z.DecodeHintType.TRY_HARDER, true);
    const reader = new z.MultiFormatReader();
    reader.setHints(hints);

    return async (canvas) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const grey = new Uint8ClampedArray(width * height);
      for (let i = 0, j = 0; i < grey.length; i++, j += 4) {
        grey[i] = (data[j] * 77 + data[j + 1] * 150 + data[j + 2] * 29) >> 8;
      }
      const source = new z.RGBLuminanceSource(grey, width, height);
      for (const Binarizer of [z.HybridBinarizer, z.GlobalHistogramBinarizer]) {
        try {
          const result = reader.decode(new z.BinaryBitmap(new Binarizer(source)));
          const value = result.getText().trim();
          if (value) {
            return {
              value,
              format: String(z.BarcodeFormat[result.getBarcodeFormat()] ?? "unknown"),
            };
          }
        } catch {
          // ما لقا والو بهاد الطريقة؛ نجرّبو الأخرى.
        }
      }
      return null;
    };
  } catch {
    return null;
  }
}

/** قراية كود بار رقمية ما كتقبلش إلا كان شيك ديجي ديالها خايب. */
function plausible(read: Read): boolean {
  if (!/^(EAN|UPC)/.test(read.format)) return true;
  // UPC_E مضغوط، والشيك ديجي ديالو ما كيتحسبش على الرقم كيف ما هو.
  if (read.format === "UPC_E") return true;
  return gtinChecksumValid(read.value);
}

/** شحال من قراية متافقة كافية باش نوقفو. */
const ENOUGH_VOTES = 3;

/**
 * كيفكّ الكود بار من تصويرة. كيرجع null إلا ما كان حتى كود مقروء.
 *
 * ما كنثيقوش ف أول قراية: كنجمعو الأصوات من بزاف ديال القصّات والأحجام،
 * وكيربح الرقم اللي تعاود كثر. `confirmed` كتكون صحيحة غير إلا تعاود.
 */
export async function decodeBarcodeFromImage(
  dataUrl: string
): Promise<DecodedBarcode | null> {
  let img: HTMLImageElement;
  try {
    img = await loadImage(dataUrl);
  } catch {
    return null;
  }

  const readers = [nativeReader(), await zxingReader()].filter(
    (r): r is Reader => r !== null
  );
  const votes = new Map<string, { count: number; format: string }>();

  const ranked = () => [...votes.entries()].sort((a, b) => b[1].count - a[1].count);

  for (const view of VIEWS) {
    const canvas = renderView(img, view);
    if (!canvas) continue;
    for (const read of readers) {
      const hit = await read(canvas);
      if (!hit || !plausible(hit)) continue;
      const entry = votes.get(hit.value) ?? { count: 0, format: hit.format };
      entry.count += 1;
      votes.set(hit.value, entry);
    }
    const [first, second] = ranked();
    if (first && first[1].count >= ENOUGH_VOTES + (second?.[1].count ?? 0)) break;
    // الديكودير كيخدم ف نفس الخيط ديال الواجهة: نخلّيو الشاشة تتنفس.
    await new Promise((r) => setTimeout(r, 0));
  }

  const [first, second] = ranked();
  if (!first) return null;
  const [value, { count, format }] = first;
  return {
    value,
    format,
    checksumValid: gtinChecksumValid(value),
    confirmed: count >= 2 && count > (second?.[1].count ?? 0),
    origin: gs1Origin(value),
  };
}
