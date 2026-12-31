"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useProductsStore } from "@/stores/products-store";
import { getStockLevel, type StockLevelId } from "@/lib/stock-display";
import { useLocale } from "@/lib/i18n";
import { InventoryHeader } from "./inventory-header";
import { InventoryStats } from "./inventory-stats";
import {
  InventoryProductList,
  type InventorySortField,
} from "./inventory-product-list";
import { InventoryDetailPanel } from "./inventory-detail-panel";
import { QuickEntryModal } from "./quick-entry-modal";
import { QuickExitModal } from "./quick-exit-modal";
import { StockAdjustmentModal } from "./stock-adjustment-modal";
import type { Product } from "@/types/product";

const PAGE_SIZE = 10;

export function InventoryWorkspace() {
  const { t, locale, isDarija } = useLocale();
  const products = useProductsStore((state) => state.products);

  const [searchQuery, setSearchQuery] = React.useState("");
  const deferredSearch = React.useDeferredValue(searchQuery);
  const [categoryFilter, setCategoryFilter] = React.useState<string>("all");
  const [levelFilter, setLevelFilter] = React.useState<StockLevelId | "all">("all");
  const [sortField, setSortField] = React.useState<InventorySortField>("quantity");
  const [sortDirection, setSortDirection] = React.useState<"asc" | "desc">("asc");
  const [page, setPage] = React.useState(1);

  // Selected product (never auto-modified without user intent)
  const [selectedProductId, setSelectedProductId] = React.useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  // Full modals for serial/advanced entry, exit, and manual adjustment
  const [modalProduct, setModalProduct] = React.useState<Product | null>(null);
  const [entryOpen, setEntryOpen] = React.useState(false);
  const [exitOpen, setExitOpen] = React.useState(false);
  const [adjustOpen, setAdjustOpen] = React.useState(false);

  const selectedProduct = React.useMemo(
    () => products.find((p) => p.id === selectedProductId) ?? null,
    [products, selectedProductId]
  );

  // Category options with counts
  const categoryOptions = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      const cat = p.category || t("Sans catégorie", "بلا نوع");
      map.set(cat, (map.get(cat) ?? 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [products, t]);

  // Filter & Sort
  const filteredProducts = React.useMemo(() => {
    const q = deferredSearch.toLowerCase().trim();
    const list = products.filter((p) => {
      if (categoryFilter !== "all") {
        const cat = p.category || t("Sans catégorie", "بلا نوع");
        if (cat !== categoryFilter) return false;
      }
      if (levelFilter !== "all") {
        const lvl = getStockLevel(p, locale).id;
        if (levelFilter === "low") {
          if (lvl !== "low" && lvl !== "critical") return false;
        } else if (lvl !== levelFilter) {
          return false;
        }
      }
      if (q) {
        const haystack = [
          p.name,
          p.sku,
          p.barcode,
          p.internalReference,
          p.brand,
          p.category,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortField === "name") {
        return sortDirection === "asc"
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name);
      }
      const valA =
        sortField === "totalValue"
          ? a.quantity * (a.purchasePrice || 0)
          : a[sortField] || 0;
      const valB =
        sortField === "totalValue"
          ? b.quantity * (b.purchasePrice || 0)
          : b[sortField] || 0;
      return sortDirection === "asc" ? valA - valB : valB - valA;
    });
  }, [products, categoryFilter, levelFilter, deferredSearch, sortField, sortDirection, locale, t]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedProducts = React.useMemo(
    () =>
      filteredProducts.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
      ),
    [filteredProducts, currentPage]
  );

  const handleSort = (field: InventorySortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProductId(product.id);
    // On < 1280px (where the side-by-side detail panel is hidden), open the responsive drawer
    if (typeof window !== "undefined" && window.innerWidth < 1280) {
      setDrawerOpen(true);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("all");
    setLevelFilter("all");
    setPage(1);
  };

  return (
    <div dir={isDarija ? "rtl" : "ltr"} className="space-y-4">
      <InventoryHeader />

      <InventoryStats
        activeLevelFilter={levelFilter}
        onSelectLevelFilter={(lvl) => {
          setLevelFilter((prev) => (prev === lvl && lvl !== "all" ? "all" : lvl));
          setPage(1);
        }}
      />

      {/* Master-Detail Split View */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left Panel (~52-58% on xl+) */}
        <div className="xl:col-span-7 min-w-0">
          <InventoryProductList
            products={paginatedProducts}
            totalFilteredCount={filteredProducts.length}
            selectedProductId={selectedProductId}
            onSelectProduct={handleSelectProduct}
            searchQuery={searchQuery}
            onSearchChange={(val) => {
              setSearchQuery(val);
              setPage(1);
            }}
            categoryFilter={categoryFilter}
            onCategoryChange={(val) => {
              setCategoryFilter(val);
              setPage(1);
            }}
            categoryOptions={categoryOptions}
            levelFilter={levelFilter}
            onLevelFilterChange={(val) => {
              setLevelFilter(val);
              setPage(1);
            }}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
            page={currentPage}
            pageSize={PAGE_SIZE}
            totalPages={totalPages}
            onPageChange={setPage}
            onResetFilters={handleResetFilters}
          />
        </div>

        {/* Right Panel (~42-48% on xl+, sticky) */}
        <div className="hidden xl:block xl:col-span-5 xl:sticky xl:top-20">
          <InventoryDetailPanel
            product={selectedProduct}
            onOpenFullEntryModal={(p) => {
              setModalProduct(p);
              setEntryOpen(true);
            }}
            onOpenFullExitModal={(p) => {
              setModalProduct(p);
              setExitOpen(true);
            }}
            onOpenAdjustModal={(p) => {
              setModalProduct(p);
              setAdjustOpen(true);
            }}
          />
        </div>
      </div>

      {/* Responsive Drawer / Bottom Sheet for Tablet & Mobile (< 1280px) */}
      <DialogPrimitive.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] xl:hidden" />
          <DialogPrimitive.Content
            dir={isDarija ? "rtl" : "ltr"}
            className="fixed inset-x-0 bottom-0 z-50 max-h-[90dvh] overflow-y-auto rounded-t-3xl bg-[#F6F8FC] p-4 shadow-2xl md:inset-y-0 md:inset-x-auto md:end-0 md:w-full md:max-w-lg md:rounded-none md:rounded-s-3xl dark:bg-[#070D19] xl:hidden"
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
              <DialogPrimitive.Title className="text-sm font-bold text-[#111B35] dark:text-white">
                {t("Gestion du stock produit", "تدبير ستوك السلعة")}
              </DialogPrimitive.Title>
              <DialogPrimitive.Close
                className="h-10 w-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:bg-slate-900 dark:border-slate-700"
                aria-label={t("Fermer", "إغلاق")}
              >
                <X className="h-4 w-4" />
              </DialogPrimitive.Close>
            </div>

            <InventoryDetailPanel
              product={selectedProduct}
              onOpenFullEntryModal={(p) => {
                setModalProduct(p);
                setEntryOpen(true);
              }}
              onOpenFullExitModal={(p) => {
                setModalProduct(p);
                setExitOpen(true);
              }}
              onOpenAdjustModal={(p) => {
                setModalProduct(p);
                setAdjustOpen(true);
              }}
            />
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      {/* Modals for detailed entry, exit, and manual adjustment */}
      <QuickEntryModal
        product={modalProduct}
        open={entryOpen}
        onOpenChange={setEntryOpen}
      />
      <QuickExitModal
        product={modalProduct}
        open={exitOpen}
        onOpenChange={setExitOpen}
      />
      <StockAdjustmentModal
        product={modalProduct}
        open={adjustOpen}
        onOpenChange={setAdjustOpen}
      />
    </div>
  );
}
