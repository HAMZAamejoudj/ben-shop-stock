/**
 * تصاور الجهاز المكسّر: الضغط، الطلوع، والعرض.
 *
 * نفس الضغط ديال السلعة — التصويرة ديال التليفون كتخرج تحت 100
 * كيلو قبل ما تطلع. ولكن كاين فرق واحد مهم: البوكي ديال
 * الريباراسيون **خاص**، ماشي عمومي.
 *
 * وعلاش: هادو تصاور ديال الأجهزة ديال الكليان، وفيهم شنو كيبان —
 * الشاشة مهرّسة، شنو كاين ف الجهاز. تصويرة ديال السلعة كيشوفها
 * الكل؛ هادي لا. فما كاين حتى رابط ثابت: كل مرة كنطلبو من سوبابيز
 * رابط موقّع كيسالي من بعد ساعة.
 */

import { createClient } from "@/lib/supabase/client";
import { compressImage, formatBytes } from "@/lib/images";

const BUCKET = "repairs";

/** الرابط الموقّع كيسالي من بعد ساعة. كافي لجلسة خدمة. */
const SIGNED_URL_SECONDS = 60 * 60;

export interface RepairPhoto {
  id: string;
  repairId: string;
  storagePath: string;
  thumbPath: string | null;
  caption: string | null;
  takenAt: string;
}

/** تصويرة مع الروابط ديالها، واجدة للعرض. */
export interface RepairPhotoView extends RepairPhoto {
  url: string | null;
  thumbUrl: string | null;
}

interface PhotoRow {
  id: string;
  repair_id: string;
  storage_path: string;
  thumb_path: string | null;
  caption: string | null;
  taken_at: string;
}

function toPhoto(row: PhotoRow): RepairPhoto {
  return {
    id: row.id,
    repairId: row.repair_id,
    storagePath: row.storage_path,
    thumbPath: row.thumb_path,
    caption: row.caption,
    takenAt: row.taken_at,
  };
}

export interface UploadedRepairPhoto {
  photo: RepairPhoto;
  originalBytes: number;
  storedBytes: number;
}

/**
 * كتضغط التصويرة، كتطلعها للبوكي الخاص، وكتسجل الصف.
 *
 * الترتيب مقصود: الستوراج اللول ومن بعد الباز. إلا طاح الصف،
 * كنمسحو اللي طلع — وإلا تبقى تصاور ف الستوراج محتى واحد ما
 * كيعرف بيهم وكياكلو الإسباس بلا فايدة.
 */
export async function uploadRepairPhoto(
  repairId: string,
  source: Blob,
  caption?: string
): Promise<UploadedRepairPhoto> {
  const { full, thumb, originalBytes } = await compressImage(source);

  const supabase = createClient();
  const ext = full.type === "image/webp" ? "webp" : "jpg";
  const base = `${repairId}/${crypto.randomUUID()}`;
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

  const uploadFailure = fullRes.error ?? thumbRes.error;
  if (uploadFailure) {
    const landed = [
      fullRes.error ? null : fullPath,
      thumbRes.error ? null : thumbPath,
    ].filter((p): p is string => p !== null);
    if (landed.length > 0) {
      await supabase.storage.from(BUCKET).remove(landed);
    }
    throw new Error(uploadFailure.message);
  }

  const { data, error } = await supabase
    .from("repair_photos")
    .insert({
      repair_id: repairId,
      storage_path: fullPath,
      thumb_path: thumbPath,
      caption: caption ?? null,
    })
    .select("id, repair_id, storage_path, thumb_path, caption, taken_at")
    .single();

  if (error || !data) {
    await supabase.storage.from(BUCKET).remove([fullPath, thumbPath]);
    throw new Error(error?.message ?? "ما تسجلاتش التصويرة.");
  }

  return {
    photo: toPhoto(data as PhotoRow),
    originalBytes,
    storedBytes: full.size + thumb.size,
  };
}

/**
 * كتجيب الروابط الموقّعة لمجموعة ديال المسارات دفعة وحدة.
 * طلب واحد بدل واحد لكل تصويرة.
 */
async function signPaths(paths: string[]): Promise<Map<string, string>> {
  const signed = new Map<string, string>();
  if (paths.length === 0) return signed;

  const supabase = createClient();
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrls(paths, SIGNED_URL_SECONDS);

  if (error || !data) return signed;

  for (const entry of data) {
    if (entry.signedUrl && entry.path) signed.set(entry.path, entry.signedUrl);
  }
  return signed;
}

/** تصاور ريباراسيون وحدة، واجدين للعرض. */
export async function fetchRepairPhotos(
  repairId: string
): Promise<RepairPhotoView[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("repair_photos")
    .select("id, repair_id, storage_path, thumb_path, caption, taken_at")
    .eq("repair_id", repairId)
    .order("taken_at", { ascending: true });

  if (error) throw new Error(error.message);

  const photos = (data as PhotoRow[]).map(toPhoto);
  const signed = await signPaths(
    photos.flatMap((p) => (p.thumbPath ? [p.storagePath, p.thumbPath] : [p.storagePath]))
  );

  return photos.map((p) => ({
    ...p,
    url: signed.get(p.storagePath) ?? null,
    thumbUrl: p.thumbPath ? signed.get(p.thumbPath) ?? null : null,
  }));
}

/** كتمسح التصويرة من الباز ومن الستوراج بجوج. */
export async function deleteRepairPhoto(photo: RepairPhoto): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase
    .from("repair_photos")
    .delete()
    .eq("id", photo.id);
  if (error) throw new Error(error.message);

  const paths = [photo.storagePath, photo.thumbPath].filter(
    (p): p is string => Boolean(p)
  );
  await supabase.storage.from(BUCKET).remove(paths);
}

export { formatBytes };
