"use client";

import { useState, useMemo, useEffect } from "react";
import { Search, RotateCcw, PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useProductsStore } from "@/stores/products-store";
import { getStockLevel, type StockLevelId } from "@/lib/stock-display";
import { useLocale } from "@/lib/i18n";
import { QuickEntryModal } from "./quick-entry-modal";
import { QuickExitModal } from "./quick-exit-modal";
import { StockAdjustmentModal } from "./stock-adjustment-modal";
import { StockCard } from "./inventory-stock-card";
import { ProductDetailDrawer } from "@/components/products/product-detail-drawer";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";

const PAGE_SIZE = 12;

export function InventoryCategoryView() {
  const { t, locale } = useLocale();
  const products = useProductsStore((state) => state.products);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [levelFilter, setLevelFilter] = useState<StockLevelId | "all">("all");
  const [page, setPage] = useState(1);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [entryOpen, setEntryOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, categoryFilter, levelFilter]);

  const openEntry = (p: Product) => {
    setSelectedProduct(p);
    setEntryOpen(true);
  };
  const openExit = (p: Product) => {
    setSelectedProduct(p);
    setExitOpen(true);
  };
  const openAdjust = (p: Product) => {
    setSelectedProduct(p);
    setAdjustOpen(true);
  };

  // Category chips with counts
  const categoryOptions = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      const cat = p.category || t("Sans catégorie", "بلا نوع");
      map.set(cat, (map.get(cat) ?? 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [products, t]);

  // Filtered & sorted products (urgent / low stock first)
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (categoryFilter !== "all") {
          const cat = p.category || t("Sans catégorie", "بلا نوع");
          if (cat !== categoryFilter) return false;
        }
        if (levelFilter !== "all" && getStockLevel(p, locale).id !== levelFilter) {
          return false;
        }
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const haystack = [p.name, p.sku, p.barcode, p.internalReference, p.brand, p.category]
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => a.quantity - b.quantity);
  }, [products, categoryFilter, levelFilter, searchQuery, locale, t]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );
  const startItem = filteredProducts.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(currentPage * PAGE_SIZE, filteredProducts.length);

  const hasActiveFilters =
    Boolean(searchQuery) || categoryFilter !== "all" || levelFilter !== "all";

  return (
    <div className="space-y-5">
      {/* Search + Category Pills + Level Filter */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t(
                "Chercher un article, une marque, un SKU ou scanner un code-barres…",
                "قلّب على سلعة، ماركة، SKU، ولا سكاني كود بار…"
              )}
              className="h-11 rounded-xl border-slate-200 pl-11 text-sm sm:text-base"
            />
          </div>

          <Select
            value={levelFilter}
            onValueChange={(v) => setLevelFilter(v as StockLevelId | "all")}
          >
            <SelectTrigger className="h-11 rounded-xl border-slate-200 text-sm lg:w-60">
              <SelectValue placeholder={t("Niveau de stock", "حالة الستوك")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("Tout le stock", "كلشي")}</SelectItem>
              <SelectItem value="out">{t("Épuisé — à commander", "سالات — كومندي دغيا")}</SelectItem>
              <SelectItem value="critical">{t("Presque fini", "قريبة تسالي")}</SelectItem>
              <SelectItem value="low">{t("Stock bas", "الستوك ناقص")}</SelectItem>
              <SelectItem value="ok">{t("Stock suffisant", "كافياك")}</SelectItem>
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setSearchQuery("");
                setCategoryFilter("all");
                setLevelFilter("all");
              }}
              className="h-11 shrink-0 gap-2 rounded-xl text-sm text-slate-600 hover:text-slate-900"
            >
              <RotateCcw className="h-4 w-4" />
              {t("Réinitialiser", "وري كلشي")}
            </Button>
          )}
        </div>

        {/* Category quick pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => setCategoryFilter("all")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              categoryFilter === "all"
                ? "bg-[#155DFC] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            )}
          >
            <span>{t("Toutes", "كلشي")}</span>
            <span className="tabular-nums opacity-80">{products.length}</span>
          </button>

          {categoryOptions.map(([cat, count]) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                categoryFilter === cat
                  ? "bg-[#155DFC] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              )}
            >
              <span>{cat}</span>
              <span className="tabular-nums opacity-80">{count}</span>
            </button>
          ))}
        </div>

        <p className="text-xs text-slate-500">
          {t(
            <>
              <span className="font-semibold text-slate-700 tabular-nums">
                {filteredProducts.length}
              </span>{" "}
              article{filteredProducts.length > 1 ? "s" : ""} trouvé
              {filteredProducts.length > 1 ? "s" : ""}
            </>,
            <>
              كاينين{" "}
              <span className="font-semibold text-slate-700 tabular-nums">
                {filteredProducts.length}
              </span>{" "}
              سلعة
            </>
          )}
        </p>
      </div>

      {/* Cards Grid */}
      {filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <PackageSearch className="h-12 w-12 text-slate-300" />
          <p className="text-lg font-semibold text-slate-700">
            {t("Aucun article trouvé", "ما لقينا حتى سلعة")}
          </p>
          <p className="max-w-sm text-sm text-slate-500">
            {t("Essayez un autre mot, ou affichez tout le stock.", "جرّب كلمة أخرى، ولا وري كلشي.")}
          </p>
          {hasActiveFilters && (
            <Button
              variant="outline"
              className="mt-1 rounded-xl"
              onClick={() => {
                setSearchQuery("");
                setCategoryFilter("all");
                setLevelFilter("all");
              }}
            >
              {t("Tout afficher", "وري كلشي")}
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {paginated.map((product) => (
              <StockCard
                key={product.id}
                product={product}
                onView={setDetailProduct}
                onEntry={openEntry}
                onExit={openExit}
                onAdjust={openAdjust}
              />
            ))}
          </div>

          {filteredProducts.length > PAGE_SIZE && (
            <PaginationBar
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredProducts.length}
              startItem={startItem}
              endItem={endItem}
              itemLabelFr="articles"
              itemLabelDarija="سلعة"
              onPageChange={setPage}
            />
          )}
        </>
      )}

      {/* Modals */}
      <QuickEntryModal
        product={selectedProduct}
        open={entryOpen}
        onOpenChange={setEntryOpen}
      />
      <QuickExitModal
        product={selectedProduct}
        open={exitOpen}
        onOpenChange={setExitOpen}
      />
      <StockAdjustmentModal
        product={selectedProduct}
        open={adjustOpen}
        onOpenChange={setAdjustOpen}
      />
      <ProductDetailDrawer
        product={detailProduct}
        open={detailProduct !== null}
        onOpenChange={(open) => {
          if (!open) setDetailProduct(null);
        }}
      />
    </div>
  );
}
