"use client";

import * as React from "react";
import {
  Boxes,
  Coins,
  ArrowDownLeft,
  ArrowUpRight,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import { useProductsStore } from "@/stores/products-store";
import { useInventoryStore } from "@/stores/inventory-store";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { StockLevelId } from "@/lib/stock-display";

interface InventoryStatsProps {
  activeLevelFilter?: StockLevelId | "all";
  onSelectLevelFilter?: (level: StockLevelId | "all") => void;
}

export function InventoryStats({
  activeLevelFilter = "all",
  onSelectLevelFilter,
}: InventoryStatsProps) {
  const { t } = useLocale();
  const products = useProductsStore((state) => state.products);
  const movements = useInventoryStore((state) => state.movements);

  const stats = React.useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    let totalUnits = 0;
    let totalValueHT = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    for (const p of products) {
      const qty = p.quantity || 0;
      totalUnits += qty;
      totalValueHT += qty * (p.purchasePrice || 0);
      if (qty === 0) outOfStockCount += 1;
      else if (qty <= p.alertThreshold) lowStockCount += 1;
    }

    let monthlyIn = 0;
    let monthlyOut = 0;
    for (const m of movements) {
      const d = new Date(m.createdAt);
      if (d.getFullYear() === currentYear && d.getMonth() === currentMonth) {
        if (m.quantityDelta > 0) monthlyIn += m.quantityDelta;
        else if (m.quantityDelta < 0) monthlyOut += Math.abs(m.quantityDelta);
      }
    }

    return {
      uniqueProducts: products.length,
      totalUnits,
      totalValueHT,
      monthlyIn,
      monthlyOut,
      lowStockCount,
      outOfStockCount,
    };
  }, [products, movements]);

  const cards = [
    {
      id: "total",
      title: t("Total produits", "عدد السلع"),
      value: formatNumber(stats.uniqueProducts),
      subtitle: `${formatNumber(stats.totalUnits)} ${t("unités en stock", "وحدة ف المخزون")}`,
      icon: Boxes,
      tone: "blue" as const,
      filterValue: "all" as const,
    },
    {
      id: "value",
      title: t("Valeur du stock", "قيمة الستوك (ثمن الشراء)"),
      value: formatCurrency(stats.totalValueHT, { showDecimals: false }),
      subtitle: t("Coût d'achat HT", "بثمن الشراء"),
      icon: Coins,
      tone: "blue" as const,
      filterValue: undefined,
    },
    {
      id: "in",
      title: t("Entrées (ce mois)", "سلعة داخلة (هاد الشهر)"),
      value: `+ ${formatNumber(stats.monthlyIn)}`,
      subtitle: t("Unités reçues", "وحدة دخلات"),
      icon: ArrowDownLeft,
      tone: "green" as const,
      filterValue: undefined,
    },
    {
      id: "out",
      title: t("Sorties (ce mois)", "سلعة خارجة (هاد الشهر)"),
      value: `- ${formatNumber(stats.monthlyOut)}`,
      subtitle: t("Unités sorties", "وحدة خرجات"),
      icon: ArrowUpRight,
      tone: "red" as const,
      filterValue: undefined,
    },
    {
      id: "low",
      title: t("Stock faible", "سلعة ناقصة"),
      value: formatNumber(stats.lowStockCount),
      subtitle: t("À recommander", "قريبة تسالي"),
      icon: AlertTriangle,
      tone: "orange" as const,
      filterValue: "low" as const,
    },
    {
      id: "out_of_stock",
      title: t("Rupture de stock", "سلعة سالية"),
      value: formatNumber(stats.outOfStockCount),
      subtitle: t("Stock à zéro", "ما بقاتش ف الستوك"),
      icon: XCircle,
      tone: "red" as const,
      filterValue: "out" as const,
    },
  ];

  const toneClasses = {
    blue: {
      card: "border-slate-200/80 bg-white dark:border-[#1A2E54] dark:bg-[#0B1528]",
      icon: "bg-blue-50 text-[#155DFC] dark:bg-blue-950/60 dark:text-blue-400",
      value: "text-[#111B35] dark:text-white",
    },
    green: {
      card: "border-emerald-200/80 bg-emerald-50/40 dark:border-emerald-900/60 dark:bg-emerald-950/20",
      icon: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400",
      value: "text-emerald-700 dark:text-emerald-400",
    },
    orange: {
      card: "border-amber-200/80 bg-amber-50/40 dark:border-amber-900/60 dark:bg-amber-950/20",
      icon: "bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-400",
      value: "text-amber-700 dark:text-amber-400",
    },
    red: {
      card: "border-rose-200/80 bg-rose-50/40 dark:border-rose-900/60 dark:bg-rose-950/20",
      icon: "bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-400",
      value: "text-rose-700 dark:text-rose-400",
    },
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
      {cards.map((card) => {
        const Icon = card.icon;
        const tCls = toneClasses[card.tone];
        const isClickable = Boolean(card.filterValue && onSelectLevelFilter);
        const isSelected =
          isClickable &&
          ((card.filterValue === "all" && activeLevelFilter === "all") ||
            (card.filterValue !== "all" && activeLevelFilter === card.filterValue));

        const content = (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 space-y-0.5">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                {card.title}
              </p>
              <p
                dir="ltr"
                className={cn(
                  "text-base sm:text-lg font-extrabold tracking-tight tabular-nums truncate text-start",
                  tCls.value
                )}
              >
                {card.value}
              </p>
              <p className="text-[10px] text-slate-400 truncate">{card.subtitle}</p>
            </div>
            <div
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                tCls.icon
              )}
            >
              <Icon className="h-4 w-4" />
            </div>
          </div>
        );

        if (isClickable) {
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelectLevelFilter!(card.filterValue!)}
              className={cn(
                "text-start rounded-2xl border p-3 shadow-2xs transition-all hover:shadow-sm cursor-pointer",
                tCls.card,
                isSelected && "ring-2 ring-[#155DFC]/50 border-[#155DFC]"
              )}
            >
              {content}
            </button>
          );
        }

        return (
          <div
            key={card.id}
            className={cn("rounded-2xl border p-3 shadow-2xs", tCls.card)}
          >
            {content}
          </div>
        );
      })}
    </div>
  );
}
