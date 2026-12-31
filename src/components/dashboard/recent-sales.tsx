"use client";

import * as React from "react";
import Link from "next/link";
import { Receipt, ArrowRight, ShoppingCart } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useDashboard } from "@/lib/use-dashboard";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function RecentSales() {
  const { t, isDarija } = useLocale();
  const sales = useDashboard().recentSales.slice(0, 5);

  return (
    <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528] flex flex-col h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2.5 pt-4 px-4">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-[#155DFC] dark:bg-blue-950/60 dark:text-blue-400">
            <Receipt className="h-4 w-4" />
          </div>
          <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
            {t("Ventes récentes", "آخر المبيعات")}
          </CardTitle>
        </div>

        <Link
          href="/sales"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#155DFC] hover:underline"
        >
          <span>{t("Voir tout", "عرض الكل")}</span>
          <ArrowRight className={cn("h-3.5 w-3.5", isDarija && "rotate-180")} />
        </Link>
      </CardHeader>

      <CardContent className="px-4 pb-4 pt-0 flex-1 flex flex-col justify-center">
        {sales.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-6 px-4 text-center space-y-2 dark:border-slate-800">
            <p className="text-xs text-slate-500">
              {t("Aucune vente enregistrée.", "ما كاينة حتى بيعة مسجلة.")}
            </p>
            <Button asChild size="sm" variant="outline" className="h-8 rounded-xl text-xs gap-1.5">
              <Link href="/pos">
                <ShoppingCart className="h-3.5 w-3.5" />
                {t("Nouvelle vente", "بيعة جديدة")}
              </Link>
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {sales.map((sale) => (
              <Link
                key={sale.id}
                href={`/sales/${sale.id}`}
                className="py-2.5 flex items-center justify-between gap-2.5 hover:bg-slate-50/70 rounded-lg px-1 transition-colors dark:hover:bg-slate-900/40"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span dir="ltr" className="text-[11px] font-mono font-semibold text-slate-500">
                      {sale.orderNumber}
                    </span>
                    <span className="text-xs font-semibold text-[#111B35] dark:text-white truncate">
                      {sale.productName}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    {sale.formattedDate} · {sale.customerName}
                  </p>
                </div>

                <span
                  dir="ltr"
                  className="shrink-0 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700 font-mono dark:bg-emerald-950/40 dark:text-emerald-400"
                >
                  {sale.formattedAmount}
                </span>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
