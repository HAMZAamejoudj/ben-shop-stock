"use client";

import * as React from "react";
import {
  Search,
  Trash2,
  RotateCcw,
  LayoutGrid,
  List,
  Download,
  SlidersHorizontal,
  PanelLeft,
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
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useLocale } from "@/lib/i18n";
import { PRODUCT_CATEGORIES, PRODUCT_BRANDS } from "@/data/mock/products-data";
import { useCatalogStore } from "@/stores/catalog-store";

export type PriceRangeFilter = "all" | "under_1000" | "1000_5000" | "over_5000";

interface ProductsTableFiltersProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedCategory: string;
  onCategoryChange: (val: string) => void;
  selectedBrand: string;
  onBrandChange: (val: string) => void;
  selectedStockStatus: string;
  onStockStatusChange: (val: string) => void;
  priceRange: PriceRangeFilter;
  onPriceRangeChange: (val: PriceRangeFilter) => void;
  view: "cards" | "list";
  onViewChange: (view: "cards" | "list") => void;
  categoryPanelOpen: boolean;
  onToggleCategoryPanel: () => void;
  onResetFilters: () => void;
  selectedCount: number;
  onExportSelected: () => void;
  onBulkDeleteOpen: () => void;
  onClearSelection: () => void;
}

export function ProductsTableFilters({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedBrand,
  onBrandChange,
  selectedStockStatus,
  onStockStatusChange,
  priceRange,
  onPriceRangeChange,
  view,
  onViewChange,
  categoryPanelOpen,
  onToggleCategoryPanel,
  onResetFilters,
  selectedCount,
  onExportSelected,
  onBulkDeleteOpen,
  onClearSelection,
}: ProductsTableFiltersProps) {
  const { t } = useLocale();
  const { categories, brands } = useCatalogStore();
  const [filterDrawerOpen, setFilterDrawerOpen] = React.useState(false);

  const categoriesList = categories.length > 0 ? categories : PRODUCT_CATEGORIES;
  const brandsList = brands.length > 0 ? brands : PRODUCT_BRANDS;

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) +
    (selectedBrand !== "all" ? 1 : 0) +
    (selectedStockStatus !== "all" ? 1 : 0) +
    (priceRange !== "all" ? 1 : 0);

  const hasActiveFilters = Boolean(searchQuery) || activeFilterCount > 0;

  return (
    <>
      <div className="rounded-2xl border border-[#E8EEF5] bg-white p-3 sm:p-3.5 shadow-xs flex flex-wrap items-center justify-between gap-2.5 dark:border-[#1A2E54] dark:bg-[#0B1528]">
        {/* Left: Category Panel Toggle (1024-1439px) + Search Input */}
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onToggleCategoryPanel}
            className={cn(
              "hidden lg:inline-flex min-[1440px]:hidden h-9 rounded-xl text-xs gap-1.5 shrink-0",
              categoryPanelOpen && "bg-blue-50 border-blue-200 text-[#155DFC] dark:bg-blue-950/50 dark:border-blue-800"
            )}
            title={t("Afficher/masquer les catégories", "إظهار/إخفاء الأقسام")}
          >
            <PanelLeft className="h-3.5 w-3.5" />
            <span>{t("Catégories", "الأقسام")}</span>
          </Button>

          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            <Input
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t(
                "Rechercher par nom, SKU, code-barres...",
                "قلّب على سلعة، كود، ولا باركود..."
              )}
              className="ps-9 h-11 md:h-9 rounded-xl text-xs"
            />
          </div>
        </div>

        {/* Mobile / Tablet Quick Category Selector (< 1024px) */}
        <div className="w-full sm:w-44 lg:hidden">
          <SearchableSelect
            value={selectedCategory}
            onValueChange={onCategoryChange}
            placeholder={t("Catégorie", "القسم")}
            searchPlaceholder={t("Chercher...", "قلّب...")}
            emptyText={t("Aucun résultat", "ما كاين والو")}
            className="rounded-xl text-xs h-11 md:h-9"
            options={[
              { value: "all", label: t("Toutes les catégories", "كاع الأقسام") },
              ...categoriesList.map((c) => ({ value: c.name, label: c.name })),
            ]}
          />
        </div>

        {/* Desktop Inline Filters (1280px+) */}
        <div className="hidden xl:flex items-center gap-2">
          <div className="w-36">
            <SearchableSelect
              value={selectedBrand}
              onValueChange={onBrandChange}
              placeholder={t("Marque", "الماركة")}
              searchPlaceholder={t("Chercher...", "قلّب...")}
              emptyText={t("Aucun résultat", "ما كاين والو")}
              className="rounded-xl text-xs h-9"
              options={[
                { value: "all", label: t("Toutes marques", "الماركة (الكل)") },
                ...brandsList.map((b) => ({ value: b.name, label: b.name })),
              ]}
            />
          </div>

          <Select value={selectedStockStatus} onValueChange={onStockStatusChange}>
            <SelectTrigger className="w-36 rounded-xl text-xs h-9">
              <SelectValue placeholder={t("Stock", "الحالة")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("Tous les stocks", "الحالة (الكل)")}</SelectItem>
              <SelectItem value="in_stock">{t("En stock", "متوفرة")}</SelectItem>
              <SelectItem value="low_stock">{t("Stock faible", "منخفضة")}</SelectItem>
              <SelectItem value="out_of_stock">{t("Rupture", "منعدمة")}</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={priceRange}
            onValueChange={(val) => onPriceRangeChange(val as PriceRangeFilter)}
          >
            <SelectTrigger className="w-36 rounded-xl text-xs h-9">
              <SelectValue placeholder={t("Prix", "مدى الثمن")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("Tous les prix", "كل الأثمنة")}</SelectItem>
              <SelectItem value="under_1000">{t("< 1 000 DH", "قل من 1 000 DH")}</SelectItem>
              <SelectItem value="1000_5000">{t("1 000 – 5 000 DH", "1 000 – 5 000 DH")}</SelectItem>
              <SelectItem value="over_5000">{t("> 5 000 DH", "كتر من 5 000 DH")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Right Controls: Filter Drawer Button + View Toggle + Reset */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => setFilterDrawerOpen(true)}
            className={cn(
              "h-11 md:h-9 rounded-xl text-xs gap-1.5 px-3",
              activeFilterCount > 0 && "border-[#155DFC] text-[#155DFC] bg-blue-50/50 dark:bg-blue-950/30"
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

          {/* View Toggle (hidden on mobile < 768px where dedicated mobile cards are shown) */}
          <div className="hidden md:flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-[#1A2E54] dark:bg-slate-900/40">
            <button
              type="button"
              onClick={() => onViewChange("list")}
              aria-pressed={view === "list"}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors",
                view === "list"
                  ? "bg-white text-[#155DFC] shadow-xs dark:bg-slate-800"
                  : "text-slate-500 hover:text-slate-800"
              )}
              title={t("Vue tableau", "عرض الجدول")}
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onViewChange("cards")}
              aria-pressed={view === "cards"}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors",
                view === "cards"
                  ? "bg-white text-[#155DFC] shadow-xs dark:bg-slate-800"
                  : "text-slate-500 hover:text-slate-800"
              )}
              title={t("Vue cartes", "عرض الكاردات")}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              onClick={onResetFilters}
              className="h-11 md:h-9 px-2.5 text-xs text-slate-500 hover:text-slate-900 gap-1 rounded-xl"
              title={t("Réinitialiser les filtres", "مسح الفلاتر")}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#081A3B] px-4 py-2.5 text-white shadow-lg">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#155DFC] text-xs font-bold">
              {selectedCount}
            </span>
            <span className="text-xs font-medium">
              {t(
                `produit${selectedCount > 1 ? "s" : ""} sélectionné${selectedCount > 1 ? "s" : ""}`,
                "سلعة مختارة"
              )}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={onExportSelected}
              className="h-8 rounded-lg text-xs gap-1.5"
            >
              <Download className="h-3.5 w-3.5" />
              {t("Exporter", "تصدير")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={onBulkDeleteOpen}
              className="h-8 rounded-lg text-xs gap-1.5"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t("Supprimer", "حذف")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={onClearSelection}
              className="h-8 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/10"
            >
              {t("Annuler", "إلغاء")}
            </Button>
          </div>
        </div>
      )}

      {/* Dedicated Filter Drawer Dialog (for Mobile, Tablet & Advanced Filters) */}
      <Dialog open={filterDrawerOpen} onOpenChange={setFilterDrawerOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">
              {t("Filtres avancés", "فلاتر متقدمة")}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {t(
                "Affinez la liste des produits par catégorie, marque, stock et prix.",
                "صفّي السلعة على حساب القسم، الماركة، الستوك والثمن."
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Catégorie", "القسم")}</Label>
              <SearchableSelect
                value={selectedCategory}
                onValueChange={onCategoryChange}
                placeholder={t("Toutes les catégories", "كاع الأقسام")}
                searchPlaceholder={t("Chercher...", "قلّب...")}
                emptyText={t("Aucun résultat", "ما كاين والو")}
                className="rounded-xl text-xs h-10"
                options={[
                  { value: "all", label: t("Toutes les catégories", "كاع الأقسام") },
                  ...categoriesList.map((c) => ({ value: c.name, label: c.name })),
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Marque", "الماركة")}</Label>
              <SearchableSelect
                value={selectedBrand}
                onValueChange={onBrandChange}
                placeholder={t("Toutes les marques", "كاع الماركات")}
                searchPlaceholder={t("Chercher...", "قلّب...")}
                emptyText={t("Aucun résultat", "ما كاين والو")}
                className="rounded-xl text-xs h-10"
                options={[
                  { value: "all", label: t("Toutes les marques", "كاع الماركات") },
                  ...brandsList.map((b) => ({ value: b.name, label: b.name })),
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("État du stock", "حالة الستوك")}</Label>
              <Select value={selectedStockStatus} onValueChange={onStockStatusChange}>
                <SelectTrigger className="h-10 rounded-xl text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("Tous les stocks", "الكل")}</SelectItem>
                  <SelectItem value="in_stock">{t("En stock normal", "متوفرة")}</SelectItem>
                  <SelectItem value="low_stock">{t("Stock faible", "منخفضة")}</SelectItem>
                  <SelectItem value="out_of_stock">{t("Rupture de stock", "منعدمة")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">{t("Plage de prix", "مدى الثمن")}</Label>
              <Select
                value={priceRange}
                onValueChange={(val) => onPriceRangeChange(val as PriceRangeFilter)}
              >
                <SelectTrigger className="h-10 rounded-xl text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("Tous les prix", "كل الأثمنة")}</SelectItem>
                  <SelectItem value="under_1000">{t("Moins de 1 000 DH", "قل من 1 000 DH")}</SelectItem>
                  <SelectItem value="1000_5000">{t("1 000 – 5 000 DH", "1 000 – 5 000 DH")}</SelectItem>
                  <SelectItem value="over_5000">{t("Plus de 5 000 DH", "كتر من 5 000 DH")}</SelectItem>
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
              className="h-10 rounded-xl bg-[#155DFC] hover:bg-[#1047c7] text-white text-xs px-5"
            >
              {t("Appliquer", "تطبيق")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
