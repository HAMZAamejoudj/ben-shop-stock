"use client";

import * as React from "react";
import { Package, CheckCircle2, AlertTriangle, XCircle, Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useProductsStore } from "@/stores/products-store";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function ProductsStats() {
  const { t } = useLocale();
  const { products } = useProductsStore();

  const totalProducts = products.length;
  const inStockCount = products.filter((p) => p.quantity > p.alertThreshold).length;
  const lowStockCount = products.filter(
    (p) => p.quantity <= p.alertThreshold && p.quantity > 0
  ).length;
  const outOfStockCount = products.filter((p) => p.quantity === 0).length;

  const totalStockValueHT = products.reduce(
    (acc, p) => acc + p.quantity * p.purchasePrice,
    0
  );

  const kpis = [
    {
      title: t("Total produits", "مجموع السلع"),
      value: formatNumber(totalProducts),
      icon: Package,
      valueColor: "text-[#111B35] dark:text-white",
      iconColor: "bg-blue-50 text-[#155DFC] dark:bg-blue-950/60 dark:text-blue-400",
    },
    {
      title: t("En stock", "متوفرة"),
      value: formatNumber(inStockCount),
      icon: CheckCircle2,
      valueColor: "text-emerald-600 dark:text-emerald-400",
      iconColor: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
    },
    {
      title: t("Stock faible", "منخفضة"),
      value: formatNumber(lowStockCount),
      icon: AlertTriangle,
      valueColor: "text-amber-600 dark:text-amber-400",
      iconColor: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
    },
    {
      title: t("Rupture", "منعدمة"),
      value: formatNumber(outOfStockCount),
      icon: XCircle,
      valueColor: "text-red-600 dark:text-red-400",
      iconColor: "bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400",
    },
    {
      title: t("Valeur du stock", "قيمة المخزون"),
      value: formatCurrency(totalStockValueHT, { showDecimals: false }),
      icon: Wallet,
      valueColor: "text-[#111B35] dark:text-white",
      iconColor: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 lg:gap-3">
      {kpis.map((k, idx) => {
        const Icon = k.icon;
        return (
          <Card
            key={idx}
            className={cn(
              "rounded-2xl border-[#E8EEF5] bg-white p-3 lg:p-3.5 shadow-2xs dark:border-[#1A2E54] dark:bg-[#0B1528]",
              idx === 4 && "col-span-2 sm:col-span-1"
            )}
          >
            <CardContent className="p-0 flex items-center justify-between gap-2">
              <div className="min-w-0 space-y-0.5">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                  {k.title}
                </p>
                <p className={cn("text-base sm:text-lg lg:text-xl font-bold tracking-tight truncate", k.valueColor)}>
                  {k.value}
                </p>
              </div>
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                  k.iconColor
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
