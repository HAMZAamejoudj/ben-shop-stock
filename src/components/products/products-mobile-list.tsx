"use client";

import * as React from "react";
import Link from "next/link";
import {
  Copy,
  Edit2,
  Eye,
  MoreVertical,
  PackageX,
  Printer,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { thumbOf } from "@/lib/data/product-images";
import type { Product } from "@/types/product";

interface ProductsMobileListProps {
  products: Product[];
  onView: (product: Product) => void;
  onPrintLabel: (product: Product) => void;
  onDuplicate: (id: string) => void;
  onDelete: (product: Product) => void;
  onResetFilters: () => void;
}

export function ProductsMobileList({
  products,
  onView,
  onPrintLabel,
  onDuplicate,
  onDelete,
  onResetFilters,
}: ProductsMobileListProps) {
  const { t } = useLocale();

  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 px-4 text-center dark:border-[#1A2E54] dark:bg-[#0B1528]">
        <PackageX className="mx-auto h-9 w-9 text-slate-300" />
        <p className="mt-3 text-sm font-semibold text-[#111B35] dark:text-white">
          {t("Aucun produit trouvé", "ما لقينا حتى سلعة")}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {t("Ajustez votre recherche ou vos filtres.", "بدّل البحث ولا مسح الفيلتر.")}
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={onResetFilters}
          className="mt-3 min-h-[44px] rounded-xl text-xs"
        >
          {t("Réinitialiser les filtres", "مسح الفيلتر")}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {products.map((p) => {
        const isOutOfStock = p.quantity === 0;
        const isLowStock = p.quantity <= p.alertThreshold && p.quantity > 0;
        const hasPromo =
          typeof p.promotionalPrice === "number" &&
          p.promotionalPrice > 0 &&
          p.promotionalPrice < p.salePrice;
        const effectivePrice = hasPromo ? p.promotionalPrice! : p.salePrice;

        return (
          <div
            key={p.id}
            onClick={() => onView(p)}
            className="flex items-center gap-3 rounded-2xl border border-[#E8EEF5] bg-white p-3 shadow-xs active:bg-slate-50 transition-colors cursor-pointer dark:border-[#1A2E54] dark:bg-[#0B1528] dark:active:bg-slate-900"
          >
            {/* Product Thumbnail */}
            <div className="h-14 w-14 shrink-0 rounded-xl overflow-hidden bg-slate-50 border border-slate-200/80 p-1 flex items-center justify-center dark:bg-slate-900 dark:border-slate-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  thumbOf(p.images[p.mainImageIndex] || p.images[0] || "") ||
                  "/images/products/placeholder.svg"
                }
                alt={p.name}
                className="h-full w-full object-contain"
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/images/products/placeholder.svg";
                }}
              />
            </div>

            {/* Product Details */}
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-[#111B35] dark:text-white leading-snug line-clamp-1">
                  {p.name}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span
                  dir="ltr"
                  className="font-mono font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 dark:text-slate-300 px-1.5 py-0.5 rounded"
                >
                  {p.sku}
                </span>
                <span
                  className={cn(
                    "font-semibold px-2 py-0.5 rounded-full",
                    isOutOfStock
                      ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400"
                      : isLowStock
                        ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                        : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                  )}
                >
                  {isOutOfStock
                    ? t("Rupture", "منعدمة")
                    : isLowStock
                      ? t(`Faible (${p.quantity})`, `منخفضة (${p.quantity})`)
                      : t(`En stock (${p.quantity})`, `متوفرة (${p.quantity})`)}
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-2 pt-0.5">
                <div className="flex items-baseline gap-1.5" dir="ltr">
                  <span className="text-sm font-extrabold text-[#155DFC]">
                    {formatCurrency(effectivePrice)}
                  </span>
                  {hasPromo && (
                    <span className="text-[11px] line-through text-slate-400">
                      {formatCurrency(p.salePrice)}
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-slate-400 truncate">
                  {p.brand}
                </span>
              </div>
            </div>

            {/* Quick Actions Menu (44x44 touch target) */}
            <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-11 w-11 rounded-xl text-slate-500 hover:text-[#111B35] dark:text-slate-400"
                    aria-label={t(`Actions pour ${p.name}`, `خيارات ${p.name}`)}
                  >
                    <MoreVertical className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-lg">
                  <DropdownMenuItem
                    onClick={() => onView(p)}
                    className="flex items-center gap-2 cursor-pointer text-xs py-2.5"
                  >
                    <Eye className="h-4 w-4 text-slate-400" />
                    <span>{t("Aperçu rapide", "معاينة سريعة")}</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link
                      href={`/products/${p.id}/edit`}
                      className="flex items-center gap-2 cursor-pointer text-xs py-2.5"
                    >
                      <Edit2 className="h-4 w-4 text-slate-400" />
                      <span>{t("Modifier", "تعديل")}</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onPrintLabel(p)}
                    className="flex items-center gap-2 cursor-pointer text-xs py-2.5"
                  >
                    <Printer className="h-4 w-4 text-slate-400" />
                    <span>{t("Imprimer étiquette", "طبع ليتيكيت")}</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onDuplicate(p.id)}
                    className="flex items-center gap-2 cursor-pointer text-xs py-2.5"
                  >
                    <Copy className="h-4 w-4 text-slate-400" />
                    <span>{t("Dupliquer", "نسخ")}</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => onDelete(p)}
                    className="flex items-center gap-2 cursor-pointer text-xs py-2.5 text-red-600 focus:text-red-700 focus:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>{t("Supprimer", "حذف")}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        );
      })}
    </div>
  );
}
