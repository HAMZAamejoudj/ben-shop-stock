"use client";

import * as React from "react";
import Link from "next/link";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  X,
  Pencil,
  ExternalLink,
  AlertTriangle,
  Boxes,
  Package,
  Coins,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { thumbOf } from "@/lib/data/product-images";
import type { Product, ProductCategory } from "@/types/product";
import {
  getCategoryIcon,
  getStockHealthTier,
  type CategoryStats,
} from "./category-stats-utils";

interface CategoryDetailDrawerProps {
  category: ProductCategory | null;
  stats?: CategoryStats;
  products: Product[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEditCategory: (category: ProductCategory) => void;
  alertsOnly: boolean;
  onAlertsOnlyChange: (val: boolean) => void;
}

export function CategoryDetailDrawer({
  category,
  stats,
  products,
  open,
  onOpenChange,
  onEditCategory,
  alertsOnly,
  onAlertsOnlyChange,
}: CategoryDetailDrawerProps) {
  const { t, isDarija } = useLocale();

  if (!category) return null;

  const { icon: Icon, badgeClass } = getCategoryIcon(category);
  const categoryProducts = products.filter((p) => p.category === category.name);
  const visibleProducts = alertsOnly
    ? categoryProducts.filter((p) => p.quantity <= p.alertThreshold)
    : categoryProducts;

  const tier = getStockHealthTier(stats?.healthPct ?? null);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px]" />
        <DialogPrimitive.Content
          dir={isDarija ? "rtl" : "ltr"}
          className="fixed inset-y-0 end-0 z-50 flex w-full max-w-xl flex-col bg-white shadow-2xl dark:bg-[#0B1528]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  badgeClass
                )}
              >
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <DialogPrimitive.Title className="text-base font-bold text-[#111B35] dark:text-white truncate">
                  {category.name}
                </DialogPrimitive.Title>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {category.subCategories.length} {t("sous-catégorie(s)", "فرعية")}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onEditCategory(category)}
                className="h-9 rounded-xl text-xs gap-1.5"
              >
                <Pencil className="h-3.5 w-3.5" />
                {t("Modifier", "تعديل")}
              </Button>
              <DialogPrimitive.Close
                className="h-9 w-9 rounded-xl border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:border-slate-700"
                aria-label={t("Fermer", "إغلاق")}
              >
                <X className="h-4 w-4" />
              </DialogPrimitive.Close>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* 4 Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-900/50">
                <p className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Package className="h-3.5 w-3.5" />
                  {t("Produits", "المنتجات")}
                </p>
                <p className="text-base font-bold text-[#111B35] dark:text-white mt-0.5 tabular-nums">
                  {formatNumber(stats?.articles ?? 0)}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-900/50">
                <p className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Boxes className="h-3.5 w-3.5" />
                  {t("Unités", "الوحدات")}
                </p>
                <p className="text-base font-bold text-[#111B35] dark:text-white mt-0.5 tabular-nums">
                  {formatNumber(stats?.units ?? 0)}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 dark:border-slate-800 dark:bg-slate-900/50">
                <p className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Coins className="h-3.5 w-3.5" />
                  {t("Valeur", "القيمة")}
                </p>
                <p className="text-base font-bold text-[#111B35] dark:text-white mt-0.5 tabular-nums" dir="ltr">
                  {formatCurrency(stats?.value ?? 0, { showDecimals: false })}
                </p>
              </div>

              <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-2.5 dark:border-amber-900/60 dark:bg-amber-950/20">
                <p className="text-[11px] text-amber-700 dark:text-amber-400 flex items-center gap-1">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {t("Alertes", "تنبيهات")}
                </p>
                <p className="text-base font-bold text-amber-800 dark:text-amber-300 mt-0.5 tabular-nums">
                  {formatNumber(stats?.toReorder ?? 0)}
                </p>
              </div>
            </div>

            {/* Stock Health Bar */}
            <div className="rounded-xl border border-slate-200/80 p-3.5 space-y-2 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  {t("Santé du stock", "حالة الستوك")}
                </span>
                <span className="font-bold text-[#111B35] dark:text-white">
                  {stats?.healthPct === null || stats?.healthPct === undefined
                    ? t("Non applicable", "غير مطبق")
                    : `${stats.healthPct}%`}
                </span>
              </div>
              {stats?.healthPct !== null && stats?.healthPct !== undefined && (
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      tier === "excellent"
                        ? "bg-emerald-500"
                        : tier === "good"
                          ? "bg-teal-500"
                          : tier === "medium"
                            ? "bg-amber-500"
                            : "bg-red-500"
                    )}
                    style={{ width: `${stats.healthPct}%` }}
                  />
                </div>
              )}
            </div>

            {/* Subcategories */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#111B35] dark:text-white flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-slate-400" />
                  {t("Sous-catégories", "الفرعيات")}
                </h3>
                <button
                  type="button"
                  onClick={() => onEditCategory(category)}
                  className="text-[11px] font-semibold text-[#155DFC] hover:underline"
                >
                  {t("Gérer", "تعديل الفرعيات")}
                </button>
              </div>
              {category.subCategories.length === 0 ? (
                <p className="text-xs text-slate-400">
                  {t("Aucune sous-catégorie.", "ما كاينة حتى فرعية.")}
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {category.subCategories.map((sub) => (
                    <span
                      key={sub}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {sub}
                      <span className="text-[10px] font-bold text-slate-400">
                        ({stats?.bySub.get(sub) ?? 0})
                      </span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Product List */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-[#111B35] dark:text-white">
                  {t("Produits dans cette catégorie", "المنتجات ف هاد الكاتيكوري")} ({visibleProducts.length})
                </h3>

                <div className="flex items-center gap-2">
                  {(stats?.toReorder ?? 0) > 0 && (
                    <button
                      type="button"
                      onClick={() => onAlertsOnlyChange(!alertsOnly)}
                      className={cn(
                        "text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-colors",
                        alertsOnly
                          ? "bg-amber-100 border-amber-300 text-amber-800"
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300"
                      )}
                    >
                      {alertsOnly
                        ? t("Voir tous", "شوف الكل")
                        : t(`Alertes (${stats?.toReorder})`, `التنبيهات (${stats?.toReorder})`)}
                    </button>
                  )}

                  <Link
                    href={`/products?category=${encodeURIComponent(category.name)}`}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#155DFC] hover:underline"
                  >
                    {t("Catalogue", "الكاطالوݣ")}
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </div>

              {visibleProducts.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                  {t("Aucun produit à afficher.", "ما كاين حتى منتج هنا.")}
                </p>
              ) : (
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 dark:divide-slate-800 dark:border-slate-800">
                  {visibleProducts.map((p) => {
                    const isOut = p.quantity === 0;
                    const isLow = p.quantity > 0 && p.quantity <= p.alertThreshold;
                    return (
                      <Link
                        key={p.id}
                        href={`/products/${p.id}`}
                        className="flex items-center justify-between gap-3 p-2.5 hover:bg-slate-50 transition-colors dark:hover:bg-slate-900/50"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="h-9 w-9 shrink-0 rounded-lg bg-slate-50 border border-slate-200/80 p-0.5 flex items-center justify-center dark:bg-slate-900 dark:border-slate-800">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={
                                thumbOf(p.images[p.mainImageIndex] || p.images[0] || "") ||
                                "/images/products/placeholder.svg"
                              }
                              alt={p.name}
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#111B35] dark:text-white truncate">
                              {p.name}
                            </p>
                            <p className="text-[11px] font-mono text-slate-400" dir="ltr">
                              {p.sku}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums",
                              isOut
                                ? "bg-red-50 text-red-700"
                                : isLow
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-emerald-50 text-emerald-700"
                            )}
                          >
                            {p.quantity}
                          </span>
                          <span className="text-xs font-bold text-[#111B35] dark:text-white" dir="ltr">
                            {formatCurrency(p.salePrice, { showDecimals: false })}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

interface UncategorizedProductsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orphans: Product[];
  categories: ProductCategory[];
  onAssignCategory: (productId: string, categoryName: string) => void;
}

export function UncategorizedProductsDialog({
  open,
  onOpenChange,
  orphans,
  categories,
  onAssignCategory,
}: UncategorizedProductsDialogProps) {
  const { t, isDarija } = useLocale();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir={isDarija ? "rtl" : "ltr"} className="sm:max-w-xl rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-base font-bold flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            {t("Produits sans catégorie", "منتجات بلا كاتيكوري")} ({orphans.length})
          </DialogTitle>
          <DialogDescription className="text-xs">
            {t(
              "Attribuez une catégorie existante à chaque produit ci-dessous.",
              "ختار كاتيكوري لكل منتج باش يتنظم الستوك والتقارير."
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {orphans.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              {t("Tous les produits sont catégorisés !", "كلشي المنتجات ولات مصنفة!")}
            </p>
          ) : (
            orphans.map((p) => (
              <div
                key={p.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#111B35] dark:text-white truncate">
                    {p.name}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    SKU: <span className="font-mono" dir="ltr">{p.sku}</span> ·{" "}
                    {t("Actuel :", "الحالي :")} {p.category || "—"}
                  </p>
                </div>

                <Select
                  onValueChange={(val) => {
                    onAssignCategory(p.id, val);
                    toast.success(
                      t(
                        `"${p.name}" classé dans "${val}".`,
                        `تصنف "${p.name}" ف "${val}".`
                      )
                    );
                  }}
                >
                  <SelectTrigger className="h-9 w-full sm:w-48 rounded-xl text-xs">
                    <SelectValue placeholder={t("Choisir catégorie...", "ختار كاتيكوري...")} />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.name} className="text-xs">
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
