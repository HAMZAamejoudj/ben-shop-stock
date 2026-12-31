"use client";

import * as React from "react";
import Link from "next/link";
import {
  MoreVertical,
  Eye,
  Edit2,
  Copy,
  Trash2,
  Printer,
  ArrowUpDown,
  AlertTriangle,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { cn } from "@/lib/utils";
import { useLocale } from "@/lib/i18n";
import type { Product } from "@/types/product";
import { thumbOf } from "@/lib/data/product-images";

interface ProductsTableListProps {
  products: Product[];
  selectedIds: string[];
  isAllSelected: boolean;
  onSelectAll: () => void;
  onToggleSelect: (id: string) => void;
  onSort: (field: keyof Product) => void;
  onResetFilters: () => void;
  onView: (product: Product) => void;
  onPrintLabel: (product: Product) => void;
  onDuplicate: (id: string) => void;
  onDelete: (product: Product) => void;
}

export function ProductsTableList({
  products,
  selectedIds,
  isAllSelected,
  onSelectAll,
  onToggleSelect,
  onSort,
  onResetFilters,
  onView,
  onPrintLabel,
  onDuplicate,
  onDelete,
}: ProductsTableListProps) {
  const { t } = useLocale();

  return (
    <Table>
      <TableHeader className="bg-slate-50/75 dark:bg-slate-900/50">
        <TableRow>
          <TableHead className="w-10 text-center">
            <Checkbox
              checked={isAllSelected}
              onCheckedChange={onSelectAll}
              aria-label={t("Sélectionner tous les produits", "ختار كاع السلعة")}
            />
          </TableHead>
          <TableHead className="w-14">{t("Visuel", "الصورة")}</TableHead>
          <TableHead>
            <button
              type="button"
              onClick={() => onSort("name")}
              className="flex items-center gap-1 font-semibold text-slate-700 hover:text-black dark:text-slate-300"
            >
              {t("Produit", "اسم السلعة")}
              <ArrowUpDown className="h-3 w-3" />
            </button>
          </TableHead>
          <TableHead className="hidden lg:table-cell">{t("SKU", "SKU")}</TableHead>
          <TableHead className="hidden xl:table-cell">{t("Catégorie", "الصنف")}</TableHead>
          <TableHead className="text-center">
            <button
              type="button"
              onClick={() => onSort("quantity")}
              className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-black dark:text-slate-300 mx-auto"
            >
              {t("Stock", "الستوك")}
              <ArrowUpDown className="h-3 w-3" />
            </button>
          </TableHead>
          <TableHead className="hidden min-[1440px]:table-cell text-end">
            {t("Prix d'achat", "ثمن الشراء")}
          </TableHead>
          <TableHead className="text-end">
            <button
              type="button"
              onClick={() => onSort("salePrice")}
              className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-black dark:text-slate-300"
            >
              {t("Prix de vente", "ثمن البيع")}
              <ArrowUpDown className="h-3 w-3" />
            </button>
          </TableHead>
          <TableHead className="text-center">{t("Statut", "الحالة")}</TableHead>
          <TableHead className="hidden min-[1440px]:table-cell">{t("Marque", "الماركة")}</TableHead>
          <TableHead className="w-28 text-end">{t("Actions", "إجراءات")}</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {products.length === 0 ? (
          <TableRow>
            <TableCell colSpan={11} className="h-44 text-center">
              <div className="flex flex-col items-center justify-center space-y-2">
                <AlertTriangle className="h-8 w-8 text-slate-300" />
                <p className="text-sm font-semibold text-[#111B35] dark:text-white">
                  {t("Aucun produit trouvé", "ما لقينا حتى سلعة")}
                </p>
                <p className="text-xs text-slate-400">
                  {t(
                    "Essayez d'ajuster vos critères de recherche ou réinitialisez les filtres.",
                    "بدّل البحث، ولا مسح الفيلتر."
                  )}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onResetFilters}
                  className="mt-2 text-xs rounded-xl"
                >
                  {t("Réinitialiser les filtres", "مسح الفيلتر")}
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ) : (
          products.map((p) => {
            const isSelected = selectedIds.includes(p.id);
            const isLowStock = p.quantity <= p.alertThreshold && p.quantity > 0;
            const isOutOfStock = p.quantity === 0;

            return (
              <TableRow
                key={p.id}
                data-state={isSelected ? "selected" : undefined}
                className="group hover:bg-slate-50/80 dark:hover:bg-slate-900/40"
              >
                {/* Checkbox */}
                <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => onToggleSelect(p.id)}
                    aria-label={t(`Sélectionner ${p.name}`, `ختار ${p.name}`)}
                  />
                </TableCell>

                {/* Image Thumbnail */}
                <TableCell>
                  <div className="h-10 w-10 rounded-lg overflow-hidden bg-slate-50 border border-slate-200/80 p-0.5 flex items-center justify-center dark:bg-slate-900 dark:border-slate-800">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        thumbOf(p.images[p.mainImageIndex] || p.images[0] || "") ||
                        "/images/products/placeholder.svg"
                      }
                      alt={p.name}
                      className="h-full w-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "/images/products/placeholder.svg";
                      }}
                    />
                  </div>
                </TableCell>

                {/* Name + Mobile/Tablet SKU subtitle */}
                <TableCell className="max-w-[260px]">
                  <div className="flex flex-col min-w-0">
                    <Link
                      href={`/products/${p.id}`}
                      className="font-semibold text-xs text-[#111B35] hover:text-[#155DFC] transition-colors line-clamp-1 dark:text-white dark:hover:text-blue-400"
                    >
                      {p.name}
                    </Link>
                    <span className="text-[11px] text-slate-400 truncate lg:hidden font-mono" dir="ltr">
                      {p.sku}
                    </span>
                    <span className="hidden lg:inline text-[11px] text-slate-400 truncate">
                      {p.shortDescription || p.brand}
                    </span>
                  </div>
                </TableCell>

                {/* SKU (lg+) */}
                <TableCell className="hidden lg:table-cell font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span dir="ltr">{p.sku}</span>
                </TableCell>

                {/* Category (xl+) */}
                <TableCell className="hidden xl:table-cell">
                  <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300 truncate max-w-[140px]">
                    {p.subCategory || p.category}
                  </span>
                </TableCell>

                {/* Quantity */}
                <TableCell className="text-center">
                  <span
                    className={cn(
                      "inline-flex items-center justify-center min-w-[30px] px-2 py-0.5 rounded-lg text-xs font-bold border tabular-nums",
                      isOutOfStock
                        ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400"
                        : isLowStock
                          ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400"
                    )}
                  >
                    {p.quantity}
                  </span>
                </TableCell>

                {/* Purchase Price (1440px+) */}
                <TableCell className="hidden min-[1440px]:table-cell text-end font-mono text-xs text-slate-600 dark:text-slate-400">
                  <span dir="ltr">{formatCurrency(p.purchasePrice)}</span>
                </TableCell>

                {/* Sale Price */}
                <TableCell className="text-end">
                  <div className="flex flex-col items-end" dir="ltr">
                    <span className="font-mono text-xs font-bold text-[#111B35] dark:text-white">
                      {formatCurrency(p.promotionalPrice || p.salePrice)}
                    </span>
                    {p.promotionalPrice && (
                      <span className="font-mono text-[10px] line-through text-slate-400">
                        {formatCurrency(p.salePrice)}
                      </span>
                    )}
                  </div>
                </TableCell>

                {/* Stock / Availability Status */}
                <TableCell className="text-center">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold border whitespace-nowrap",
                      isOutOfStock
                        ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400"
                        : isLowStock
                          ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400"
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        isOutOfStock ? "bg-red-500" : isLowStock ? "bg-amber-500" : "bg-emerald-500"
                      )}
                    />
                    {isOutOfStock
                      ? t("Rupture", "منعدمة")
                      : isLowStock
                        ? t("Faible", "محدودة")
                        : t("En stock", "متوفرة")}
                  </span>
                </TableCell>

                {/* Brand (1440px+) */}
                <TableCell className="hidden min-[1440px]:table-cell text-xs font-medium text-slate-700 dark:text-slate-300">
                  {p.brand}
                </TableCell>

                {/* Actions: Quick Eye + Edit + More Menu */}
                <TableCell className="text-end">
                  <div className="inline-flex items-center justify-end gap-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onView(p)}
                      className="h-8 w-8 rounded-lg text-slate-400 hover:text-[#155DFC]"
                      title={t("Détails rapides", "معاينة")}
                      aria-label={t(`Aperçu de ${p.name}`, `معاينة ${p.name}`)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </Button>

                    <Button
                      asChild
                      variant="ghost"
                      size="icon-sm"
                      className="hidden sm:inline-flex h-8 w-8 rounded-lg text-slate-400 hover:text-[#155DFC]"
                      title={t("Modifier", "تعديل")}
                    >
                      <Link href={`/products/${p.id}/edit`}>
                        <Edit2 className="h-3.5 w-3.5" />
                      </Link>
                    </Button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="h-8 w-8 rounded-lg text-slate-400 hover:text-slate-700"
                          aria-label={t(`Actions pour ${p.name}`, `خدمات ل ${p.name}`)}
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-lg">
                        <DropdownMenuItem asChild>
                          <Link
                            href={`/products/${p.id}`}
                            className="flex items-center gap-2 cursor-pointer text-xs"
                          >
                            <Eye className="h-3.5 w-3.5 text-slate-400" />
                            <span>{t("Page complète", "صفحة السلعة")}</span>
                          </Link>
                        </DropdownMenuItem>

                        <DropdownMenuItem asChild>
                          <Link
                            href={`/products/${p.id}/edit`}
                            className="flex items-center gap-2 cursor-pointer text-xs"
                          >
                            <Edit2 className="h-3.5 w-3.5 text-slate-400" />
                            <span>{t("Modifier", "تعديل")}</span>
                          </Link>
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() => onPrintLabel(p)}
                          className="flex items-center gap-2 cursor-pointer text-xs"
                        >
                          <Printer className="h-3.5 w-3.5 text-slate-400" />
                          <span>{t("Imprimer étiquette", "طباعة ليتيكيت")}</span>
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() => onDuplicate(p.id)}
                          className="flex items-center gap-2 cursor-pointer text-xs"
                        >
                          <Copy className="h-3.5 w-3.5 text-slate-400" />
                          <span>{t("Dupliquer", "نسخ")}</span>
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem
                          onClick={() => onDelete(p)}
                          className="flex items-center gap-2 cursor-pointer text-xs text-red-600 focus:text-red-700 focus:bg-red-50 dark:focus:bg-red-950/30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>{t("Supprimer", "حذف")}</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            );
          })
        )}
      </TableBody>
    </Table>
  );
}
