"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useProductsStore } from "@/stores/products-store";
import { useCatalogStore } from "@/stores/catalog-store";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { PRODUCT_CATEGORIES } from "@/data/mock/products-data";
import { ProductCardGrid } from "./product-card-grid";
import { ProductDetailDrawer } from "./product-detail-drawer";
import { ProductsCategoryPanel } from "./products-category-panel";
import { ProductsMobileList } from "./products-mobile-list";
import {
  ProductsTableFilters,
  type PriceRangeFilter,
} from "./products-table-filters";
import { ProductsTableList } from "./products-table-list";
import { ProductsTablePagination } from "./products-table-pagination";
import { ProductsTableDialogs } from "./products-table-dialogs";
import type { Product } from "@/types/product";

export function ProductsTable() {
  const { t } = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    products,
    searchQuery,
    selectedCategory,
    selectedBrand,
    selectedStockStatus,
    selectedIds,
    setSearchQuery,
    setSelectedCategory,
    setSelectedBrand,
    setSelectedStockStatus,
    resetFilters: storeResetFilters,
    toggleRowSelection,
    selectAllRows,
    clearRowSelection,
    deleteProduct,
    deleteProducts,
    duplicateProduct,
  } = useProductsStore();
  const { categories } = useCatalogStore();

  const categoriesList = categories.length > 0 ? categories : PRODUCT_CATEGORIES;

  const [priceRange, setPriceRange] = React.useState<PriceRangeFilter>("all");
  const [categoryPanelOpen, setCategoryPanelOpen] = React.useState(false);

  // Sorting
  const [sortField, setSortField] = React.useState<keyof Product>("createdAt");
  const [sortDirection, setSortDirection] = React.useState<"asc" | "desc">("desc");

  // Pagination
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(20);

  const categoryParam = searchParams.get("category");
  const brandParam = searchParams.get("brand");

  React.useEffect(() => {
    if (categoryParam) {
      setSelectedCategory(categoryParam);
      if (!brandParam) setSelectedBrand("all");
    } else if (brandParam) {
      setSelectedBrand(brandParam);
      if (!categoryParam) setSelectedCategory("all");
    }
  }, [categoryParam, brandParam, setSelectedCategory, setSelectedBrand]);

  // Desktop/Tablet view: default to table ("list") to match enterprise reference
  const [view, setView] = React.useState<"cards" | "list">("list");

  const [detailProduct, setDetailProduct] = React.useState<Product | null>(null);
  const [printProduct, setPrintProduct] = React.useState<Product | null>(null);
  const [deleteCandidate, setDeleteCandidate] = React.useState<Product | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = React.useState(false);

  const resetFilters = () => {
    storeResetFilters();
    setPriceRange("all");
    setPage(1);
  };

  // Filter products
  const filteredProducts = React.useMemo(() => {
    return products.filter((p) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesSku = p.sku.toLowerCase().includes(q);
        const matchesBarcode = p.barcode.toLowerCase().includes(q);
        const matchesRef = p.internalReference.toLowerCase().includes(q);
        if (!matchesName && !matchesSku && !matchesBarcode && !matchesRef) {
          return false;
        }
      }

      if (selectedCategory !== "all" && p.category !== selectedCategory) {
        return false;
      }

      if (selectedBrand !== "all" && p.brand !== selectedBrand) {
        return false;
      }

      if (selectedStockStatus !== "all") {
        if (selectedStockStatus === "in_stock" && p.quantity <= p.alertThreshold) {
          return false;
        }
        if (
          selectedStockStatus === "low_stock" &&
          (p.quantity > p.alertThreshold || p.quantity === 0)
        ) {
          return false;
        }
        if (selectedStockStatus === "out_of_stock" && p.quantity > 0) {
          return false;
        }
      }

      if (priceRange !== "all") {
        const price =
          typeof p.promotionalPrice === "number" && p.promotionalPrice > 0
            ? p.promotionalPrice
            : p.salePrice;
        if (priceRange === "under_1000" && price >= 1000) return false;
        if (priceRange === "1000_5000" && (price < 1000 || price > 5000)) return false;
        if (priceRange === "over_5000" && price <= 5000) return false;
      }

      return true;
    });
  }, [products, searchQuery, selectedCategory, selectedBrand, selectedStockStatus, priceRange]);

  // Sort
  const sortedProducts = React.useMemo(() => {
    return [...filteredProducts].sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];

      if (typeof valA === "string" && typeof valB === "string") {
        return sortDirection === "asc"
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      }
      if (typeof valA === "number" && typeof valB === "number") {
        return sortDirection === "asc" ? valA - valB : valB - valA;
      }
      return 0;
    });
  }, [filteredProducts, sortField, sortDirection]);

  // Paginate
  const totalPages = Math.ceil(sortedProducts.length / pageSize) || 1;
  const paginatedProducts = React.useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedProducts.slice(start, start + pageSize);
  }, [sortedProducts, page, pageSize]);

  const handleSort = (field: keyof Product) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const isAllSelected =
    paginatedProducts.length > 0 &&
    paginatedProducts.every((p) => selectedIds.includes(p.id));

  const handleSelectAll = () => {
    if (isAllSelected) {
      clearRowSelection();
    } else {
      selectAllRows(paginatedProducts.map((p) => p.id));
    }
  };

  const handleDuplicate = (id: string) => {
    const duplicated = duplicateProduct(id);
    if (duplicated) {
      toast.success(
        t(`Produit dupliqué : "${duplicated.name}"`, `درنا نسخة من "${duplicated.name}"`),
        {
          description: t(
            `Nouveau SKU généré : ${duplicated.sku}`,
            `الكود الجديد ديالها: ${duplicated.sku}`
          ),
          action: {
            label: t("Modifier", "بدّل فيها"),
            onClick: () => router.push(`/products/${duplicated.id}/edit`),
          },
        }
      );
    }
  };

  const handleConfirmDelete = () => {
    if (deleteCandidate) {
      deleteProduct(deleteCandidate.id);
      toast.success(
        t(
          `Produit "${deleteCandidate.name}" supprimé.`,
          `"${deleteCandidate.name}" تمسحات من الكاطالوݣ.`
        )
      );
      setDeleteCandidate(null);
    }
  };

  const handleConfirmBulkDelete = () => {
    const count = selectedIds.length;
    deleteProducts(selectedIds);
    toast.success(t(`${count} produit(s) supprimé(s).`, `تمسحو ${count} ديال السلع.`));
    setBulkDeleteOpen(false);
  };

  const handleExportSelected = () => {
    const toExport = products.filter((p) => selectedIds.includes(p.id));
    if (toExport.length === 0) return;

    const headers = t(
      "SKU,Nom,Marque,Catégorie,Prix Achat (HT),Prix Vente (TTC),Quantité,Statut\n",
      "الكود,السمية,الماركة,النوع,ثمن الشرا,ثمن البيع,الكمية,الحالة\n"
    );
    const rows = toExport
      .map(
        (p) =>
          `"${p.sku}","${p.name}","${p.brand}","${p.category}",${p.purchasePrice},${p.salePrice},${p.quantity},"${p.status}"`
      )
      .join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `produits_selection_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(
      t(
        `${toExport.length} produit(s) exporté(s) en CSV.`,
        `خرجنا ${toExport.length} ديال السلع ف فيشي Excel.`
      )
    );
  };

  return (
    <div className="flex items-start gap-4">
      {/* Permanent Category Panel on 1440px+, Collapsible on 1024px-1439px */}
      <div
        className={cn(
          "hidden min-[1440px]:block",
          categoryPanelOpen && "lg:block"
        )}
      >
        <ProductsCategoryPanel
          products={products}
          categories={categoriesList}
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => {
            setSelectedCategory(cat);
            setPage(1);
          }}
          collapsible={categoryPanelOpen}
          onCollapse={() => setCategoryPanelOpen(false)}
        />
      </div>

      {/* Main Product Area */}
      <div className="flex-1 min-w-0 space-y-3.5">
        <ProductsTableFilters
          searchQuery={searchQuery}
          onSearchChange={(val) => {
            setSearchQuery(val);
            setPage(1);
          }}
          selectedCategory={selectedCategory}
          onCategoryChange={(val) => {
            setSelectedCategory(val);
            setPage(1);
          }}
          selectedBrand={selectedBrand}
          onBrandChange={(val) => {
            setSelectedBrand(val);
            setPage(1);
          }}
          selectedStockStatus={selectedStockStatus}
          onStockStatusChange={(val) => {
            setSelectedStockStatus(val);
            setPage(1);
          }}
          priceRange={priceRange}
          onPriceRangeChange={(val) => {
            setPriceRange(val);
            setPage(1);
          }}
          view={view}
          onViewChange={setView}
          categoryPanelOpen={categoryPanelOpen}
          onToggleCategoryPanel={() => setCategoryPanelOpen((prev) => !prev)}
          onResetFilters={resetFilters}
          selectedCount={selectedIds.length}
          onExportSelected={handleExportSelected}
          onBulkDeleteOpen={() => setBulkDeleteOpen(true)}
          onClearSelection={clearRowSelection}
        />

        {/* Mobile (< 768px): Dedicated Compact Product Cards */}
        <div className="md:hidden space-y-3">
          <ProductsMobileList
            products={paginatedProducts}
            onView={setDetailProduct}
            onPrintLabel={setPrintProduct}
            onDuplicate={handleDuplicate}
            onDelete={setDeleteCandidate}
            onResetFilters={resetFilters}
          />
          <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
            <ProductsTablePagination
              page={page}
              pageSize={pageSize}
              totalItems={sortedProducts.length}
              totalPages={totalPages}
              view="cards"
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          </div>
        </div>

        {/* Tablet & Desktop (>= 768px): Table or Card Grid */}
        <div className="hidden md:block space-y-3.5">
          {view === "cards" && (
            <ProductCardGrid
              products={paginatedProducts}
              selectedIds={selectedIds}
              onToggleSelect={toggleRowSelection}
              onView={setDetailProduct}
              onPrintLabel={setPrintProduct}
              onDuplicate={(product) => handleDuplicate(product.id)}
              onDelete={setDeleteCandidate}
            />
          )}

          <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
            {view === "list" && (
              <ProductsTableList
                products={paginatedProducts}
                selectedIds={selectedIds}
                isAllSelected={isAllSelected}
                onSelectAll={handleSelectAll}
                onToggleSelect={toggleRowSelection}
                onSort={handleSort}
                onResetFilters={resetFilters}
                onView={setDetailProduct}
                onPrintLabel={setPrintProduct}
                onDuplicate={handleDuplicate}
                onDelete={setDeleteCandidate}
              />
            )}

            <ProductsTablePagination
              page={page}
              pageSize={pageSize}
              totalItems={sortedProducts.length}
              totalPages={totalPages}
              view={view}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          </div>
        </div>
      </div>

      <ProductDetailDrawer
        product={detailProduct}
        open={!!detailProduct}
        onOpenChange={(open) => {
          if (!open) setDetailProduct(null);
        }}
        onPrintLabel={(p) => {
          setDetailProduct(null);
          setPrintProduct(p);
        }}
      />

      <ProductsTableDialogs
        printProduct={printProduct}
        onClosePrint={() => setPrintProduct(null)}
        deleteCandidate={deleteCandidate}
        onCloseDelete={() => setDeleteCandidate(null)}
        onConfirmDelete={handleConfirmDelete}
        bulkDeleteOpen={bulkDeleteOpen}
        onBulkDeleteOpenChange={setBulkDeleteOpen}
        selectedCount={selectedIds.length}
        onConfirmBulkDelete={handleConfirmBulkDelete}
      />
    </div>
  );
}
