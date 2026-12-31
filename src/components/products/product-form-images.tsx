"use client";

import * as React from "react";
import { Upload, X, Camera, Image as ImageIcon, Star, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ProductCameraCaptureDialog } from "./product-camera-capture-dialog";

interface ProductFormImagesProps {
  images: string[];
  mainImageIndex: number;
  isUploading: boolean;
  onMainImageIndexChange: (index: number) => void;
  onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onImageDrop: (files: File[]) => void;
  onCaptureImage: (photo: Blob) => void;
  onRemoveImage: (index: number) => void;
}

export function ProductFormImages({
  images,
  mainImageIndex,
  isUploading,
  onMainImageIndexChange,
  onImageUpload,
  onImageDrop,
  onCaptureImage,
  onRemoveImage,
}: ProductFormImagesProps) {
  const { t } = useLocale();
  const [cameraOpen, setCameraOpen] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onImageDrop(files);
    }
  };

  return (
    <>
      <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
        {/* Compact Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-blue-50 text-[#155DFC] flex items-center justify-center dark:bg-blue-950/60 dark:text-blue-400">
              <ImageIcon className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-bold text-[#111B35] dark:text-white">
              {t("Galerie & images produit", "صور السلعة")}
            </h2>
            <span className="text-[11px] font-semibold text-slate-400">
              ({images.length})
            </span>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setCameraOpen(true)}
            disabled={isUploading}
            className="h-8 gap-1.5 rounded-xl border-blue-200 bg-blue-50/50 text-xs font-semibold text-[#155DFC] hover:bg-blue-100/70 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-400"
          >
            <Camera className="h-3.5 w-3.5" />
            {t("Prendre une photo", "صوّر بالكاميرا")}
          </Button>
        </div>

        <CardContent className="p-5 space-y-4">
          {/* Compact Drag & Drop Upload Zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              "border-2 border-dashed rounded-xl p-4 text-center transition-colors",
              isDragging
                ? "border-[#155DFC] bg-blue-50/50 dark:bg-blue-950/30"
                : "border-slate-200 hover:border-[#155DFC] dark:border-slate-800"
            )}
          >
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              id="product-images"
              className="hidden"
              onChange={onImageUpload}
              disabled={isUploading}
            />
            <label
              htmlFor="product-images"
              className="cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-3 py-1"
            >
              <div className="h-9 w-9 rounded-xl bg-blue-50 text-[#155DFC] flex items-center justify-center shrink-0 dark:bg-blue-950/60 dark:text-blue-400">
                {isUploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
              </div>
              <div className="text-center sm:text-start">
                <p className="text-xs font-semibold text-[#111B35] dark:text-white">
                  {isUploading
                    ? t("Compression et envoi en cours...", "جاري ضغط ورفع الصور...")
                    : t("Glissez-déposez vos images ici ou ", "جرّ الصور لهنا ولا ")}
                  {!isUploading && (
                    <span className="text-[#155DFC] underline">
                      {t("parcourir", "اختار من الجهاز")}
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-slate-400">
                  {t(
                    "PNG, JPG, WEBP — compressées automatiquement (max 25 Mo)",
                    "PNG، JPG، WEBP — كيتضغطو أوتوماتيك (أقصى حجم 25 Mo)"
                  )}
                </p>
              </div>
            </label>
          </div>

          {/* Compact Gallery Grid */}
          {images.length > 0 ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {images.map((img, idx) => {
                const isMain = mainImageIndex === idx;
                return (
                  <div
                    key={`${img}-${idx}`}
                    className={cn(
                      "relative group aspect-square rounded-xl border-2 overflow-hidden bg-slate-50 flex items-center justify-center dark:bg-slate-900 transition-all",
                      isMain
                        ? "border-[#155DFC] ring-2 ring-blue-500/20 shadow-sm"
                        : "border-slate-200 hover:border-slate-300 dark:border-slate-800"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img}
                      alt={t(`Image ${idx + 1}`, `تصويرة ${idx + 1}`)}
                      className="h-full w-full object-cover"
                    />

                    {/* Remove Button */}
                    <button
                      type="button"
                      onClick={() => onRemoveImage(idx)}
                      className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-black/65 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity hover:bg-red-600"
                      title={t("Supprimer", "حذف الصورة")}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>

                    {/* Primary Image Action */}
                    <button
                      type="button"
                      onClick={() => onMainImageIndexChange(idx)}
                      className={cn(
                        "absolute bottom-0 inset-x-0 py-1 text-[10px] font-bold text-center text-white flex items-center justify-center gap-1 transition-opacity",
                        isMain
                          ? "bg-[#155DFC]"
                          : "bg-black/65 opacity-0 group-hover:opacity-100 focus:opacity-100"
                      )}
                    >
                      {isMain && <Star className="h-2.5 w-2.5 fill-current" />}
                      {isMain
                        ? t("Principale", "الرئيسية")
                        : t("Définir principale", "ديرها رئيسية")}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 py-6 text-center dark:border-slate-800 dark:bg-slate-900/40">
              <ImageIcon className="h-7 w-7 text-slate-300 mx-auto mb-1.5" />
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t("Aucune image ajoutée pour le moment.", "ما زال ما زدتي حتى تصويرة.")}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <ProductCameraCaptureDialog
        open={cameraOpen}
        onOpenChange={setCameraOpen}
        onCapture={onCaptureImage}
      />
    </>
  );
}
