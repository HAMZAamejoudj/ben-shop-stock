"use client";

import {
  Boxes,
  Coins,
  AlertTriangle,
  PackageX,
  History,
} from "lucide-react";
import { useProductsStore } from "@/stores/products-store";
import { useInventoryStore } from "@/stores/inventory-store";
import { formatCurrency, formatNumber } from "@/lib/formatters";

export function InventoryStats() {
  const products = useProductsStore((state) => state.products);
  const movements = useInventoryStore((state) => state.movements);

  // Derive all KPIs directly from the active state
  const totalStockUnits = products.reduce((sum, p) => sum + (p.quantity || 0), 0);
  const totalStockValuationHT = products.reduce(
    (sum, p) => sum + (p.quantity || 0) * (p.purchasePrice || 0),
    0
  );
  const lowStockCount = products.filter(
    (p) => p.quantity > 0 && p.quantity <= p.alertThreshold
  ).length;
  const outOfStockCount = products.filter((p) => p.quantity === 0).length;
  const totalMovementsCount = movements.length;

  const stats = [
    {
      id: "total-units",
      title: "Articles en stock",
      value: formatNumber(totalStockUnits),
      suffix: "unités",
      subtitle: `${products.length} références actives`,
      icon: Boxes,
      iconColor: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      id: "stock-value",
      title: "Valeur du stock (HT)",
      value: formatCurrency(totalStockValuationHT),
      subtitle: "Valorisation au coût d'achat",
      icon: Coins,
      iconColor: "text-emerald-600",
      bgColor: "bg-emerald-50",
    },
    {
      id: "low-stock",
      title: "Stock faible",
      value: formatNumber(lowStockCount),
      suffix: "articles",
      subtitle: "Sous le seuil d'alerte",
      icon: AlertTriangle,
      iconColor: "text-amber-600",
      bgColor: "bg-amber-50",
      alert: lowStockCount > 0,
    },
    {
      id: "out-of-stock",
      title: "Produits en rupture",
      value: formatNumber(outOfStockCount),
      suffix: "articles",
      subtitle: "Stock épuisé à 0 unité",
      icon: PackageX,
      iconColor: "text-rose-600",
      bgColor: "bg-rose-50",
      urgent: outOfStockCount > 0,
    },
    {
      id: "movements",
      title: "Mouvements tracés",
      value: formatNumber(totalMovementsCount),
      suffix: "opérations",
      subtitle: "Journal d'audit temps réel",
      icon: History,
      iconColor: "text-indigo-600",
      bgColor: "bg-indigo-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.id}
            className={`rounded-2xl border bg-white p-4 shadow-xs transition-all duration-150 hover:shadow-md ${
              stat.urgent
                ? "border-rose-200"
                : stat.alert
                ? "border-amber-200"
                : "border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider truncate">
                {stat.title}
              </span>
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${stat.bgColor} ${stat.iconColor}`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-2xl font-bold tracking-tight text-slate-900">
                {stat.value}
              </span>
              {stat.suffix && (
                <span className="text-xs font-medium text-slate-500">
                  {stat.suffix}
                </span>
              )}
            </div>

            <p className="mt-1 text-xs text-slate-500 truncate">
              {stat.subtitle}
            </p>
          </div>
        );
      })}
    </div>
  );
}
