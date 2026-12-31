"use client";

import Link from "next/link";
import { Boxes, Coins, AlertTriangle, PackageX, ArrowRight } from "lucide-react";
import { useProductsStore } from "@/stores/products-store";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { getStockLevel } from "@/lib/stock-display";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function InventoryStats() {
  const { t, locale } = useLocale();
  const products = useProductsStore((state) => state.products);

  const totalUnits = products.reduce((sum, p) => sum + (p.quantity || 0), 0);
  const totalValueHT = products.reduce(
    (sum, p) => sum + (p.quantity || 0) * (p.purchasePrice || 0),
    0
  );

  let toReorder = 0;
  let outOfStock = 0;
  for (const p of products) {
    const level = getStockLevel(p, locale).id;
    if (level === "out") outOfStock += 1;
    else if (level === "low" || level === "critical") toReorder += 1;
  }

  const cards = [
    {
      id: "units",
      title: t("Articles en magasin", "سلعة ف المحل"),
      value: formatNumber(totalUnits),
      unit: t("unités", "وحدة"),
      hint: t(
        `${products.length} références différentes`,
        `${products.length} ديال السلع المختلفة`
      ),
      icon: Boxes,
      tone: "neutral" as const,
      wide: false,
    },
    {
      id: "value",
      title: t("Valeur de votre stock", "فلوسك ف الستوك"),
      value: formatCurrency(totalValueHT, { showDecimals: false }),
      hint: t(
        "Ce que la marchandise vous a coûté",
        "شحال خسّرتي على السلعة اللي عندك"
      ),
      icon: Coins,
      tone: "neutral" as const,
      wide: true,
    },
    {
      id: "reorder",
      title: t("À recommander bientôt", "خاصك تكومندي"),
      value: formatNumber(toReorder),
      unit: t(toReorder > 1 ? "articles" : "article", "سلعة"),
      hint: t("Il n'en reste presque plus", "قريبة تسالي من الرايون"),
      icon: AlertTriangle,
      tone: toReorder > 0 ? ("warn" as const) : ("neutral" as const),
      wide: false,
      href: "/inventory/alerts",
    },
    {
      id: "out",
      title: t("Épuisés", "سالاو"),
      value: formatNumber(outOfStock),
      unit: t(outOfStock > 1 ? "articles" : "article", "سلعة"),
      hint: t("Plus rien en rayon", "ما بقا منهم والو ف المحل"),
      icon: PackageX,
      tone: outOfStock > 0 ? ("danger" as const) : ("neutral" as const),
      wide: false,
      href: "/inventory/alerts",
    },
  ];

  const toneStyles = {
    neutral: {
      card: "border-slate-200 bg-white",
      icon: "bg-slate-100 text-slate-600",
      value: "text-[#111B35]",
    },
    warn: {
      card: "border-amber-300 bg-amber-50/70",
      icon: "bg-amber-200/70 text-amber-800",
      value: "text-amber-900",
    },
    danger: {
      card: "border-rose-300 bg-rose-50/70",
      icon: "bg-rose-200/70 text-rose-800",
      value: "text-rose-900",
    },
  };

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const tone = toneStyles[card.tone];

        const body = (
          <>
            <div className="flex items-start justify-between gap-3">
              <span className="min-h-10 text-sm font-semibold leading-tight text-slate-600">
                {card.title}
              </span>
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  tone.icon
                )}
              >
                <Icon className="h-5 w-5" />
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span
                className={cn(
                  "font-extrabold tracking-tight tabular-nums",
                  card.wide
                    ? "text-2xl sm:text-[28px] lg:text-3xl"
                    : "text-3xl sm:text-4xl",
                  tone.value
                )}
              >
                {card.value}
              </span>
              {card.unit && (
                <span className="text-sm font-medium text-slate-500">{card.unit}</span>
              )}
            </div>

            <p className="mt-1.5 flex items-center gap-1 text-sm text-slate-500">
              {card.hint}
              {card.href && <ArrowRight className="h-4 w-4" />}
            </p>
          </>
        );

        const className = cn(
          "block rounded-2xl border p-5 shadow-xs transition-all duration-150",
          tone.card,
          card.href && "hover:-translate-y-0.5 hover:shadow-md"
        );

        return card.href ? (
          <Link key={card.id} href={card.href} className={className}>
            {body}
          </Link>
        ) : (
          <div key={card.id} className={className}>
            {body}
          </div>
        );
      })}
    </div>
  );
}
