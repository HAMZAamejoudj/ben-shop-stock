"use client";

import * as React from "react";
import { Package, CheckCircle2, AlertTriangle, XCircle, Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useProductsStore } from "@/stores/products-store";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";

export function ProductsStats() {
  const { t } = useLocale();
  const { products } = useProductsStore();

  const totalProducts = products.length;
  const inStockCount = products.filter((p) => p.quantity > p.alertThreshold).length;
  const lowStockCount = products.filter(
    (p) => p.quantity <= p.alertThreshold && p.quantity > 0
  ).length;
  const outOfStockCount = products.filter((p) => p.quantity === 0).length;

  // Total stock value (quantity * purchasePrice HT)
  const totalStockValueHT = products.reduce(
    (acc, p) => acc + p.quantity * p.purchasePrice,
    0
  );

  const kpis = [
    {
      title: t("Total des produits", "مجموع السلعة"),
      value: formatNumber(totalProducts),
      badge: t("Catalogue actif", "كاع الكاطالوݣ"),
      icon: Package,
      iconColor: "bg-blue-50 text-[#155DFC] dark:bg-blue-950/60 dark:text-blue-400",
    },
    {
      title: t("Produits en stock", "كافياك مزيان"),
      value: formatNumber(inStockCount),
      badge: t(
        `${Math.round((inStockCount / (totalProducts || 1)) * 100)}% du catalogue`,
        `${Math.round((inStockCount / (totalProducts || 1)) * 100)}% من السلعة`
      ),
      icon: CheckCircle2,
      iconColor: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
    },
    {
      title: t("Stock faible", "قريبة تسالي"),
      value: formatNumber(lowStockCount),
      badge: t("À réapprovisionner", "كومندي قبل ما تسالي"),
      icon: AlertTriangle,
      iconColor: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
    },
    {
      title: t("Rupture de stock", "سالات من الستوك"),
      value: formatNumber(outOfStockCount),
      badge: outOfStockCount > 0 ? t("Urgent", "دغيا كومندي") : t("Aucune", "ما كاين والو"),
      icon: XCircle,
      iconColor: "bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400",
    },
    {
      title: t("Valeur du stock (HT)", "فلوسك ف السلعة"),
      value: formatCurrency(totalStockValueHT, { showDecimals: false }),
      badge: t("Actifs valorisés", "بثمن الشرا بلا ضريبة"),
      icon: Wallet,
      iconColor: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
      {kpis.map((k, idx) => {
        const Icon = k.icon;
        return (
          <Card
            key={idx}
            className="rounded-2xl border-[#E8EEF5] bg-white p-4 shadow-2xs hover:shadow-sm transition-all dark:border-[#1A2E54] dark:bg-[#0B1528]"
          >
            <CardContent className="p-0 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {k.title}
                </span>
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-xl ${k.iconColor}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-xl font-bold tracking-tight text-[#111B35] dark:text-white">
                  {k.value}
                </div>
                <span className="inline-block text-[10px] font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 dark:text-slate-400 px-2 py-0.5 rounded-full">
                  {k.badge}
                </span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
