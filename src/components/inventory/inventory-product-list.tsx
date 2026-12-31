"use client";

import * as React from "react";
import {
  Search,
  ArrowUpDown,
  RotateCcw,
  SlidersHorizontal,
  PackageSearch,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { thumbOf } from "@/lib/data/product-images";
import type { Product } from "@/types/product";
import type { StockLevelId } from "@/lib/stock-display";

export type InventorySortField = "name" | "quantity" | "purchasePrice" | "totalValue";

interface InventoryProductListProps {
  products: Product[];
  totalFilteredCount: number;
  selectedProductId: string | null;
  onSelectProduct: (product: Product) => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  categoryFilter: string;
  onCategoryChange: (val: string) => void;
  categoryOptions: Array<[string, number]>;
  levelFilter: StockLevelId | "all";
  onLevelFilterChange: (val: StockLevelId | "all") => void;
  sortField: InventorySortField;
  sortDirection: "asc" | "desc";
  onSort: (field: InventorySortField) => void;
  page: number;
  pageSize: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onResetFilters: () => void;
}

export function InventoryProductList({
  products,
  totalFilteredCount,
  selectedProductId,
  onSelectProduct,
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  categoryOptions,
  levelFilter,
  onLevelFilterChange,
  onSort,
  page,
  pageSize,
  totalPages,
  onPageChange,
  onResetFilters,
}: InventoryProductListProps) {
  const { t, isDarija } = useLocale();
  const [filterDrawerOpen, setFilterDrawerOpen] = React.useState(false);

  const hasActiveFilters =
    Boolean(searchQuery) || categoryFilter !== "all" || levelFilter !== "all";
  const activeFilterCount =
    (categoryFilter !== "all" ? 1 : 0) + (levelFilter !== "all" ? 1 : 0);

  const startItem = totalFilteredCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalFilteredCount);

  return (
    <div className="rounded-2xl border border-[#E8EEF5] bg-white shadow-xs overflow-hidden dark:border-[#1A2E54] dark:bg-[#0B1528] flex flex-col">
      {/* Search & Filters Toolbar */}
      <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t(
              "Rechercher par nom, SKU, code-barres, marque...",
              "قلّب هنا على سلعة (الاسم، الكود، الماركة...)"
            )}
            className="h-11 md:h-9 rounded-xl ps-9 text-xs"
          />
        </div>

        {/* Desktop Inline Category & Level Selectors */}
        <div className="hidden lg:flex items-center gap-2">
          <Select value={categoryFilter} onValueChange={onCategoryChange}>
            <SelectTrigger className="h-9 w-40 rounded-xl text-xs">
              <SelectValue placeholder={t("Catégorie", "كل الأنواع")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("Toutes catégories", "كلشي الأنواع")}</SelectItem>
              {categoryOptions.map(([cat, count]) => (
                <SelectItem key={cat} value={cat}>
                  {cat} ({count})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={levelFilter}
            onValueChange={(v) => onLevelFilterChange(v as StockLevelId | "all")}
          >
            <SelectTrigger className="h-9 w-36 rounded-xl text-xs">
              <SelectValue placeholder={t("Stock", "الحالة")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("Tout le stock", "كلشي")}</SelectItem>
              <SelectItem value="ok">{t("En stock", "موجودة")}</SelectItem>
              <SelectItem value="low">{t("Stock faible", "ناقصة")}</SelectItem>
              <SelectItem value="out">{t("Rupture", "سالية")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Tablet & Mobile Filter Drawer Trigger */}
        <Button
          type="button"
          variant="outline"
          onClick={() => setFilterDrawerOpen(true)}
          className={cn(
            "lg:hidden h-11 md:h-9 rounded-xl text-xs gap-1.5 px-3",
            activeFilterCount > 0 && "border-[#155DFC] text-[#155DFC] bg-blue-50/50"
          )}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>{t("Filtres", "فلاتر")}</span>
          {activeFilterCount > 0 && (
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#155DFC] px-1 text-[10px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </Button>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            onClick={onResetFilters}
            className="h-11 md:h-9 px-2.5 text-xs text-slate-500 hover:text-slate-900 rounded-xl"
            title={t("Réinitialiser", "مسح الفلاتر")}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {/* Desktop & Tablet Table (>= 768px) */}
      <div className="hidden md:block overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50/75 dark:bg-slate-900/50">
            <TableRow>
              <TableHead className="w-12" />
              <TableHead>
                <button
                  type="button"
                  onClick={() => onSort("name")}
                  className="flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-black dark:text-slate-300"
                >
                  {t("Produit", "السلعة")}
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </TableHead>
              <TableHead className="text-xs">{t("SKU", "الكود (SKU)")}</TableHead>
              <TableHead className="text-center">
                <button
                  type="button"
                  onClick={() => onSort("quantity")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-black dark:text-slate-300"
                >
                  {t("Stock", "الكمية")}
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </TableHead>
              <TableHead className="hidden lg:table-cell text-end">
                <button
                  type="button"
                  onClick={() => onSort("purchasePrice")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-black dark:text-slate-300"
                >
                  {t("Prix d'achat", "ثمن الشراء")}
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </TableHead>
              <TableHead className="hidden min-[1440px]:table-cell text-end">
                <button
                  type="button"
                  onClick={() => onSort("totalValue")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-black dark:text-slate-300"
                >
                  {t("Valeur stock", "قيمة المخزون")}
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-48 text-center">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <PackageSearch className="h-8 w-8 text-slate-300" />
                    <p className="text-sm font-semibold text-[#111B35] dark:text-white">
                      {t("Aucun produit trouvé", "ما لقينا حتى سلعة")}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={onResetFilters}
                      className="rounded-xl text-xs"
                    >
                      {t("Réinitialiser", "مسح الفلاتر")}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              products.map((p) => {
                const isSelected = p.id === selectedProductId;
                const isOut = p.quantity === 0;
                const isLow = p.quantity > 0 && p.quantity <= p.alertThreshold;
                const totalVal = p.quantity * (p.purchasePrice || 0);

                return (
                  <TableRow
                    key={p.id}
                    onClick={() => onSelectProduct(p)}
                    className={cn(
                      "cursor-pointer transition-colors",
                      isSelected
                        ? "bg-blue-50/90 hover:bg-blue-50 border-s-2 border-s-[#155DFC] dark:bg-blue-950/40"
                        : "hover:bg-slate-50/80 dark:hover:bg-slate-900/40"
                    )}
                  >
                    <TableCell className="py-2.5">
                      <div className="h-9 w-9 rounded-lg overflow-hidden bg-slate-50 border border-slate-200/80 p-0.5 flex items-center justify-center dark:bg-slate-900 dark:border-slate-800">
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
                            (e.target as HTMLImageElement).src =
                              "/images/products/placeholder.svg";
                          }}
                        />
                      </div>
                    </TableCell>

                    <TableCell className="py-2.5 max-w-[220px]">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#111B35] dark:text-white line-clamp-1">
                          {p.name}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {p.category}
                        </p>
                      </div>
                    </TableCell>

                    <TableCell className="py-2.5 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                      <span dir="ltr">{p.sku}</span>
                    </TableCell>

                    <TableCell className="py-2.5 text-center">
                      <span
                        className={cn(
                          "inline-flex items-center justify-center min-w-[30px] px-2 py-0.5 rounded-lg text-xs font-bold border tabular-nums",
                          isOut
                            ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400"
                            : isLow
                              ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400"
                        )}
                      >
                        {p.quantity}
                      </span>
                    </TableCell>

                    <TableCell className="hidden lg:table-cell py-2.5 text-end font-mono text-xs text-slate-600 dark:text-slate-300">
                      <span dir="ltr">{formatCurrency(p.purchasePrice, { showDecimals: false })}</span>
                    </TableCell>

                    <TableCell className="hidden min-[1440px]:table-cell py-2.5 text-end font-mono text-xs font-bold text-[#111B35] dark:text-white">
                      <span dir="ltr">{formatCurrency(totalVal, { showDecimals: false })}</span>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Dedicated Compact Inventory List (< 768px) */}
      <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
        {products.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-2">
            <PackageSearch className="h-8 w-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-[#111B35] dark:text-white">
              {t("Aucun produit trouvé", "ما لقينا حتى سلعة")}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={onResetFilters}
              className="min-h-[44px] rounded-xl text-xs"
            >
              {t("Réinitialiser", "مسح الفلاتر")}
            </Button>
          </div>
        ) : (
          products.map((p) => {
            const isOut = p.quantity === 0;
            const isLow = p.quantity > 0 && p.quantity <= p.alertThreshold;
            const isSelected = p.id === selectedProductId;

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectProduct(p)}
                className={cn(
                  "w-full text-start flex items-center gap-3 p-3 transition-colors active:bg-slate-50 dark:active:bg-slate-900",
                  isSelected && "bg-blue-50/70 dark:bg-blue-950/30"
                )}
              >
                <div className="h-12 w-12 shrink-0 rounded-xl overflow-hidden bg-slate-50 border border-slate-200/80 p-1 flex items-center justify-center dark:bg-slate-900 dark:border-slate-800">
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
                      (e.target as HTMLImageElement).src =
                        "/images/products/placeholder.svg";
                    }}
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <p className="text-sm font-bold text-[#111B35] dark:text-white line-clamp-1">
                    {p.name}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span
                      dir="ltr"
                      className="font-mono font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded"
                    >
                      {p.sku}
                    </span>
                    <span
                      className={cn(
                        "font-bold px-2 py-0.5 rounded-full",
                        isOut
                          ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-400"
                          : isLow
                            ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                            : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                      )}
                    >
                      {isOut
                        ? t("Rupture (0)", "سالية (0)")
                        : isLow
                          ? t(`Faible (${p.quantity})`, `ناقصة (${p.quantity})`)
                          : t(`Stock : ${p.quantity}`, `الستوك : ${p.quantity}`)}
                    </span>
                  </div>
                </div>

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <ChevronRight className={cn("h-5 w-5", isDarija && "rotate-180")} />
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {totalFilteredCount > 0 && (
        <div className="border-t border-slate-100 dark:border-slate-800">
          <PaginationBar
            currentPage={page}
            totalPages={totalPages}
            totalItems={totalFilteredCount}
            startItem={startItem}
            endItem={endItem}
            onPageChange={onPageChange}
          />
        </div>
      )}

      {/* Filter Drawer for Tablet & Mobile */}
      <Dialog open={filterDrawerOpen} onOpenChange={setFilterDrawerOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">
              {t("Filtrer le stock", "فلاتر الستوك")}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {t("Sélectionnez une catégorie ou un niveau de stock.", "ختار النوع ولا حالة الستوك.")}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Catégorie", "النوع")}</Label>
              <Select value={categoryFilter} onValueChange={onCategoryChange}>
                <SelectTrigger className="h-10 rounded-xl text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("Toutes catégories", "كلشي الأنواع")}</SelectItem>
                  {categoryOptions.map(([cat, count]) => (
                    <SelectItem key={cat} value={cat}>
                      {cat} ({count})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Niveau de stock", "حالة الستوك")}</Label>
              <Select
                value={levelFilter}
                onValueChange={(v) => onLevelFilterChange(v as StockLevelId | "all")}
              >
                <SelectTrigger className="h-10 rounded-xl text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("Tout le stock", "كلشي")}</SelectItem>
                  <SelectItem value="ok">{t("En stock", "موجودة")}</SelectItem>
                  <SelectItem value="low">{t("Stock faible", "ناقصة")}</SelectItem>
                  <SelectItem value="out">{t("Rupture", "سالية")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="flex-row justify-between gap-2 sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                onResetFilters();
                setFilterDrawerOpen(false);
              }}
              className="h-10 rounded-xl text-xs"
            >
              {t("Réinitialiser", "مسح الكل")}
            </Button>
            <Button
              type="button"
              onClick={() => setFilterDrawerOpen(false)}
              className="h-10 rounded-xl bg-[#155DFC] text-white text-xs px-5"
            >
              {t("Appliquer", "تطبيق")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
