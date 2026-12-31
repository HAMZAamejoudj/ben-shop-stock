"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bell,
  FolderOpen,
  Layers,
  MoreHorizontal,
  Pencil,
  Trash2,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { ProductCategory } from "@/types/product";
import {
  getCategoryIcon,
  getStockHealthTier,
  type CategoryStats,
} from "./category-stats-utils";

interface CategoriesTableProps {
  categories: ProductCategory[];
  statsMap: Map<string, CategoryStats>;
  onOpenCategory: (category: ProductCategory, alertsOnly?: boolean) => void;
  onEditCategory: (category: ProductCategory) => void;
  onDeleteCategory: (category: ProductCategory) => void;
}

export function CategoriesTable({
  categories,
  statsMap,
  onOpenCategory,
  onEditCategory,
  onDeleteCategory,
}: CategoriesTableProps) {
  const { t } = useLocale();

  const renderHealthIndicator = (healthPct: number | null) => {
    const tier = getStockHealthTier(healthPct);

    if (tier === "na" || healthPct === null) {
      return (
        <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
          {t("N/A", "غير مطبق")}
        </span>
      );
    }

    const tierConfig = {
      excellent: {
        label: t("Excellent", "ممتاز"),
        badge: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400",
        bar: "bg-emerald-500",
      },
      good: {
        label: t("Bon", "جيد"),
        badge: "bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-400",
        bar: "bg-teal-500",
      },
      medium: {
        label: t("Moyen", "متوسط"),
        badge: "bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400",
        bar: "bg-amber-500",
      },
      low: {
        label: t("Faible", "ضعيف"),
        badge: "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-400",
        bar: "bg-red-500",
      },
    }[tier];

    return (
      <div className="flex items-center gap-2 min-w-[130px]">
        <span
          className={cn(
            "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold",
            tierConfig.badge
          )}
        >
          {tierConfig.label}
        </span>
        <div className="h-1.5 flex-1 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className={cn("h-full rounded-full", tierConfig.bar)}
            style={{ width: `${healthPct}%` }}
          />
        </div>
        <span className="text-[11px] font-bold tabular-nums text-slate-600 dark:text-slate-300 w-8 text-end">
          {healthPct}%
        </span>
      </div>
    );
  };

  return (
    <>
      {/* Desktop & Tablet Compact Table (>= 768px) */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
        <Table>
          <TableHeader className="bg-slate-50/75 dark:bg-slate-900/50">
            <TableRow>
              <TableHead className="hidden xl:table-cell w-10 text-center text-xs">#</TableHead>
              <TableHead className="text-xs">{t("Catégorie", "الكاتيكوري")}</TableHead>
              <TableHead className="text-xs">{t("Santé du stock", "حالة الستوك")}</TableHead>
              <TableHead className="text-center text-xs">{t("Produits", "المنتجات")}</TableHead>
              <TableHead className="hidden lg:table-cell text-center text-xs">
                {t("Unités", "وحدات الستوك")}
              </TableHead>
              <TableHead className="hidden min-[1440px]:table-cell text-end text-xs">
                {t("Valeur", "قيمة المخزون")}
              </TableHead>
              <TableHead className="hidden xl:table-cell text-center text-xs">
                {t("Sous-cat.", "الفرعيات")}
              </TableHead>
              <TableHead className="text-center text-xs">{t("Alertes", "تنبيهات")}</TableHead>
              <TableHead className="text-end text-xs w-40">{t("Actions", "العمليات")}</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {categories.map((cat, idx) => {
              const st = statsMap.get(cat.name);
              const { icon: Icon, badgeClass } = getCategoryIcon(cat);
              const alerts = st?.toReorder ?? 0;

              return (
                <TableRow
                  key={cat.id}
                  onClick={() => onOpenCategory(cat)}
                  className="cursor-pointer hover:bg-slate-50/80 dark:hover:bg-slate-900/40 h-12"
                >
                  <TableCell className="hidden xl:table-cell text-center text-xs text-slate-400 tabular-nums py-2">
                    {idx + 1}
                  </TableCell>

                  <TableCell className="py-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                          badgeClass
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-xs font-bold text-[#111B35] dark:text-white truncate">
                        {cat.name}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="py-2">
                    {renderHealthIndicator(st?.healthPct ?? null)}
                  </TableCell>

                  <TableCell className="text-center text-xs font-bold text-[#111B35] dark:text-white tabular-nums py-2">
                    {formatNumber(st?.articles ?? 0)}
                  </TableCell>

                  <TableCell className="hidden lg:table-cell text-center text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums py-2">
                    {formatNumber(st?.units ?? 0)}
                  </TableCell>

                  <TableCell className="hidden min-[1440px]:table-cell text-end font-mono text-xs font-bold text-[#111B35] dark:text-white py-2">
                    <span dir="ltr">{formatCurrency(st?.value ?? 0, { showDecimals: false })}</span>
                  </TableCell>

                  <TableCell className="hidden xl:table-cell text-center text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums py-2">
                    {cat.subCategories.length}
                  </TableCell>

                  <TableCell className="text-center py-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => onOpenCategory(cat, alerts > 0)}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums transition-colors",
                        alerts > 0
                          ? alerts >= 5
                            ? "bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-950/50 dark:text-red-400"
                            : "bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-950/50 dark:text-amber-400"
                          : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400"
                      )}
                      title={t("Voir les alertes de cette catégorie", "شوف التنبيهات")}
                    >
                      <Bell className="h-3 w-3" />
                      {alerts}
                    </button>
                  </TableCell>

                  <TableCell className="text-end py-2" onClick={(e) => e.stopPropagation()}>
                    <div className="inline-flex items-center justify-end gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenCategory(cat)}
                        className="h-7 rounded-lg px-2 text-[11px] font-semibold gap-1 border-blue-200 text-[#155DFC] hover:bg-blue-50 dark:border-blue-900 dark:text-blue-400"
                      >
                        <FolderOpen className="h-3 w-3" />
                        {t("Ouvrir", "فتح")}
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onEditCategory(cat)}
                        className="hidden xl:inline-flex h-7 rounded-lg px-2 text-[11px] font-semibold gap-1"
                      >
                        <Pencil className="h-3 w-3" />
                        {t("Modifier", "تعديل")}
                      </Button>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="h-7 w-7 rounded-lg text-slate-500"
                            aria-label={t(`Actions pour ${cat.name}`, `خيارات ${cat.name}`)}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-lg">
                          <DropdownMenuItem
                            onClick={() => onOpenCategory(cat)}
                            className="flex items-center gap-2 cursor-pointer text-xs"
                          >
                            <FolderOpen className="h-3.5 w-3.5 text-slate-400" />
                            <span>{t("Voir détails & produits", "شوف التفاصيل")}</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => onEditCategory(cat)}
                            className="flex items-center gap-2 cursor-pointer text-xs"
                          >
                            <Layers className="h-3.5 w-3.5 text-slate-400" />
                            <span>{t("Gérer sous-catégories", "تعديل الفرعيات")}</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link
                              href={`/products?category=${encodeURIComponent(cat.name)}`}
                              className="flex items-center gap-2 cursor-pointer text-xs"
                            >
                              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                              <span>{t("Ouvrir dans le catalogue", "فتح ف الكاطالوݣ")}</span>
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => onDeleteCategory(cat)}
                            className="flex items-center gap-2 cursor-pointer text-xs text-red-600 focus:text-red-700 focus:bg-red-50"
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
            })}
          </TableBody>
        </Table>
      </div>

      {/* Dedicated Mobile Category Cards (< 768px) */}
      <div className="md:hidden space-y-2.5">
        {categories.map((cat) => {
          const st = statsMap.get(cat.name);
          const { icon: Icon, badgeClass } = getCategoryIcon(cat);
          const alerts = st?.toReorder ?? 0;

          return (
            <div
              key={cat.id}
              onClick={() => onOpenCategory(cat)}
              className="rounded-2xl border border-[#E8EEF5] bg-white p-3.5 shadow-xs space-y-3 cursor-pointer active:bg-slate-50 dark:border-[#1A2E54] dark:bg-[#0B1528]"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                      badgeClass
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#111B35] dark:text-white truncate">
                      {cat.name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {formatNumber(st?.articles ?? 0)} {t("produits", "منتج")} ·{" "}
                      {formatNumber(st?.units ?? 0)} {t("unités", "وحدة")}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                  {alerts > 0 && (
                    <button
                      type="button"
                      onClick={() => onOpenCategory(cat, true)}
                      className="inline-flex h-11 min-w-[44px] items-center justify-center gap-1 rounded-xl bg-amber-50 px-2.5 text-xs font-bold text-amber-700"
                    >
                      <Bell className="h-3.5 w-3.5" />
                      {alerts}
                    </button>
                  )}

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => onEditCategory(cat)}
                    className="h-11 w-11 p-0 rounded-xl text-slate-500"
                    aria-label={t("Modifier", "تعديل")}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {renderHealthIndicator(st?.healthPct ?? null)}
            </div>
          );
        })}
      </div>
    </>
  );
}
