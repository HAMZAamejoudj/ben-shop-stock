"use client";

import * as React from "react";
import {
  Barcode as BarcodeIcon,
  Bell,
  Boxes,
  ChevronDown,
  ChevronUp,
  Eye,
  Layers,
  Package,
  Pencil,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatPercent } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { formatWarrantyAr } from "@/lib/stock-display";

interface ProductFormChecklist {
  generalInfo: boolean;
  pricing: boolean;
  stock: boolean;
  images: boolean;
  technicalSpecs: boolean;
}

interface ProductFormPreviewProps {
  name: string;
  brand: string;
  category: string;
  subCategory: string;
  sku: string;
  barcode: string;
  images: string[];
  mainImageIndex: number;
  isFeatured: boolean;
  availability: "in_stock" | "on_order";
  purchasePrice: number;
  salePrice: number;
  promotionalPrice: number | undefined;
  grossMarginDH: number;
  marginPercent: number;
  quantity: number;
  alertThreshold: number;
  warranty: string;
  checklist: ProductFormChecklist;
  isFormReady: boolean;
  onGoToImages: () => void;
}

export const ProductFormPreview = React.memo(function ProductFormPreview({
  name,
  brand,
  category,
  subCategory,
  sku,
  barcode,
  images,
  mainImageIndex,
  isFeatured,
  availability,
  purchasePrice,
  salePrice,
  promotionalPrice,
  grossMarginDH,
  marginPercent,
  quantity,
  alertThreshold,
  warranty,
  checklist,
  isFormReady,
  onGoToImages,
}: ProductFormPreviewProps) {
  const { t, isDarija } = useLocale();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const primaryImage = images[mainImageIndex] || images[0] || "";
  const effectivePrice =
    promotionalPrice && promotionalPrice > 0 ? promotionalPrice : salePrice;
  const completedCount = Object.values(checklist).filter(Boolean).length;
  const completionPct = Math.round((completedCount / 5) * 100);
  const isNegativeProfit = grossMarginDH < 0;

  return (
    <div className="lg:col-span-4 lg:sticky lg:top-20 space-y-3">
      {/* Mobile / Tablet Collapsible Toggle */}
      <button
        type="button"
        onClick={() => setMobileOpen((prev) => !prev)}
        className="flex lg:hidden w-full items-center justify-between rounded-2xl border border-[#E8EEF5] bg-white px-4 py-3 text-xs font-bold text-[#111B35] shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528] dark:text-white"
      >
        <span className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-[#155DFC]" />
          {t("Aperçu en direct", "معاينة مباشرة")}
          <span className="text-[10px] font-semibold text-slate-400">
            ({completedCount}/5)
          </span>
        </span>
        {mobileOpen ? (
          <ChevronUp className="h-4 w-4 text-slate-400" />
        ) : (
          <ChevronDown className="h-4 w-4 text-slate-400" />
        )}
      </button>

      {/* Preview Card (Always visible on lg+, collapsible on < lg) */}
      <Card
        className={cn(
          "rounded-2xl border-[#E8EEF5] bg-white p-4 shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528] space-y-3.5",
          mobileOpen ? "block" : "hidden lg:block"
        )}
      >
        {/* Product Image Box */}
        <div className="relative h-40 w-full rounded-xl overflow-hidden bg-slate-50 border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex items-center justify-center">
          {primaryImage ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={primaryImage}
              alt={name || t("Aperçu produit", "صورة السلعة")}
              className="h-full w-full object-contain p-2"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-1.5 text-slate-300 dark:text-slate-600">
              <Package className="h-9 w-9" />
              <span className="text-[11px] font-medium text-slate-400">
                {t("Aucune image ajoutée", "بلا تصويرة")}
              </span>
            </div>
          )}

          {/* Quick Jump to Images Tab */}
          <button
            type="button"
            onClick={onGoToImages}
            title={t("Gérer les images", "تعديل الصور")}
            className="absolute top-2 right-2 h-7 w-7 rounded-lg bg-white/90 border border-slate-200 text-slate-600 hover:text-[#155DFC] flex items-center justify-center shadow-xs transition-colors dark:bg-slate-800/90 dark:border-slate-700 dark:text-slate-300"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>

          {isFeatured && (
            <span className="absolute top-2 left-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs">
              {t("Vedette", "مهمة")}
            </span>
          )}
        </div>

        {/* Name & Category Pills */}
        <div className="text-center space-y-1.5">
          <h3 className="text-sm font-bold text-[#111B35] dark:text-white leading-snug line-clamp-2 min-h-[1.25rem]">
            {name.trim() || (
              <span className="text-slate-400 font-medium">
                {t("Nom du produit en attente...", "اسم السلعة...")}
              </span>
            )}
          </h3>

          {(brand || category) && (
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {brand && (
                <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#155DFC] border border-blue-100 dark:bg-blue-950/50 dark:text-blue-400 dark:border-blue-900">
                  {brand}
                </span>
              )}
              {category && (
                <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                  {category}
                  {subCategory ? ` · ${subCategory}` : ""}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Key Metadata Rows */}
        <div className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs border-y border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between py-2 gap-2">
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 shrink-0">
              <BarcodeIcon className="h-3.5 w-3.5" />
              {t("Code-barres", "الباركود")}
            </span>
            <span className="font-mono font-semibold text-[#111B35] dark:text-slate-200 truncate" dir="ltr">
              {barcode.trim() || "—"}
            </span>
          </div>

          <div className="flex items-center justify-between py-2 gap-2">
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 shrink-0">
              <Tag className="h-3.5 w-3.5" />
              {t("SKU", "رمز السلعة (SKU)")}
            </span>
            <span className="font-mono font-semibold text-[#111B35] dark:text-slate-200 truncate" dir="ltr">
              {sku.trim() || "—"}
            </span>
          </div>

          <div className="flex items-center justify-between py-2 gap-2">
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 shrink-0">
              <Layers className="h-3.5 w-3.5" />
              {t("Disponibilité", "حالة التوفر")}
            </span>
            <span
              className={cn(
                "text-[11px] font-semibold px-2 py-0.5 rounded-full",
                availability === "in_stock"
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400"
                  : "bg-blue-50 text-[#155DFC] dark:bg-blue-950/50 dark:text-blue-400"
              )}
            >
              {availability === "in_stock"
                ? t("En stock", "متوفرة للبيع")
                : t("Sur commande", "بالكوموند")}
            </span>
          </div>

          <div className="flex items-center justify-between py-2 gap-2">
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 shrink-0">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t("Garantie", "الضمان")}
            </span>
            <span className="font-semibold text-[#111B35] dark:text-slate-200">
              {isDarija ? formatWarrantyAr(warranty) : warranty}
            </span>
          </div>
        </div>

        {/* Financial & Stock Metric Grid */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-slate-50/80 border border-slate-100 p-2 dark:bg-slate-900/60 dark:border-slate-800">
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              {t("Achat", "ثمن الشراء")}
            </p>
            <p className="text-xs font-bold text-[#111B35] dark:text-white mt-0.5" dir="ltr">
              {formatCurrency(purchasePrice)}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50/80 border border-slate-100 p-2 dark:bg-slate-900/60 dark:border-slate-800">
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              {t("Vente", "ثمن البيع")}
            </p>
            <p className="text-xs font-bold text-[#155DFC] mt-0.5" dir="ltr">
              {formatCurrency(effectivePrice)}
            </p>
          </div>

          <div
            className={cn(
              "rounded-xl border p-2",
              isNegativeProfit
                ? "bg-red-50/70 border-red-200 dark:bg-red-950/30 dark:border-red-900"
                : "bg-emerald-50/70 border-emerald-200/80 dark:bg-emerald-950/30 dark:border-emerald-900"
            )}
          >
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              {t("Profit", "الربح")}
            </p>
            <p
              className={cn(
                "text-xs font-bold mt-0.5",
                isNegativeProfit
                  ? "text-red-600 dark:text-red-400"
                  : "text-emerald-700 dark:text-emerald-400"
              )}
              dir="ltr"
            >
              {formatPercent(marginPercent, false)}
            </p>
          </div>
        </div>

        {/* Stock & Alert Threshold */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-blue-50/60 border border-blue-100 p-2.5 flex items-center justify-between dark:bg-blue-950/30 dark:border-blue-900/60">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <Boxes className="h-3.5 w-3.5 text-[#155DFC]" />
              {t("Stock", "الستوك")}
            </span>
            <span className="text-xs font-extrabold text-[#111B35] dark:text-white" dir="ltr">
              {quantity} {t("u.", "وحدة")}
            </span>
          </div>

          <div className="rounded-xl bg-amber-50/70 border border-amber-100 p-2.5 flex items-center justify-between dark:bg-amber-950/30 dark:border-amber-900/60">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <Bell className="h-3.5 w-3.5 text-amber-600" />
              {t("Alerte", "حد التنبيه")}
            </span>
            <span className="text-xs font-extrabold text-[#111B35] dark:text-white" dir="ltr">
              {alertThreshold}
            </span>
          </div>
        </div>

        {/* Completion Progress */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-slate-600 dark:text-slate-300">
              {t("Complétude du formulaire", "اكتمال المعلومات")}
            </span>
            <span
              className={cn(
                "font-bold px-2 py-0.5 rounded-full text-[10px]",
                isFormReady
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400"
                  : "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400"
              )}
            >
              {isFormReady ? t("Prêt", "واجد") : `${completedCount}/5`}
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-300",
                isFormReady ? "bg-emerald-500" : "bg-[#155DFC]"
              )}
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </Card>
    </div>
  );
});
