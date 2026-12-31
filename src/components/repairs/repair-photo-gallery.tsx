"use client";

/**
 * تصاور الجهاز ف دوسي الريباراسيون.
 *
 * علاش كينة: ملي كيجي الكليان بجهاز مهرّس، كتصوّرو قبل ما تحبسو.
 * إلا تناقشتو من بعد على خدشة ولا شاشة، التصويرة ديال النهار اللي
 * وصل فيها هي اللي كتحسم.
 *
 * التصويرة كتضغط ف الماشينة ديالك قبل ما تطلع: 7 ميݣا كتولي شي 100
 * كيلو. والروابط موقّعين وكيساليو — ما كاين حتى تصويرة ديال جهاز
 * ديال كليان كتبقى مفتوحة للعموم.
 */

import * as React from "react";
import { Camera, ImagePlus, Loader2, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useLocale } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import {
  uploadRepairPhoto,
  fetchRepairPhotos,
  deleteRepairPhoto,
  formatBytes,
  type RepairPhotoView,
} from "@/lib/data/repair-photos";

interface RepairPhotoGalleryProps {
  repairId: string;
  /** ف صفحة الدوسي كيقدر يزيد؛ ف الطبع لا. */
  readOnly?: boolean;
}

export function RepairPhotoGallery({
  repairId,
  readOnly = false,
}: RepairPhotoGalleryProps) {
  const { t } = useLocale();
  const [photos, setPhotos] = React.useState<RepairPhotoView[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [busy, setBusy] = React.useState(false);
  const [zoomed, setZoomed] = React.useState<RepairPhotoView | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const reload = React.useCallback(async () => {
    try {
      setPhotos(await fetchRepairPhotos(repairId));
    } catch (error) {
      console.error("repair photos", error);
      toast.error(t("Photos indisponibles.", "ما قدرناش نجيبو التصاور."));
    } finally {
      setLoading(false);
    }
  }, [repairId, t]);

  React.useEffect(() => {
    // alive: إلا خرج المستعمل من الصفحة قبل ما يجي الجواب، ما
    // نكتبوش ف ستايت ديال كومبوزان مامتش كاين.
    let alive = true;

    fetchRepairPhotos(repairId)
      .then((rows) => {
        if (alive) setPhotos(rows);
      })
      .catch((error) => {
        console.error("repair photos", error);
        if (alive) {
          toast.error(t("Photos indisponibles.", "ما قدرناش نجيبو التصاور."));
        }
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [repairId, t]);

  const addFiles = async (files: File[]) => {
    setBusy(true);
    let before = 0;
    let after = 0;
    let saved = 0;

    for (const file of files) {
      try {
        const r = await uploadRepairPhoto(repairId, file);
        before += r.originalBytes;
        after += r.storedBytes;
        saved += 1;
      } catch (error) {
        console.error("repair photo upload", error);
        toast.error(
          t(
            `${file.name} n'a pas pu être envoyée.`,
            `${file.name} ما قدراتش تطلع.`
          )
        );
      }
    }

    setBusy(false);
    if (saved > 0) {
      await reload();
      toast.success(
        t(
          `${saved} photo(s) — ${formatBytes(before)} compressés en ${formatBytes(after)}.`,
          `${saved} ديال التصاور — من ${formatBytes(before)} ل ${formatBytes(after)}.`
        )
      );
    }
  };

  const handlePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (picked.length > 0) void addFiles(picked);
  };

  const handleDelete = async (photo: RepairPhotoView) => {
    try {
      await deleteRepairPhoto(photo);
      setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
      toast.success(t("Photo supprimée.", "التصويرة تمسحات."));
    } catch (error) {
      console.error("repair photo delete", error);
      toast.error(t("Suppression impossible.", "ما تمسحاتش. عاود جرّب."));
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-bold text-[#111B35] flex items-center gap-2">
          <Camera className="h-4 w-4 text-[#155DFC]" />
          <span className="whitespace-nowrap">
            {t("Photos du matériel", "تصاور الجهاز")}
          </span>
          {photos.length > 0 && (
            <span className="text-xs font-normal text-slate-500 tabular-nums">
              ({photos.length})
            </span>
          )}
        </h3>

        {!readOnly && (
          <>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              capture="environment"
              multiple
              className="hidden"
              onChange={handlePick}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="gap-1.5 text-xs"
            >
              {busy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
              <span className="whitespace-nowrap">
                {busy ? t("Envoi…", "كيطلع…") : t("Ajouter", "زيد تصويرة")}
              </span>
            </Button>
          </>
        )}
      </div>

      {loading ? (
        <div className="h-24 rounded-xl bg-slate-50 animate-pulse" />
      ) : photos.length === 0 ? (
        <p className="text-xs text-slate-500 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-3 py-6 text-center">
          {t(
            "Aucune photo. Photographiez l'appareil à l'accueil.",
            "ما كاين حتى تصويرة. صوّر الجهاز ملي كيوصل — كتوليك دليل."
          )}
        </p>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
            >
              {photo.thumbUrl || photo.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={(photo.thumbUrl ?? photo.url) as string}
                  alt={photo.caption ?? t("Photo du matériel", "تصويرة الجهاز")}
                  className="absolute inset-0 h-full w-full object-cover cursor-zoom-in"
                  onClick={() => setZoomed(photo)}
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[10px] text-slate-400 px-1 text-center">
                  {t("Indisponible", "ما بانتش")}
                </div>
              )}

              {!readOnly && (
                <button
                  type="button"
                  onClick={() => void handleDelete(photo)}
                  aria-label={t("Supprimer la photo", "مسح التصويرة")}
                  className="absolute top-1 end-1 rounded-lg bg-white/90 p-1 text-red-600 opacity-0 transition group-hover:opacity-100 focus:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {zoomed?.url && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setZoomed(null)}
        >
          <button
            type="button"
            aria-label={t("Fermer", "سد")}
            className="absolute top-4 end-4 rounded-full bg-white/90 p-2"
            onClick={() => setZoomed(null)}
          >
            <X className="h-4 w-4" />
          </button>
          <div className="relative h-full w-full max-w-3xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={zoomed.url}
              alt={zoomed.caption ?? t("Photo du matériel", "تصويرة الجهاز")}
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
