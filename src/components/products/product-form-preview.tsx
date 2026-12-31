"use client";

import * as React from "react";
import { Eye, CheckCircle2, Save, Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { formatWarrantyAr } from "@/lib/stock-display";

interface ProductFormChecklist {
  generalInfo: boolean;
  pricing: boolean;
  stock: boolean;
  images: boolean;
  description: boolean;
  technicalSpecs: boolean;
}

interface ProductFormPreviewProps {
  name: string;
  brand: string;
  category: string;
  subCategory: string;
  images: string[];
  mainImageIndex: number;
  isFeatured: boolean;
  salePrice: number;
  promotionalPrice: number | undefined;
  quantity: number;
  warranty: string;
  checklist: ProductFormChecklist;
  isFormReady: boolean;
  isEdit: boolean;
  onSubmit: (asDraft: boolean) => void;
  onCancel: () => void;
}

export function ProductFormPreview({
  name,
  brand,
  category,
  subCategory,
  images,
  mainImageIndex,
  isFeatured,
  salePrice,
  promotionalPrice,
  quantity,
  warranty,
  checklist,
  isFormReady,
  isEdit,
  onSubmit,
  onCancel,
}: ProductFormPreviewProps) {
  const { t, isDarija } = useLocale();

  return (
    <div className="lg:col-span-4 sticky top-20 space-y-4">
      <Card className="rounded-2xl border-[#E8EEF5] bg-white p-5 shadow-md dark:border-[#1A2E54] dark:bg-[#0B1528] space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <span className="text-xs font-bold text-[#111B35] flex items-center gap-2 dark:text-white">
            <Eye className="h-4 w-4 text-[#155DFC]" />
            {t("Aperçu du produit", "كيفاش غادي تبان")}
          </span>
          <span
            className={cn(
              "text-[10px] font-bold px-2.5 py-0.5 rounded-full border",
              isFormReady
                ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400"
                : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400"
            )}
          >
            {isFormReady ? t("Prêt à publier", "واجدة") : t("Incomplet", "باقي ناقصة")}
          </span>
        </div>

        {/* Product Card Visual */}
        <div className="rounded-xl border border-slate-100 p-3 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/50 space-y-3">
          <div className="relative h-44 w-full rounded-xl overflow-hidden bg-white border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex items-center justify-center">
            {images[mainImageIndex] || images[0] ? (
              /* eslint-disable-next-js/no-img-element */
              <img
                src={images[mainImageIndex] || images[0]}
                alt={name || t("Aperçu", "تصويرة السلعة")}
                className="h-full w-full object-contain p-2"
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-1.5 text-slate-300">
                <Eye className="h-8 w-8" />
                <span className="text-[11px] font-medium text-slate-400">
                  {t("Aucune image", "باقي بلا تصويرة")}
                </span>
              </div>
            )}
            {isFeatured && (
              <span className="absolute top-2 left-2 bg-amber-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-md shadow-xs">
                {t("Vedette", "مهمة")}
              </span>
            )}
          </div>

          <div>
            <p className="text-[11px] text-slate-400 font-medium">
              {brand} • {category} &gt; {subCategory}
            </p>
            <h4 className="text-sm font-bold text-[#111B35] leading-snug line-clamp-2 mt-0.5 dark:text-white">
              {name || t("Nom du produit en attente de saisie...", "باقي ما كتبتيش السمية...")}
            </h4>
          </div>

          {/* Price Row */}
          <div className="flex items-baseline gap-2 pt-1">
            {promotionalPrice && promotionalPrice > 0 ? (
              <>
                <span className="text-lg font-extrabold text-[#155DFC]">
                  {formatCurrency(promotionalPrice)}
                </span>
                <span className="text-xs line-through text-slate-400">
                  {formatCurrency(salePrice)}
                </span>
                <span className="text-[10px] font-bold text-red-600 bg-red-50 border border-red-200 px-1.5 py-0.2 rounded dark:bg-red-950/40 dark:text-red-400">
                  -{Math.round(((salePrice - promotionalPrice) / salePrice) * 100)}%
                </span>
              </>
            ) : (
              <span className="text-lg font-extrabold text-[#111B35] dark:text-white">
                {formatCurrency(salePrice)}
              </span>
            )}
            <span className="text-[10px] text-slate-400">TTC</span>
          </div>

          {/* Badges */}
          <div className="flex items-center gap-2 pt-1">
            <span
              className={cn(
                "text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                quantity > 0
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400"
                  : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400"
              )}
            >
              {quantity > 0
                ? t(`En stock (${quantity} unités)`, `كاين ${quantity} ف الستوك`)
                : t("Rupture de stock", "سالات من الستوك")}
            </span>

            <span className="text-[10px] font-medium text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
              {t("Garantie :", "الݣارونتي:")}{" "}
              {isDarija ? formatWarrantyAr(warranty) : warranty}
            </span>
          </div>
        </div>

        {/* Completeness Checklist */}
        <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <span className="text-xs font-semibold text-[#111B35] flex items-center justify-between dark:text-white">
            <span>{t("Vérification avant publication", "شوف واش كمّلتي كلشي")}</span>
            <span className="text-[10px] text-slate-400 font-normal">
              {t(
                `${Object.values(checklist).filter(Boolean).length} / 6 validés`,
                `كمّلتي ${Object.values(checklist).filter(Boolean).length} من 6`
              )}
            </span>
          </span>

          <div className="space-y-1.5 text-[11px]">
            <div
              className={cn(
                "flex items-center gap-2 transition-colors",
                checklist.generalInfo ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"
              )}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{t("Informations générales complètes", "السمية والكود والماركة")}</span>
            </div>

            <div
              className={cn(
                "flex items-center gap-2 transition-colors",
                checklist.pricing ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"
              )}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{t("Prix et TVA configurés", "ثمن الشرا وثمن البيع")}</span>
            </div>

            <div
              className={cn(
                "flex items-center gap-2 transition-colors",
                checklist.stock ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"
              )}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{t("Stock et logistique renseignés", "الكمية وبلاصتها ف المحل")}</span>
            </div>

            <div
              className={cn(
                "flex items-center gap-2 transition-colors",
                checklist.images ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"
              )}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{t("Au moins une image ajoutée", "تصويرة وحدة على الأقل (اختياري)")}</span>
            </div>

            <div
              className={cn(
                "flex items-center gap-2 transition-colors",
                checklist.description ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"
              )}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{t("Description et caractéristiques remplies", "الشرح ديال السلعة")}</span>
            </div>

            <div
              className={cn(
                "flex items-center gap-2 transition-colors",
                checklist.technicalSpecs ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"
              )}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{t("Attributs techniques configurés", "المواصفات التقنية")}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            onClick={() => onSubmit(false)}
            className="w-full h-10 rounded-xl bg-[#155DFC] hover:bg-[#1047c7] font-semibold text-white shadow-md shadow-blue-500/20 gap-2"
          >
            <Check className="h-4 w-4" />
            {isEdit
              ? t("Enregistrer les modifications", "سجّل التبديل")
              : t("Publier le produit", "زيد السلعة")}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => onSubmit(true)}
            className="w-full h-9 rounded-xl text-xs gap-2 font-medium"
          >
            <Save className="h-3.5 w-3.5 text-slate-500" />
            {t("Enregistrer comme brouillon", "سجّلها وكملها من بعد")}
          </Button>

          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            className="w-full h-8 text-xs text-slate-500 hover:text-slate-700"
          >
            {t("Annuler", "بلاتي")}
          </Button>
        </div>

        <p className="text-[10px] text-center text-slate-400 leading-normal">
          {t(
            "Les modifications de démonstration sont conservées en mémoire locale pour cette session.",
            "اللي كتسجل كيتحفظ ف الباز دوني."
          )}
        </p>
      </Card>
    </div>
  );
}
