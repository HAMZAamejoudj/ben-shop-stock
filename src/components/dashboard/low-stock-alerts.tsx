"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useProductsStore } from "@/stores/products-store";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { thumbOf } from "@/lib/data/product-images";

export function LowStockAlerts() {
  const { t, isDarija } = useLocale();
  const products = useProductsStore((s) => s.products);

  const { alerts, totalAlerts } = React.useMemo(() => {
    const low = products
      .filter((p) => p.quantity <= p.alertThreshold)
      .sort((a, b) => a.quantity - b.quantity);
    return {
      alerts: low.slice(0, 5),
      totalAlerts: low.length,
    };
  }, [products]);

  return (
    <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528] flex flex-col h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2.5 pt-4 px-4">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
            <AlertTriangle className="h-4 w-4" />
          </div>
          <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
            {t("Produits en stock faible", "منتجات ستوك ناقص")}
          </CardTitle>
        </div>

        <Link
          href="/inventory/alerts"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#155DFC] hover:underline"
        >
          <span>
            {t("Voir tout", "عرض الكل")} ({totalAlerts})
          </span>
          <ArrowRight className={cn("h-3.5 w-3.5", isDarija && "rotate-180")} />
        </Link>
      </CardHeader>

      <CardContent className="px-4 pb-4 pt-0 flex-1 flex flex-col justify-center">
        {alerts.length === 0 ? (
          <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/40 py-6 px-4 text-center space-y-1 dark:border-emerald-900/50 dark:bg-emerald-950/20">
            <CheckCircle2 className="h-6 w-6 text-emerald-600 mx-auto" />
            <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              {t("Aucune alerte de stock", "الستوك كافي لكلشي")}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {alerts.map((item) => (
              <Link
                key={item.id}
                href={`/products/${item.id}`}
                className="py-2.5 flex items-center justify-between gap-2.5 hover:bg-slate-50/70 rounded-lg px-1 transition-colors dark:hover:bg-slate-900/40"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-9 w-9 shrink-0 rounded-lg overflow-hidden bg-slate-50 border border-slate-200/80 p-0.5 flex items-center justify-center dark:bg-slate-900 dark:border-slate-800">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        thumbOf(item.images[item.mainImageIndex] || item.images[0] || "") ||
                        "/images/products/placeholder.svg"
                      }
                      alt={item.name}
                      className="h-full w-full object-contain"
                      loading="lazy"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#111B35] truncate dark:text-white">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono" dir="ltr">
                      {item.sku}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0" dir="ltr">
                  <span
                    className={cn(
                      "text-xs font-extrabold tabular-nums",
                      item.quantity === 0
                        ? "text-red-600 dark:text-red-400"
                        : "text-amber-600 dark:text-amber-400"
                    )}
                  >
                    {item.quantity}
                  </span>
                  <span className="text-[11px] text-slate-400">/ {item.alertThreshold}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
