/**
 * ضغط التصاور ف البراوزر، قبل ما تطلع لسوبابيز.
 *
 * التليفون كيصوّر ب 2 ولا 4 ميݣا للتصويرة. 125 تصويرة بحال هاديك
 * كيعمرو الباز المجانية كاملة. هنا كنصغّرو التصويرة وكنحوّلوها لـ
 * WebP حتى توصل تحت 100 كيلو، وكنصاوبو معاها وحدة صغيرة للكاردات.
 *
 * كلشي كيوقع ف الماشينة ديال المستعمل — ما كاين حتى سيرفر ف الوسط.
 */

/** الحد ديال التصويرة الكبيرة: 1000 بيكسل، 100 كيلو. */
const FULL_MAX_PX = 1000;
const FULL_MAX_BYTES = 100 * 1024;

/** الصغيرة اللي كتبان ف الكاردات: 300 بيكسل، 25 كيلو. */
const THUMB_MAX_PX = 300;
const THUMB_MAX_BYTES = 25 * 1024;

/** كنهبطو ف الجودة شوية بشوية حتى نوصلو للحد. */
const QUALITY_STEPS = [0.82, 0.72, 0.62, 0.52, 0.42, 0.34, 0.26];

export interface CompressedImage {
  /** للصفحة ديال السلعة. */
  full: Blob;
  /** للكاردات وللّيستة. */
  thumb: Blob;
  /** باش نوريو للمستعمل شحال ربح. */
  originalBytes: number;
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * كترسم التصويرة ف حجم مصغّر وكتكوديها، وكتعاود بجودة أقل حتى
 * توصل تحت الحد. إلا بقات كبيرة حتى ف أقل جودة، كتصغّر الأبعاد
 * وكتعاود من اللول.
 */
async function encodeUnder(
  bitmap: ImageBitmap,
  maxPx: number,
  maxBytes: number
): Promise<Blob> {
  // WebP كيعطي حجم أقل بكثير من JPEG ف نفس الجودة. إلا كان
  // البراوزر قديم وما كيعرفوش، كنرجعو لـ JPEG.
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("ما قدرناش نفتحو canvas باش نضغطو التصويرة.");

  let best: Blob | null = null;

  for (let px = maxPx; px >= 160; px = Math.round(px * 0.75)) {
    const scale = Math.min(1, px / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));

    // خلفية بيضا: التصاور اللي فيهم الشفافية كيوليو كحلين ف JPEG.
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    for (const quality of QUALITY_STEPS) {
      let blob = await canvasToBlob(canvas, "image/webp", quality);
      if (!blob || blob.type !== "image/webp") {
        blob = await canvasToBlob(canvas, "image/jpeg", quality);
      }
      if (!blob) continue;
      if (!best || blob.size < best.size) best = blob;
      if (blob.size <= maxBytes) return blob;
    }
  }

  if (!best) throw new Error("ما قدرناش نضغطو هاد التصويرة.");
  return best;
}

/**
 * كتاخد التصويرة كيفما جات من التليفون ولا من الكاميرا وكترجع
 * جوج نسخ مضغوطين.
 */
export async function compressImage(source: Blob): Promise<CompressedImage> {
  // from-image: التليفون كيسجل الدوران ف EXIF بدل ما يدير التصويرة.
  // بلا هادي، التصاور ديال التليفون كيبانو مقلوبين على جنب.
  const bitmap = await createImageBitmap(source, {
    imageOrientation: "from-image",
  });

  try {
    const [full, thumb] = await Promise.all([
      encodeUnder(bitmap, FULL_MAX_PX, FULL_MAX_BYTES),
      encodeUnder(bitmap, THUMB_MAX_PX, THUMB_MAX_BYTES),
    ]);
    return { full, thumb, originalBytes: source.size };
  } finally {
    bitmap.close();
  }
}

/** باش نكتبو "3.2 Mo ← 74 Ko" للمستعمل. */
export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} Mo`;
  return `${Math.round(bytes / 1024)} Ko`;
}
