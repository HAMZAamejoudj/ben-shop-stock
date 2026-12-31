"use client";

import * as React from "react";
import {
  Search,
  Trash2,
  RotateCcw,
  LayoutGrid,
  List,
  Download,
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
import { SearchableSelect } from "@/components/ui/searchable-select";
import { cn } from "@/lib/utils";
import { useLocale } from "@/lib/i18n";
import { PRODUCT_CATEGORIES, PRODUCT_BRANDS } from "@/data/mock/products-data";

interface ProductsTableFiltersProps {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedCategory: string;
  onCategoryChange: (val: string) => void;
  selectedBrand: string;
  onBrandChange: (val: string) => void;
  selectedStockStatus: string;
  onStockStatusChange: (val: string) => void;
  view: "cards" | "list";
  onViewChange: (view: "cards" | "list") => void;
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
  view,
  onViewChange,
  onResetFilters,
  selectedCount,
  onExportSelected,
  onBulkDeleteOpen,
  onClearSelection,
}: ProductsTableFiltersProps) {
  const { t } = useLocale();

  const hasActiveFilters =
    Boolean(searchQuery) ||
    selectedCategory !== "all" ||
    selectedBrand !== "all" ||
    selectedStockStatus !== "all";

  return (
    <>
      {/* Filter and Search Bar */}
      <div className="rounded-2xl border border-[#E8EEF5] bg-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-3 dark:border-[#1A2E54] dark:bg-[#0B1528]">
        {/* Search */}
        <div className="relative min-w-[240px] flex-1 basis-64 md:max-w-md">
          <Search className="absolute start-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t(
              "Rechercher par nom, SKU, code-barres...",
              "قلّب بالسمية، بالكود، ولا بالكود بار..."
            )}
            className="ps-9 rounded-xl text-xs"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Category */}
          <div className="w-[200px]">
            <SearchableSelect
              value={selectedCategory}
              onValueChange={onCategoryChange}
              placeholder={t("Catégorie", "النوع")}
              searchPlaceholder={t("Chercher une catégorie...", "قلّب على نوع...")}
              emptyText={t("Aucun résultat", "ما كاين والو")}
              className="rounded-xl text-xs h-9"
              options={[
                { value: "all", label: t("Toutes les catégories", "كاع لانواع") },
                ...PRODUCT_CATEGORIES.map((c) => ({ value: c.name, label: c.name })),
              ]}
            />
          </div>

          {/* Brand */}
          <div className="w-[165px]">
            <SearchableSelect
              value={selectedBrand}
              onValueChange={onBrandChange}
              placeholder={t("Marque", "الماركة")}
              searchPlaceholder={t("Chercher une marque...", "قلّب على ماركة...")}
              emptyText={t("Aucun résultat", "ما كاين والو")}
              className="rounded-xl text-xs h-9"
              options={[
                { value: "all", label: t("Toutes les marques", "كاع الماركات") },
                ...PRODUCT_BRANDS.map((b) => ({ value: b.name, label: b.name })),
              ]}
            />
          </div>

          {/* Stock Status */}
          <Select value={selectedStockStatus} onValueChange={onStockStatusChange}>
            <SelectTrigger className="w-[150px] rounded-xl text-xs h-9">
              <SelectValue placeholder={t("État du stock", "حالة الستوك")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("Tous les stocks", "كاع الستوك")}</SelectItem>
              <SelectItem value="in_stock">{t("En stock normal", "كافياك مزيان")}</SelectItem>
              <SelectItem value="low_stock">{t("Stock faible", "قريبة تسالي")}</SelectItem>
              <SelectItem value="out_of_stock">{t("Rupture de stock", "سالات")}</SelectItem>
            </SelectContent>
          </Select>

          {/* Cards or table */}
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-[#1A2E54] dark:bg-slate-900/40">
            <button
              type="button"
              onClick={() => onViewChange("cards")}
              aria-pressed={view === "cards"}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors",
                view === "cards"
                  ? "bg-white text-[#155DFC] shadow-xs dark:bg-slate-800"
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              <LayoutGrid className="h-4 w-4" />
              <span className="hidden sm:inline">{t("Cartes", "كاردات")}</span>
            </button>
            <button
              type="button"
              onClick={() => onViewChange("list")}
              aria-pressed={view === "list"}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors",
                view === "list"
                  ? "bg-white text-[#155DFC] shadow-xs dark:bg-slate-800"
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              <List className="h-4 w-4" />
              <span className="hidden sm:inline">{t("Liste", "ليستة")}</span>
            </button>
          </div>

          {/* Reset Filters */}
          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onResetFilters}
              className="h-9 px-2.5 text-xs text-slate-500 hover:text-slate-900 gap-1 rounded-xl"
              title={t("Réinitialiser les filtres", "رجّع كلشي كيف ما كان")}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t("Effacer", "مسح الفيلتر")}</span>
            </Button>
          )}
        </div>
      </div>

      {/* Bulk Action Bar (Visible when rows are selected) */}
      {selectedCount > 0 && (
        <div className="flex items-center justify-between rounded-xl bg-[#081A3B] px-4 py-3 text-white shadow-lg animate-in fade-in-0 duration-200">
          <div className="flex items-center gap-3">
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
              variant="subtle"
              onClick={onExportSelected}
              className="h-8 rounded-lg text-xs gap-1.5 bg-white/10 hover:bg-white/20 text-white border-none"
            >
              <Download className="h-3.5 w-3.5" />
              {t("Exporter la sélection", "خرّجهم ف Excel")}
            </Button>

            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={onBulkDeleteOpen}
              className="h-8 rounded-lg text-xs gap-1.5"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t("Supprimer", "مسحهم")}
            </Button>

            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={onClearSelection}
              className="h-8 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/10"
            >
              {t("Désélectionner", "حيّد الختيار")}
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
