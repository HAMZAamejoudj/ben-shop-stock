/**
 * طلوع تصاور السلعة لسوبابيز ستوراج.
 *
 * التصويرة كتضغط ف البراوزر قبل، ومن بعد كتطلع ف جوج نسخ:
 * الكبيرة للصفحة ديال السلعة، والصغيرة للكاردات. ف الباز كنسجلو
 * غير الروابط — التصويرة راسها عمرها ما كتدخل للباز.
 */

import { createClient } from "@/lib/supabase/client";
import { compressImage, formatBytes } from "@/lib/images";

const BUCKET = "products";

export interface UploadedImage {
  url: string;
  thumbUrl: string;
  originalBytes: number;
  storedBytes: number;
}

/**
 * الروابط الوحيدين اللي مسموح ليهم يدخلو للباز. أي حاجة أخرى —
 * blob: ولا data: — معناها التصويرة ما طلعاتش، وإلا سجلناها غادي
 * تضيع ملي يتسد البراوزر، ولا غادي تعمر الباز بالـ base64.
 */
export function isStoredImageUrl(url: string): boolean {
  return /^https:\/\//i.test(url);
}

/** كترجع الرابط ديال النسخة الصغيرة إلا كانت، وإلا الكبيرة. */
export function thumbOf(url: string): string {
  if (!isStoredImageUrl(url)) return url;
  return url.replace(/(\.[a-z0-9]+)$/i, "-thumb$1");
}

export async function uploadProductImage(
  source: Blob
): Promise<UploadedImage> {
  const { full, thumb, originalBytes } = await compressImage(source);

  const supabase = createClient();
  const ext = full.type === "image/webp" ? "webp" : "jpg";
  const base = `shop/${crypto.randomUUID()}`;
  const fullPath = `${base}.${ext}`;
  const thumbPath = `${base}-thumb.${ext}`;

  const [fullRes, thumbRes] = await Promise.all([
    supabase.storage
      .from(BUCKET)
      .upload(fullPath, full, { contentType: full.type, upsert: false }),
    supabase.storage
      .from(BUCKET)
      .upload(thumbPath, thumb, { contentType: thumb.type, upsert: false }),
  ]);

  const failure = fullRes.error ?? thumbRes.error;
  if (failure) {
    // إلا طلعات وحدة وطاحت الأخرى، كنمسحو اللي طلعات باش ما
    // تبقاش ضايعة ف الستوراج كتاكل الإسباس بلا فايدة.
    const orphans = [
      fullRes.error ? null : fullPath,
      thumbRes.error ? null : thumbPath,
    ].filter((p): p is string => p !== null);
    if (orphans.length > 0) {
      await supabase.storage.from(BUCKET).remove(orphans);
    }
    throw new Error(failure.message);
  }

  const urlOf = (path: string) =>
    supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;

  return {
    url: urlOf(fullPath),
    thumbUrl: urlOf(thumbPath),
    originalBytes,
    storedBytes: full.size + thumb.size,
  };
}

export { formatBytes };
