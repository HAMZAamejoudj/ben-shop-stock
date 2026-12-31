"use client";

import * as React from "react";
import Link from "next/link";
import {
  Eye,
  Edit2,
  Copy,
  Trash2,
  Printer,
  MoreVertical,
  PackageX,
  Barcode,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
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
import { getStockLevel } from "@/lib/stock-display";
import type { Product } from "@/types/product";
import { thumbOf } from "@/lib/data/product-images";

interface ProductCardGridProps {
  products: Product[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onView?: (product: Product) => void;
  onPrintLabel: (product: Product) => void;
  onDuplicate: (product: Product) => void;
  onDelete: (product: Product) => void;
}

/**
 * The catalogue as cards.
 *
 * The table puts twelve columns on one line, which on anything narrower
 * than a desk monitor pushes the price and the stock off screen — and
 * those are the two figures anyone opens this page for. A card carries
 * the photo, the name, the price and what is left in stock in one block
 * that survives a phone.
 */
export function ProductCardGrid({
  products,
  selectedIds,
  onToggleSelect,
  onView,
  onPrintLabel,
  onDuplicate,
  onDelete,
}: ProductCardGridProps) {
  const { t } = useLocale();
  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center dark:border-[#1A2E54] dark:bg-[#0B1528]">
        <PackageX className="mx-auto h-9 w-9 text-slate-300" />
        <p className="mt-3 text-base font-semibold text-slate-700 dark:text-slate-200">
          {t("Aucun produit ne correspond", "ما لقينا حتى سلعة")}
        </p>
        <p className="mt-1 text-sm text-slate-500">
          {t("Changez la recherche ou les filtres.", "بدّل اللي كتقلّب عليه، ولا مسح الفيلتر.")}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          selected={selectedIds.includes(product.id)}
          onToggleSelect={onToggleSelect}
          onView={onView}
          onPrintLabel={onPrintLabel}
          onDuplicate={onDuplicate}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

function ProductCard({
  product,
  selected,
  onToggleSelect,
  onView,
  onPrintLabel,
  onDuplicate,
  onDelete,
}: {
  product: Product;
  selected: boolean;
  onToggleSelect: (id: string) => void;
  onView?: (product: Product) => void;
  onPrintLabel: (product: Product) => void;
  onDuplicate: (product: Product) => void;
  onDelete: (product: Product) => void;
}) {
  const { t } = useLocale();
  const level = getStockLevel(product);
  const hasPromo =
    typeof product.promotionalPrice === "number" &&
    product.promotionalPrice > 0 &&
    product.promotionalPrice < product.salePrice;
  const price = hasPromo ? product.promotionalPrice! : product.salePrice;

  // What the shop makes on one unit, at the price actually charged.
  const margin = price > 0 ? ((price - product.purchasePrice) / price) * 100 : 0;

  return (
    <div
      onClick={() => onView?.(product)}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition-all hover:shadow-md dark:bg-[#0B1528]",
        onView && "cursor-pointer hover:border-[#155DFC]/50",
        selected
          ? "border-[#155DFC] ring-1 ring-[#155DFC]"
          : "border-[#E8EEF5] dark:border-[#1A2E54]"
      )}
    >
      {/* Photo */}
      <div className="relative aspect-4/3 w-full overflow-hidden bg-slate-50 dark:bg-slate-900/40">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumbOf(product.images[product.mainImageIndex] || product.images[0] || "") || "/images/products/placeholder.svg"}
          alt={product.name}
          className="h-full w-full object-contain p-3"
          loading="lazy"
        />

        <div
          className="absolute left-2.5 top-2.5"
          onClick={(e) => e.stopPropagation()}
        >
          <Checkbox
            checked={selected}
            onCheckedChange={() => onToggleSelect(product.id)}
            aria-label={t(`Sélectionner ${product.name}`, `ختار ${product.name}`)}
            className="border-slate-300 bg-white shadow-xs data-[state=checked]:border-[#155DFC] data-[state=checked]:bg-[#155DFC]"
          />
        </div>

        {hasPromo && (
          <span className="absolute right-2.5 top-2.5 rounded-lg bg-rose-600 px-2 py-0.5 text-xs font-bold text-white shadow-xs">
            {t("Promo", "بروومو")}
          </span>
        )}

        {product.status !== "active" && (
          <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-slate-800/85 px-2 py-0.5 text-xs font-semibold text-white">
            {t("Inactif", "محبوسة")}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {product.brand}
          </span>
          <span className="truncate rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-400">
            {product.subCategory || product.category}
          </span>
        </div>

        {onView ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onView(product);
            }}
            className="mt-2 line-clamp-2 text-left text-base font-bold leading-snug text-[#111B35] hover:text-[#155DFC] hover:underline dark:text-slate-100"
            title={product.name}
          >
            {product.name}
          </button>
        ) : (
          <Link
            href={`/products/${product.id}`}
            className="mt-2 line-clamp-2 text-base font-bold leading-snug text-[#111B35] hover:text-[#155DFC] hover:underline dark:text-slate-100"
            title={product.name}
          >
            {product.name}
          </Link>
        )}

        <p className="mt-1 flex items-center gap-1.5 font-mono text-xs text-slate-500">
          <Barcode className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="truncate">{product.sku}</span>
        </p>

        {/* Price */}
        <div className="mt-3 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xl font-extrabold tabular-nums text-[#111B35] dark:text-white">
              {formatCurrency(price, { showDecimals: false })}
            </p>
            {hasPromo && (
              <p className="text-xs text-slate-400 line-through tabular-nums">
                {formatCurrency(product.salePrice, { showDecimals: false })}
              </p>
            )}
          </div>

          <div className="shrink-0 text-right">
            <p className="text-xs text-slate-500">{t("Achat", "شريتيها ب")}</p>
            <p className="text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-300">
              {formatCurrency(product.purchasePrice, { showDecimals: false })}
            </p>
          </div>
        </div>

        {/* Stock and margin */}
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold",
              level.badgeClass
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", level.dotClass)} />
            {t(`${product.quantity} en stock`, `باقي ${product.quantity}`)}
          </span>

          <span className="text-xs text-slate-500">
            {t("Marge", "الربح")}{" "}
            <strong
              className={cn(
                "tabular-nums",
                margin >= 15
                  ? "text-emerald-700"
                  : margin > 0
                    ? "text-amber-700"
                    : "text-rose-700"
              )}
            >
              {margin.toFixed(0)} %
            </strong>
          </span>
        </div>
      </div>

      {/* Actions */}
      <div
        className="flex items-center gap-2 border-t border-slate-100 p-3 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        {onView ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => onView(product)}
            className="h-10 flex-1 gap-1.5 rounded-xl text-sm font-semibold"
          >
            <Eye className="h-4 w-4" />
            {t("Ouvrir", "حلّها")}
          </Button>
        ) : (
          <Button
            asChild
            variant="outline"
            className="h-10 flex-1 gap-1.5 rounded-xl text-sm font-semibold"
          >
            <Link href={`/products/${product.id}`}>
              <Eye className="h-4 w-4" />
              {t("Ouvrir", "حلّها")}
            </Link>
          </Button>
        )}

        <Button
          asChild
          variant="outline"
          size="icon"
          className="h-10 w-10 shrink-0 rounded-xl"
          aria-label={t(`Modifier ${product.name}`, `بدّل ف ${product.name}`)}
        >
          <Link href={`/products/${product.id}/edit`}>
            <Edit2 className="h-4 w-4 text-slate-600" />
          </Link>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="h-10 w-10 shrink-0 rounded-xl"
              aria-label={t(`Autres actions pour ${product.name}`, `خدمات أخرى ف ${product.name}`)}
            >
              <MoreVertical className="h-4 w-4 text-slate-600" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onPrintLabel(product)}>
              <Printer className="mr-2 h-4 w-4" />
              {t("Imprimer l'étiquette", "طبع ليتيكيت")}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDuplicate(product)}>
              <Copy className="mr-2 h-4 w-4" />
              {t("Dupliquer", "دير نسخة منها")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(product)}
              className="text-rose-600 focus:text-rose-600"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              {t("Supprimer", "مسحها")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
