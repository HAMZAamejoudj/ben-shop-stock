"use client";

import * as React from "react";
import {
  FolderTree,
  Plus,
  AlertTriangle,
  Search,
  RotateCcw,
  List,
  LayoutGrid,
  Layers,
  Package,
  Boxes,
  Coins,
} from "lucide-react";
import { toast } from "sonner";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useCatalogStore } from "@/stores/catalog-store";
import { useProductsStore } from "@/stores/products-store";
import { useLocale } from "@/lib/i18n";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { CategoryFormDialog } from "./category-form-dialog";
import { CategoryCard } from "./category-card";
import { CategoriesTable } from "./categories-table";
import {
  CategoryDetailDrawer,
  UncategorizedProductsDialog,
} from "./category-detail-drawer";
import {
  computeCategoryStatsMap,
  getStockHealthTier,
} from "./category-stats-utils";
import type { ProductCategory } from "@/types/product";

type SortOption = "priority" | "name" | "articles" | "units" | "value";
type HealthFilter = "all" | "excellent" | "good" | "medium" | "low" | "alerts";

export function CategoriesView() {
  const { t, isDarija } = useLocale();
  const categories = useCatalogStore((s) => s.categories);
  const deleteCategory = useCatalogStore((s) => s.deleteCategory);
  const products = useProductsStore((s) => s.products);
  const updateProduct = useProductsStore((s) => s.updateProduct);

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ProductCategory | undefined>();
  const [pendingDelete, setPendingDelete] = React.useState<ProductCategory | null>(null);

  // Detail & Uncategorized Dialogs
  const [detailCategory, setDetailCategory] = React.useState<ProductCategory | null>(null);
  const [detailAlertsOnly, setDetailAlertsOnly] = React.useState(false);
  const [detailOpen, setDetailOpen] = React.useState(false);
  const [uncategorizedOpen, setUncategorizedOpen] = React.useState(false);

  // Search, Filters, Sort, View
  const [searchQuery, setSearchQuery] = React.useState("");
  const deferredSearch = React.useDeferredValue(searchQuery);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = React.useState("all");
  const [healthFilter, setHealthFilter] = React.useState<HealthFilter>("all");
  const [sortBy, setSortBy] = React.useState<SortOption>("priority");
  const [view, setView] = React.useState<"table" | "grid">("table");

  const statsMap = React.useMemo(
    () => computeCategoryStatsMap(categories, products),
    [categories, products]
  );

  const orphans = React.useMemo(() => {
    const known = new Set(categories.map((c) => c.name));
    return products.filter((p) => !known.has(p.category));
  }, [categories, products]);

  const totals = React.useMemo(() => {
    let units = 0;
    let value = 0;
    for (const p of products) {
      units += p.quantity || 0;
      value += (p.quantity || 0) * (p.purchasePrice || 0);
    }
    return {
      categories: categories.length,
      articles: products.length,
      units,
      value,
    };
  }, [categories.length, products]);

  const filteredCategories = React.useMemo(() => {
    const q = deferredSearch.toLowerCase().trim();

    const list = categories.filter((cat) => {
      if (selectedCategoryFilter !== "all" && cat.name !== selectedCategoryFilter) {
        return false;
      }

      if (q) {
        const matchesName = cat.name.toLowerCase().includes(q);
        const matchesSub = cat.subCategories.some((s) => s.toLowerCase().includes(q));
        if (!matchesName && !matchesSub) return false;
      }

      if (healthFilter !== "all") {
        const st = statsMap.get(cat.name);
        if (healthFilter === "alerts") {
          if ((st?.toReorder ?? 0) === 0) return false;
        } else {
          const tier = getStockHealthTier(st?.healthPct ?? null);
          if (tier !== healthFilter) return false;
        }
      }

      return true;
    });

    return [...list].sort((a, b) => {
      const stA = statsMap.get(a.name);
      const stB = statsMap.get(b.name);
      switch (sortBy) {
        case "priority":
          return (stB?.toReorder ?? 0) - (stA?.toReorder ?? 0) || a.name.localeCompare(b.name);
        case "articles":
          return (stB?.articles ?? 0) - (stA?.articles ?? 0);
        case "units":
          return (stB?.units ?? 0) - (stA?.units ?? 0);
        case "value":
          return (stB?.value ?? 0) - (stA?.value ?? 0);
        case "name":
        default:
          return a.name.localeCompare(b.name);
      }
    });
  }, [categories, deferredSearch, selectedCategoryFilter, healthFilter, sortBy, statsMap]);

  const hasActiveFilters =
    Boolean(searchQuery) ||
    selectedCategoryFilter !== "all" ||
    healthFilter !== "all";

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategoryFilter("all");
    setHealthFilter("all");
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const result = deleteCategory(pendingDelete.id);
    if (result.success) {
      toast.success(
        t(
          `Catégorie "${pendingDelete.name}" supprimée.`,
          `الكاتيكوري "${pendingDelete.name}" تمسحات.`
        )
      );
    } else {
      toast.error(result.error ?? t("Suppression impossible.", "ما قدرناش نمسحوها."));
    }
    setPendingDelete(null);
  };

  const handleOpenCategory = (cat: ProductCategory, alertsOnly = false) => {
    setDetailCategory(cat);
    setDetailAlertsOnly(alertsOnly);
    setDetailOpen(true);
  };

  const kpis = [
    {
      label: t("Total catégories", "مجموع الكاتيكوريات"),
      value: formatNumber(totals.categories),
      icon: Layers,
      iconClass: "bg-blue-50 text-[#155DFC] dark:bg-blue-950/60 dark:text-blue-400",
    },
    {
      label: t("Total produits", "مجموع المنتجات"),
      value: formatNumber(totals.articles),
      icon: Package,
      iconClass: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
    },
    {
      label: t("Unités en stock", "مجموع وحدات الستوك"),
      value: formatNumber(totals.units),
      icon: Boxes,
      iconClass: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
    },
    {
      label: t("Valeur du stock", "قيمة المخزون"),
      value: formatCurrency(totals.value, { showDecimals: false }),
      icon: Coins,
      iconClass: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
    },
  ];

  return (
    <div dir={isDarija ? "rtl" : "ltr"} className="space-y-4">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <h1 className="flex items-center gap-2.5 text-xl sm:text-2xl font-bold tracking-tight text-[#111B35] dark:text-white">
            <span className="h-8 w-8 rounded-xl bg-blue-50 text-[#155DFC] flex items-center justify-center shrink-0 dark:bg-blue-950/60 dark:text-blue-400">
              <FolderTree className="h-4.5 w-4.5" />
            </span>
            {t("Catégories", "الأنواع")}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
            {t(
              "Gérez les catégories de produits, suivez le stock et la santé de chaque famille.",
              "تسيير الكاتيكوريات ديال السلع، تتبع الستوك وصحة المخزون لكل كاتيكوري."
            )}
          </p>
        </div>

        <Button
          onClick={() => {
            setEditing(undefined);
            setFormOpen(true);
          }}
          className="h-11 md:h-9 gap-1.5 rounded-xl bg-[#155DFC] px-4 text-xs font-semibold text-white hover:bg-[#1150DC]"
        >
          <Plus className="h-4 w-4" />
          {t("Nouvelle catégorie", "زيد كاتيكوري")}
        </Button>
      </div>

      {/* 4 Compact KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {kpis.map((k, idx) => {
          const Icon = k.icon;
          return (
            <div
              key={idx}
              className="rounded-2xl border border-[#E8EEF5] bg-white p-3.5 shadow-2xs flex items-center justify-between gap-2 dark:border-[#1A2E54] dark:bg-[#0B1528]"
            >
              <div className="min-w-0 space-y-0.5">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                  {k.label}
                </p>
                <p
                  dir="ltr"
                  className="text-base sm:text-lg lg:text-xl font-bold tracking-tight text-[#111B35] dark:text-white tabular-nums truncate text-start"
                >
                  {k.value}
                </p>
              </div>
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                  k.iconClass
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Uncategorized Products Alert Banner (only shown when orphans exist) */}
      {orphans.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50/90 px-4 py-2.5 dark:border-amber-800 dark:bg-amber-950/30">
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
            <p className="text-xs text-amber-900 dark:text-amber-200">
              <strong className="font-bold">
                {t(
                  `${orphans.length} produit(s) sans catégorie !`,
                  `كاين ${orphans.length} منتجات بلا كاتيكوري !`
                )}
              </strong>{" "}
              <span className="text-amber-700 dark:text-amber-300">
                {t(
                  "Classez-les pour améliorer le suivi du stock et des rapports.",
                  "صنفهم باش تحسن تنظيم الستوك والتقارير."
                )}
              </span>
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setUncategorizedOpen(true)}
            className="h-8 rounded-xl border-amber-300 bg-white text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:bg-slate-900 dark:border-amber-700 dark:text-amber-200"
          >
            {t(`Classer (${orphans.length})`, `عرض المنتجات (${orphans.length})`)}
          </Button>
        </div>
      )}

      {/* Search, Filters & Sort Toolbar */}
      <div className="rounded-2xl border border-[#E8EEF5] bg-white p-3 shadow-xs flex flex-wrap items-center justify-between gap-2.5 dark:border-[#1A2E54] dark:bg-[#0B1528]">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(
              "Rechercher une catégorie ou sous-catégorie...",
              "قلّب على كاتيكوري (الإسم، الفرعية...)"
            )}
            className="ps-9 h-11 md:h-9 rounded-xl text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={selectedCategoryFilter} onValueChange={setSelectedCategoryFilter}>
            <SelectTrigger className="h-11 md:h-9 w-40 rounded-xl text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                {t(`Toutes (${categories.length})`, `كل الكاتيكوريات (${categories.length})`)}
              </SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.name} className="text-xs">
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={healthFilter}
            onValueChange={(v) => setHealthFilter(v as HealthFilter)}
          >
            <SelectTrigger className="h-11 md:h-9 w-36 rounded-xl text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("Santé : Toutes", "حالة الستوك: الكل")}</SelectItem>
              <SelectItem value="excellent">{t("Excellent (80%+)", "ممتاز (80%+)")}</SelectItem>
              <SelectItem value="good">{t("Bon (60–79%)", "جيد (60–79%)")}</SelectItem>
              <SelectItem value="medium">{t("Moyen (40–59%)", "متوسط (40–59%)")}</SelectItem>
              <SelectItem value="low">{t("Faible (<40%)", "ضعيف (<40%)")}</SelectItem>
              <SelectItem value="alerts">{t("Avec alertes", "فيها تنبيهات")}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
            <SelectTrigger className="h-11 md:h-9 w-44 rounded-xl text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="priority">{t("Tri : Priorité stock", "ترتيب: الأولوية (الستوك)")}</SelectItem>
              <SelectItem value="name">{t("Tri : Nom (A–Z)", "ترتيب: الإسم")}</SelectItem>
              <SelectItem value="articles">{t("Tri : Nb produits", "ترتيب: المنتجات")}</SelectItem>
              <SelectItem value="units">{t("Tri : Unités", "ترتيب: وحدات الستوك")}</SelectItem>
              <SelectItem value="value">{t("Tri : Valeur (DH)", "ترتيب: قيمة المخزون")}</SelectItem>
            </SelectContent>
          </Select>

          {/* Table / Grid Switcher (Desktop/Tablet) */}
          <div className="hidden md:flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-[#1A2E54] dark:bg-slate-900/40">
            <button
              type="button"
              onClick={() => setView("table")}
              aria-pressed={view === "table"}
              className={cn(
                "inline-flex h-8 items-center justify-center rounded-lg px-2.5 text-xs font-semibold transition-colors",
                view === "table"
                  ? "bg-white text-[#155DFC] shadow-xs dark:bg-slate-800"
                  : "text-slate-500 hover:text-slate-800"
              )}
              title={t("Vue tableau", "عرض الجدول")}
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-pressed={view === "grid"}
              className={cn(
                "inline-flex h-8 items-center justify-center rounded-lg px-2.5 text-xs font-semibold transition-colors",
                view === "grid"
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
              onClick={resetFilters}
              className="h-11 md:h-9 px-2.5 rounded-xl text-xs text-slate-500 hover:text-slate-900"
              title={t("Effacer les filtres", "مسح الفلاتر")}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Category List (Table or Grid; Mobile always shows dedicated compact cards) */}
      {filteredCategories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center dark:border-[#1A2E54] dark:bg-[#0B1528]">
          <p className="text-sm font-semibold text-[#111B35] dark:text-white">
            {t("Aucune catégorie trouvée", "ما لقينا حتى كاتيكوري")}
          </p>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
              className="mt-3 rounded-xl text-xs"
            >
              {t("Réinitialiser les filtres", "مسح الفلاتر")}
            </Button>
          )}
        </div>
      ) : view === "table" ? (
        <CategoriesTable
          categories={filteredCategories}
          statsMap={statsMap}
          onOpenCategory={handleOpenCategory}
          onEditCategory={(cat) => {
            setEditing(cat);
            setFormOpen(true);
          }}
          onDeleteCategory={setPendingDelete}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredCategories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              entry={statsMap.get(category.name)}
              onEdit={() => {
                setEditing(category);
                setFormOpen(true);
              }}
              onDelete={() => setPendingDelete(category)}
            />
          ))}
        </div>
      )}

      {/* Category Detail Drawer */}
      <CategoryDetailDrawer
        category={detailCategory}
        stats={detailCategory ? statsMap.get(detailCategory.name) : undefined}
        products={products}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        alertsOnly={detailAlertsOnly}
        onAlertsOnlyChange={setDetailAlertsOnly}
        onEditCategory={(cat) => {
          setDetailOpen(false);
          setEditing(cat);
          setFormOpen(true);
        }}
      />

      {/* Uncategorized Products Dialog */}
      <UncategorizedProductsDialog
        open={uncategorizedOpen}
        onOpenChange={setUncategorizedOpen}
        orphans={orphans}
        categories={categories}
        onAssignCategory={(productId, categoryName) => {
          updateProduct(productId, { category: categoryName });
        }}
      />

      <CategoryFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        category={editing}
      />

      <AlertDialog
        open={!!pendingDelete}
        onOpenChange={(open) => !open && setPendingDelete(null)}
      >
        <AlertDialogContent dir={isDarija ? "rtl" : "ltr"}>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("Supprimer cette catégorie ?", "واش متأكد بغيتي تمسح هاد الكاتيكوري؟")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete && (statsMap.get(pendingDelete.name)?.articles ?? 0) > 0
                ? t(
                    `La catégorie "${pendingDelete.name}" contient ${statsMap.get(pendingDelete.name)?.articles} produit(s) : déplacez-les avant de la supprimer.`,
                    `الكاتيكوري "${pendingDelete.name}" فيها ${statsMap.get(pendingDelete.name)?.articles} سلعة: بدّل ليهم الكاتيكوري قبل ما تمسحها.`
                  )
                : t(
                    `La catégorie "${pendingDelete?.name}" et ses sous-catégories seront définitivement supprimées.`,
                    `الكاتيكوري "${pendingDelete?.name}" والفرعيات ديالها غادي يتمسحو نهائيا.`
                  )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Annuler", "إلغاء")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {t("Supprimer", "مسح")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
