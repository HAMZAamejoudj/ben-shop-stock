"use client";

import * as React from "react";
import Link from "next/link";
import {
  ShoppingCart,
  Receipt,
  Package,
  Wrench,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useUIStore } from "@/stores/ui-store";
import { usePosStore } from "@/stores/pos-store";
import { useProductsStore } from "@/stores/products-store";
import { useRepairsStore } from "@/stores/repairs-store";
import { useLocale } from "@/lib/i18n";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { computePeriodSalesStats, getPeriodLabel } from "@/lib/dashboard-period";
import { cn } from "@/lib/utils";

export function DashboardStats() {
  const { t, isDarija } = useLocale();
  const dashboardDateRange = useUIStore((s) => s.dashboardDateRange);
  const sales = usePosStore((s) => s.sales);
  const products = useProductsStore((s) => s.products);
  const repairs = useRepairsStore((s) => s.repairs);

  const periodStats = React.useMemo(
    () => computePeriodSalesStats(sales, dashboardDateRange),
    [sales, dashboardDateRange]
  );

  const periodLabel = React.useMemo(
    () => getPeriodLabel(dashboardDateRange, t),
    [dashboardDateRange, t]
  );

  const { activeRepairsCount, readyRepairsCount } = React.useMemo(() => {
    let active = 0;
    let ready = 0;
    for (const r of repairs) {
      if (r.status !== "delivered" && r.status !== "cancelled") {
        active += 1;
        if (r.status === "ready") ready += 1;
      }
    }
    return { activeRepairsCount: active, readyRepairsCount: ready };
  }, [repairs]);

  const lowStockCount = React.useMemo(
    () => products.filter((p) => p.quantity <= p.alertThreshold).length,
    [products]
  );

  const cards = [
    {
      id: "revenue",
      title: `${t("Ventes", "المبيعات")} (${periodLabel})`,
      value: formatCurrency(periodStats.revenue, { showDecimals: false }),
      icon: ShoppingCart,
      iconBg: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400",
      footer:
        periodStats.revenueDeltaPct !== null ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
              periodStats.revenueDeltaPct >= 0
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                : "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400"
            )}
          >
            {periodStats.revenueDeltaPct >= 0 ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            <span dir="ltr">
              {periodStats.revenueDeltaPct >= 0 ? "+" : ""}
              {periodStats.revenueDeltaPct}%
            </span>{" "}
            <span className="font-normal opacity-80">
              ({formatCurrency(periodStats.prevRevenue, { showDecimals: false })})
            </span>
          </span>
        ) : (
          <span className="text-[11px] text-slate-400">
            {t("Période précédente : 0 DH", "الفترة السابقة : 0 DH")}
          </span>
        ),
    },
    {
      id: "sales-count",
      title: t("Nombre de ventes", "عدد المبيعات"),
      value: formatNumber(periodStats.count),
      icon: Receipt,
      iconBg: "bg-blue-50 text-[#155DFC] dark:bg-blue-950/50 dark:text-blue-400",
      footer:
        periodStats.prevCount > 0 ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
              periodStats.countDelta >= 0
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                : "bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-400"
            )}
          >
            <span dir="ltr">
              {periodStats.countDelta >= 0 ? "+" : ""}
              {periodStats.countDelta}
            </span>{" "}
            {t("vs période préc.", "مقارنة مع الفترة السابقة")}
          </span>
        ) : (
          <span className="text-[11px] text-slate-400">
            {periodStats.count === 0
              ? t("Aucune vente sur la période", "ما كاينة حتى بيعة ف هاد الفترة")
              : t("Transactions validées", "عمليات مكتملة")}
          </span>
        ),
    },
    {
      id: "repairs",
      title: t("Réparations actives", "إصلاحات جارية"),
      value: formatNumber(activeRepairsCount),
      icon: Wrench,
      iconBg: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400",
      href: "/repairs",
      footer: (
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#155DFC] dark:bg-blue-950/60 dark:text-blue-400">
          {readyRepairsCount > 0
            ? t(`${readyRepairsCount} prête(s) à livrer`, `${readyRepairsCount} جاهزة للتسليم`)
            : t("Voir les réparations", "عرض الإصلاحات")}
          <ArrowRight className={cn("h-3 w-3", isDarija && "rotate-180")} />
        </span>
      ),
    },
    {
      id: "low-stock",
      title: t("Stock faible", "ستوك ناقص"),
      value: formatNumber(lowStockCount),
      icon: Package,
      iconBg: "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400",
      href: "/inventory/alerts",
      footer: (
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
            lowStockCount > 0
              ? "bg-red-50 text-red-700 border border-red-200/70 dark:bg-red-950/50 dark:text-red-400 dark:border-red-900"
              : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400"
          )}
        >
          {lowStockCount > 0 && <AlertTriangle className="h-3 w-3" />}
          {lowStockCount > 0
            ? t("Réapprovisionnement requis", "يحتاج إعادة التزويد")
            : t("Stock suffisant", "الستوك كافي")}
        </span>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => {
        const Icon = c.icon;
        const inner = (
          <CardContent className="p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#64748B] dark:text-slate-400 truncate">
                {c.title}
              </span>
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                  c.iconBg
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <div
              dir="ltr"
              className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#111B35] dark:text-white tabular-nums text-start"
            >
              {c.value}
            </div>

            <div className="pt-0.5">{c.footer}</div>
          </CardContent>
        );

        const cardCls =
          "rounded-2xl border-[#E8EEF5] bg-white shadow-2xs transition-all dark:bg-[#0B1528] dark:border-[#1A2E54]";

        return c.href ? (
          <Link key={c.id} href={c.href} className="block group">
            <Card className={cn(cardCls, "group-hover:border-blue-200 group-hover:shadow-sm")}>
              {inner}
            </Card>
          </Link>
        ) : (
          <Card key={c.id} className={cardCls}>
            {inner}
          </Card>
        );
      })}
    </div>
  );
}
