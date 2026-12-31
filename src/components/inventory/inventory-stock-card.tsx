"use client";

import Link from "next/link";
import Image from "next/image";
import { Plus, Minus, Scale, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/formatters";
import { getStockLevel, getStockBarPercent } from "@/lib/stock-display";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";

export function StockCard({
  product,
  onView,
  onEntry,
  onExit,
  onAdjust,
}: {
  product: Product;
  onView?: (p: Product) => void;
  onEntry: (p: Product) => void;
  onExit: (p: Product) => void;
  onAdjust: (p: Product) => void;
}) {
  const { t, locale } = useLocale();
  const level = getStockLevel(product, locale);
  const barPercent = getStockBarPercent(product);
  const image = product.images[product.mainImageIndex] || product.images[0];

  return (
    <article
      onClick={() => onView?.(product)}
      className={cn(
        "flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-all hover:border-slate-300 hover:shadow-md",
        onView && "cursor-pointer hover:border-[#155DFC]/50"
      )}
    >
      <div>
        {/* Top: Thumbnail + Title + Status Badge */}
        <div className="flex items-start gap-3">
          <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70">
            {image ? (
              <Image
                src={image}
                alt=""
                width={56}
                height={56}
                className="h-full w-full object-contain p-1"
              />
            ) : (
              <Package className="h-6 w-6 text-slate-300" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            {onView ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onView(product);
                }}
                className="line-clamp-2 text-left text-sm font-bold leading-snug text-[#111B35] hover:text-[#155DFC]"
                title={product.name}
              >
                {product.name}
              </button>
            ) : (
              <Link
                href={`/products/${product.id}`}
                className="line-clamp-2 text-sm font-bold leading-snug text-[#111B35] hover:text-[#155DFC]"
                title={product.name}
              >
                {product.name}
              </Link>
            )}
            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500">
              <span className="font-medium text-slate-600">{product.brand}</span>
              <span className="text-slate-300">•</span>
              <span className="font-mono text-[11px]">{product.sku}</span>
            </p>
          </div>
        </div>

        {/* Category + Tracking badges */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {product.category && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              {product.category}
            </span>
          )}
          {product.trackingMode === "serial" && (
            <span className="rounded-md bg-violet-100 px-2 py-0.5 text-[11px] font-semibold text-violet-700">
              {t("Suivi IMEI", "بالـ IMEI")}
            </span>
          )}
          <span
            className={cn(
              "ml-auto rounded-lg border px-2 py-0.5 text-[11px] font-bold",
              level.badgeClass
            )}
          >
            {level.label}
          </span>
        </div>

        {/* Quantity + Gauge */}
        <div className="mt-3 rounded-xl bg-slate-50/80 p-3 border border-slate-100">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold tabular-nums leading-none text-[#111B35]">
                {product.quantity}
              </span>
              <span className="text-xs text-slate-500">
                {t(
                  product.quantity > 1 ? "unités" : "unité",
                  product.quantity > 1 ? "وحدات" : "وحدة"
                )}
              </span>
            </div>
            <span className="text-xs font-semibold tabular-nums text-slate-700">
              {formatCurrency(product.salePrice)}
            </span>
          </div>

          <div
            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200"
            role="img"
            aria-label={t(`Niveau de stock : ${level.label}`, `حالة الستوك: ${level.label}`)}
          >
            <div
              className={cn("h-full rounded-full transition-all", level.barClass)}
              style={{ width: `${Math.max(barPercent, product.quantity > 0 ? 6 : 0)}%` }}
            />
          </div>

          <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
            <span>
              {t("Alerte sous", "عيّط ليا ف")}{" "}
              <span className="font-semibold tabular-nums">{product.alertThreshold}</span>
            </span>
            <span>
              {t("Coût", "الشرا")}:{" "}
              <span className="font-semibold tabular-nums">
                {formatCurrency(product.purchasePrice || 0, { showDecimals: false })}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div
        className="mt-3 flex items-center gap-1.5 pt-1"
        onClick={(e) => e.stopPropagation()}
      >
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onEntry(product)}
          className="h-9 flex-1 gap-1 rounded-xl border-emerald-300 px-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
        >
          <Plus className="h-3.5 w-3.5" />
          {t("Entrée", "زيد")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onExit(product)}
          disabled={product.quantity <= 0}
          className="h-9 flex-1 gap-1 rounded-xl border-rose-300 px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-40"
        >
          <Minus className="h-3.5 w-3.5" />
          {t("Sortie", "حيّد")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={() => onAdjust(product)}
          title={t("Corriger le stock", "صحّح الستوك")}
          aria-label={t(`Corriger le stock de ${product.name}`, `صحّح الستوك ديال ${product.name}`)}
          className="h-9 w-9 shrink-0 rounded-xl border-slate-300 text-slate-600 hover:bg-slate-100"
        >
          <Scale className="h-3.5 w-3.5" />
        </Button>
      </div>
    </article>
  );
}
