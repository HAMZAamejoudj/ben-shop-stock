"use client";

import * as React from "react";
import { Upload, X, HelpCircle, Package, Camera } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ProductCameraCaptureDialog } from "./product-camera-capture-dialog";

interface ProductFormStockMediaProps {
  quantity: number;
  onQuantityChange: (val: number) => void;
  alertThreshold: number;
  onAlertThresholdChange: (val: number) => void;
  location: string;
  onLocationChange: (val: string) => void;
  serialNumber: string;
  onSerialNumberChange: (val: string) => void;
  trackingMode: "quantity" | "serial";
  onTrackingModeChange: (val: "quantity" | "serial") => void;
  images: string[];
  mainImageIndex: number;
  onMainImageIndexChange: (index: number) => void;
  onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCaptureImage: (photo: Blob) => void;
  onRemoveImage: (index: number) => void;
}

export function ProductFormStockMedia({
  quantity,
  onQuantityChange,
  alertThreshold,
  onAlertThresholdChange,
  location,
  onLocationChange,
  serialNumber,
  onSerialNumberChange,
  trackingMode,
  onTrackingModeChange,
  images,
  mainImageIndex,
  onMainImageIndexChange,
  onImageUpload,
  onCaptureImage,
  onRemoveImage,
}: ProductFormStockMediaProps) {
  const { t } = useLocale();
  const [cameraOpen, setCameraOpen] = React.useState(false);

  return (
    <>
      {/* Section C: Stock & logistique */}
      <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
        <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-amber-600" />
            <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
              {t("Stock & logistique", "الستوك وبلاصتها ف المحل")}
            </CardTitle>
          </div>
        </CardHeader>

        <CardContent className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="qty">
                {t("Quantité initiale", "شحال عندك منها دابا")}{" "}
                <span className="text-red-500">{t("*", "⭐")}</span>
              </Label>
              <Input
                id="qty"
                type="number"
                min={0}
                value={quantity}
                onChange={(e) =>
                  onQuantityChange(Math.max(0, parseInt(e.target.value) || 0))
                }
                className="rounded-xl font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="threshold">
                {t("Seuil d'alerte réassort", "عيّط ليا ملي توصل ل")}{" "}
                <span className="text-red-500">{t("*", "⭐")}</span>
              </Label>
              <Input
                id="threshold"
                type="number"
                min={0}
                value={alertThreshold}
                onChange={(e) =>
                  onAlertThresholdChange(Math.max(0, parseInt(e.target.value) || 0))
                }
                className="rounded-xl font-bold"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="location">{t("Emplacement en magasin", "فين كاينة ف المحل")}</Label>
              <Input
                id="location"
                value={location}
                onChange={(e) => onLocationChange(e.target.value)}
                placeholder={t("Magasin Principal - Rayon PC-02", "مثلا: المحل الكبير — رايون PC-02")}
                className="rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <Label htmlFor="serial">{t("Numéro de série / IMEI", "رقم السيري / IMEI")}</Label>
                <span title={t("Pour smartphones et PC portables", "للتليفونات والبورطابلات")}>
                  <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
                </span>
              </div>
              <Input
                id="serial"
                value={serialNumber}
                onChange={(e) => onSerialNumberChange(e.target.value)}
                placeholder={t("Ex. : PF1Z8K3N9012 ou IMEI 357...", "مثلا: PF1Z8K3N9012 ولا IMEI 357...")}
                className="rounded-xl font-mono text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label>{t("Mode d'inventaire", "كيفاش كتحسبها")}</Label>
              <Select
                value={trackingMode}
                onValueChange={(val) => onTrackingModeChange(val as "quantity" | "serial")}
              >
                <SelectTrigger className="rounded-xl text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="serial">
                    {t("Suivi unitaire par N° de série / IMEI", "كل وحدة بالرقم ديالها (IMEI)")}
                  </SelectItem>
                  <SelectItem value="quantity">
                    {t("Suivi global par quantité (Accessoires)", "غير بالعدد (أكسيسوار)")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section D: Médias */}
      <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
        <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Upload className="h-4 w-4 text-[#155DFC]" />
              <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
                {t("Médias & visuels", "التصاور")}
              </CardTitle>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCameraOpen(true)}
              className="h-8 gap-1.5 rounded-xl border-blue-200 bg-blue-50/50 text-xs font-semibold text-[#155DFC] hover:bg-blue-100/70"
            >
              <Camera className="h-3.5 w-3.5" />
              {t("Prendre une photo", "صوّر بالكاميرا")}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-5 space-y-4">
          {/* Drag and Drop Zone */}
          <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:border-[#155DFC] transition-colors cursor-pointer dark:border-slate-800">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              id="product-images"
              className="hidden"
              onChange={onImageUpload}
            />
            <label
              htmlFor="product-images"
              className="cursor-pointer flex flex-col items-center justify-center space-y-2"
            >
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#155DFC] flex items-center justify-center dark:bg-blue-950/60 dark:text-blue-400">
                <Upload className="h-5 w-5" />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[#111B35] dark:text-white">
                  {t("Glissez-déposez vos images ici ou", "جرّ التصاور لهنا ولا")}{" "}
                  <span className="text-[#155DFC] underline">
                    {t("cliquez pour sélectionner", "كليكي باش تختار")}
                  </span>
                </p>
                <p className="text-[11px] text-slate-400">
                  {t(
                    "Formats acceptés : PNG, JPG, WEBP (max. 10 Mo par image)",
                    "الأنواع المقبولة: PNG، JPG، WEBP (أقصى حجم 10 Mo)"
                  )}
                </p>
              </div>
            </label>
          </div>

          {/* Thumbnail Strip */}
          {images.length > 0 && (
            <div className="space-y-2">
              <Label>
                {t(
                  `Images du produit (${images.length})`,
                  `التصاور ديال السلعة (${images.length})`
                )}
              </Label>
              <div className="flex flex-wrap items-center gap-3">
                {images.map((img, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "relative group h-20 w-20 rounded-xl border-2 overflow-hidden bg-slate-50 flex items-center justify-center dark:bg-slate-900 transition-all",
                      mainImageIndex === idx
                        ? "border-[#155DFC] ring-2 ring-blue-500/20 shadow-md"
                        : "border-slate-200 hover:border-slate-300 dark:border-slate-800"
                    )}
                  >
                    {/* eslint-disable-next-js/no-img-element */}
                    <img
                      src={img}
                      alt={t(`Vue ${idx + 1}`, `تصويرة ${idx + 1}`)}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400&q=80";
                      }}
                    />

                    {/* Delete button */}
                    <button
                      type="button"
                      onClick={() => onRemoveImage(idx)}
                      className="absolute top-1 right-1 h-5 w-5 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      title={t("Supprimer", "مسح التصويرة")}
                    >
                      <X className="h-3 w-3" />
                    </button>

                    {/* Set Main Image Badge */}
                    <button
                      type="button"
                      onClick={() => onMainImageIndexChange(idx)}
                      className={cn(
                        "absolute bottom-0 inset-x-0 py-0.5 text-[9px] font-bold text-center text-white transition-opacity",
                        mainImageIndex === idx
                          ? "bg-[#155DFC]"
                          : "bg-black/60 opacity-0 group-hover:opacity-100"
                      )}
                    >
                      {mainImageIndex === idx
                        ? t("Principale", "الرئيسية")
                        : t("Définir principale", "دير هادي الرئيسية")}
                    </button>
                  </div>
                ))}

                <label
                  htmlFor="product-images"
                  className="h-20 w-20 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 hover:border-[#155DFC] hover:text-[#155DFC] cursor-pointer transition-colors dark:border-slate-800"
                >
                  <Upload className="h-5 w-5" />
                  <span className="text-[10px] mt-1 font-semibold">
                    {t("+ Ajouter", "+ زيد")}
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => setCameraOpen(true)}
                  className="h-20 w-20 rounded-xl border-2 border-dashed border-blue-200 flex flex-col items-center justify-center text-[#155DFC] hover:border-[#155DFC] hover:bg-blue-50/50 cursor-pointer transition-colors dark:border-blue-900"
                >
                  <Camera className="h-5 w-5" />
                  <span className="text-[10px] mt-1 font-semibold">
                    {t("Caméra", "كاميرا")}
                  </span>
                </button>
              </div>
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
