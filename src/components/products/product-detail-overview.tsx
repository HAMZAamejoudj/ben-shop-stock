"use client";

import * as React from "react";
import { Copy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatPercent } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { formatWarrantyAr } from "@/lib/stock-display";
import type { Product } from "@/types/product";

interface ProductDetailOverviewProps {
  product: Product;
  activeImageIndex: number;
  onSelectImage: (index: number) => void;
  onCopy: (text: string, label: string) => void;
  marginDH: number;
  marginRate: number;
}

export function ProductDetailOverview({
  product,
  activeImageIndex,
  onSelectImage,
  onCopy,
  marginDH,
  marginRate,
}: ProductDetailOverviewProps) {
  const { t, isDarija } = useLocale();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Gallery & General Info (8 cols) */}
      <Card className="lg:col-span-8 rounded-2xl border-[#E8EEF5] bg-white p-6 shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Gallery: Thumbnails (2 cols) + Large Image (5 cols) */}
          <div className="md:col-span-5 flex gap-3">
            {product.images.length > 1 && (
              <div className="flex flex-col gap-2 shrink-0">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onSelectImage(idx)}
                    className={cn(
                      "h-12 w-12 rounded-xl border-2 p-0.5 overflow-hidden transition-all bg-white dark:bg-slate-900",
                      activeImageIndex === idx
                        ? "border-[#155DFC] ring-2 ring-blue-500/20"
                        : "border-slate-200 hover:border-slate-300 dark:border-slate-800"
                    )}
                  >
                    {/* eslint-disable-next-js/no-img-element */}
                    <img
                      src={img}
                      alt={t(`Miniature ${idx + 1}`, `تصويرة ${idx + 1}`)}
                      className="h-full w-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=200&q=80";
                      }}
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Main Display Image */}
            <div className="relative flex-1 h-64 rounded-2xl border border-slate-100 bg-slate-50/50 p-4 flex items-center justify-center dark:border-slate-800 dark:bg-slate-900/50">
              {/* eslint-disable-next-js/no-img-element */}
              <img
                src={
                  product.images[activeImageIndex] ||
                  product.images[0] ||
                  "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400&q=80"
                }
                alt={product.name}
                className="h-full w-full object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400&q=80";
                }}
              />
            </div>
          </div>

          {/* General Info Details (7 cols) */}
          <div className="md:col-span-7 space-y-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {product.status === "active"
                    ? t("Actif", "كتتباع")
                    : t("Inactif", "موقّفة")}
                </span>
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#155DFC] border border-blue-200/60 dark:bg-blue-950/40 dark:text-blue-300">
                  {product.brand}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {product.subCategory || product.category}
                </span>
              </div>

              <h2
                dir="auto"
                className="text-lg font-bold text-[#111B35] leading-snug dark:text-white"
              >
                {product.name}
              </h2>
              <p
                dir="auto"
                className="text-xs text-slate-500 mt-1 leading-relaxed dark:text-slate-400"
              >
                {product.shortDescription}
              </p>
            </div>

            {/* Metadata Key-Value Grid */}
            <div className="space-y-2.5 text-xs border-t border-slate-100 pt-3 dark:border-slate-800">
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-400">{t("SKU référence :", "الكود ديال السلعة:")}</span>
                <div className="flex items-center gap-1.5">
                  <span dir="ltr" className="font-mono font-bold text-slate-800 dark:text-slate-200">
                    {product.sku}
                  </span>
                  <button
                    type="button"
                    onClick={() => onCopy(product.sku, t("SKU", "الكود"))}
                    className="text-slate-400 hover:text-[#155DFC]"
                    title={t("Copier le SKU", "انسخ الكود")}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {product.serialNumber && (
                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-400">
                    {t("IMEI / N° de série :", "IMEI / الرقم ديال السلعة:")}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span dir="ltr" className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {product.serialNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onCopy(
                          product.serialNumber || "",
                          t("Numéro de série", "الرقم ديال السلعة")
                        )
                      }
                      className="text-slate-400 hover:text-[#155DFC]"
                      title={t("Copier le N° de série", "انسخ الرقم")}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between py-1">
                <span className="text-slate-400">{t("Catégorie :", "الكاتيݣوري:")}</span>
                <span dir="auto" className="font-medium text-slate-700 dark:text-slate-300">
                  {product.category} &gt; {product.subCategory}
                </span>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-slate-400">{t("Fournisseur :", "الفورنيسور:")}</span>
                <span dir="auto" className="font-medium text-slate-700 dark:text-slate-300">
                  {product.supplier}
                </span>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-slate-400">{t("Stock actuel :", "شحال كاين دابا:")}</span>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "font-bold px-2 py-0.5 rounded-full text-[11px] border",
                      product.quantity > product.alertThreshold
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400"
                        : product.quantity > 0
                        ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400"
                        : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400"
                    )}
                  >
                    <span className="tabular-nums">{product.quantity}</span>{" "}
                    {t(
                      product.quantity > 1 ? "unités" : "unité",
                      product.quantity > 1 ? "وحدات" : "وحدة"
                    )}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    ({t("Seuil :", "عيّط لي ملي توصل")}{" "}
                    <span className="tabular-nums">{product.alertThreshold}</span>)
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-slate-400">{t("Emplacement :", "فين كاينة ف المحل:")}</span>
                <span dir="auto" className="font-medium text-slate-700 dark:text-slate-300">
                  {product.location}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Pricing & Commercial Card (4 cols) */}
      <Card className="lg:col-span-4 rounded-2xl border-[#E8EEF5] bg-white p-5 shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528] space-y-4">
        <CardHeader className="p-0 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
              {t("Données financières", "الحساب ديال هاد السلعة")}
            </CardTitle>
            <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md dark:bg-slate-800">
              {t("DH Maroc", "بالدرهم")}
            </span>
          </div>
        </CardHeader>

        <CardContent className="p-0 space-y-3">
          <div className="flex items-center justify-between py-1 text-xs">
            <span className="text-slate-500">{t("Prix d'achat (HT) :", "بشحال شريتيها:")}</span>
            <span className="font-mono tabular-nums whitespace-nowrap font-bold text-slate-800 dark:text-slate-200">
              {formatCurrency(product.purchasePrice)}
            </span>
          </div>

          <div className="flex items-center justify-between py-1 text-xs">
            <span className="text-slate-500">{t("Prix de vente (TTC) :", "بشحال كتبيعها:")}</span>
            <div className="flex flex-col items-end">
              <span className="font-mono tabular-nums whitespace-nowrap font-extrabold text-[#155DFC] text-sm">
                {formatCurrency(product.promotionalPrice || product.salePrice)}
              </span>
              {product.promotionalPrice && (
                <span className="font-mono tabular-nums whitespace-nowrap text-[10px] line-through text-slate-400">
                  {formatCurrency(product.salePrice)}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between py-1 text-xs">
            <span className="text-slate-500">{t("Taux de TVA :", "الضريبة TVA:")}</span>
            <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
              {product.vatRate} %
            </span>
          </div>

          {/* Margin Calculation Box */}
          <div className="rounded-xl bg-emerald-50/80 border border-emerald-200/80 p-4 space-y-2 dark:bg-emerald-950/30 dark:border-emerald-900 mt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-900 dark:text-emerald-300">
                {t("Marge brute estimée :", "شحال كتربح فيها:")}
              </span>
              <span className="font-mono tabular-nums whitespace-nowrap text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                {formatCurrency(marginDH)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs pt-1 border-t border-emerald-200/50 dark:border-emerald-900/50">
              <span className="text-emerald-800 dark:text-emerald-300">
                {t("Taux de marge :", "الربح بالمية:")}
              </span>
              <span className="font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                {formatPercent(marginRate, false)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-2">
            <span>
              {t("Garantie :", "الݣارانتي:")}{" "}
              {isDarija ? formatWarrantyAr(product.warranty) : product.warranty}
            </span>
            <span>
              {product.availability === "in_stock"
                ? t("Dispo : En stock", "كاينة ف المحل")
                : t("Dispo : Sur commande", "كتجي على الطلب")}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
