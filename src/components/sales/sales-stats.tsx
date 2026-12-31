"use client";

import { ShoppingBag, TrendingUp, Receipt, Calculator } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { usePosStore } from "@/stores/pos-store";
import { useLocale } from "@/lib/i18n";
import { useMemo } from "react";

export function SalesStats() {
  const { t } = useLocale();
  const sales = usePosStore((state) => state.sales);

  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    // Find sales matching today's date (or 2025-01-28 for mock date range)
    const todaySales = sales.filter((s) => {
      const saleDate = s.createdAt.slice(0, 10);
      return saleDate === today || saleDate === "2025-01-28";
    });

    const todayCount = todaySales.length;
    const todayRevenue = todaySales.reduce((acc, s) => acc + s.totalTTC, 0);

    const totalTickets = sales.length;
    const totalRevenue = sales.reduce((acc, s) => acc + s.totalTTC, 0);
    const avgTicket = totalTickets > 0 ? totalRevenue / totalTickets : 0;

    return {
      todayCount,
      todayRevenue,
      totalTickets,
      avgTicket,
    };
  }, [sales]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* 1. Ventes du jour */}
      <Card className="border-slate-200 shadow-2xs hover:shadow-xs transition-shadow">
        <CardContent className="p-4 sm:p-5 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">
              {t("Ventes du jour", "البيعات ديال اليوم")}
            </p>
            <p className="text-2xl font-bold tabular-nums whitespace-nowrap text-slate-900 tracking-tight">
              {formatNumber(stats.todayCount)}
            </p>
            <p className="text-[11px] font-medium text-emerald-600 flex items-center gap-1 whitespace-nowrap">
              <TrendingUp className="h-3 w-3" />
              <span className="tabular-nums">+18,6%</span>
              <span>{t("vs hier", "على البارح")}</span>
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <ShoppingBag className="h-5 w-5" />
          </div>
        </CardContent>
      </Card>

      {/* 2. Chiffre d'affaires du jour */}
      <Card className="border-slate-200 shadow-2xs hover:shadow-xs transition-shadow">
        <CardContent className="p-4 sm:p-5 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">
              {t("Chiffre d'affaires (TTC)", "الدخل ديال اليوم (كامل)")}
            </p>
            <p className="text-2xl font-bold tabular-nums whitespace-nowrap text-slate-900 tracking-tight">
              {formatCurrency(stats.todayRevenue)}
            </p>
            <p className="text-[11px] font-medium text-emerald-600 flex items-center gap-1 whitespace-nowrap">
              <TrendingUp className="h-3 w-3" />
              <span className="tabular-nums">+12,4%</span>
              <span>{t("vs moy.", "على المعدل")}</span>
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <TrendingUp className="h-5 w-5" />
          </div>
        </CardContent>
      </Card>

      {/* 3. Nombre de tickets */}
      <Card className="border-slate-200 shadow-2xs hover:shadow-xs transition-shadow">
        <CardContent className="p-4 sm:p-5 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">
              {t("Total des tickets émis", "كل التشيكيات اللي خرجو")}
            </p>
            <p className="text-2xl font-bold tabular-nums whitespace-nowrap text-slate-900 tracking-tight">
              {formatNumber(stats.totalTickets)}
            </p>
            <p className="text-[11px] font-medium text-slate-500">
              {t("Session & démo active", "من اللول حتى لدابا")}
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
            <Receipt className="h-5 w-5" />
          </div>
        </CardContent>
      </Card>

      {/* 4. Panier moyen */}
      <Card className="border-slate-200 shadow-2xs hover:shadow-xs transition-shadow">
        <CardContent className="p-4 sm:p-5 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">
              {t("Panier moyen (TTC)", "معدل التشيكي الواحد")}
            </p>
            <p className="text-2xl font-bold tabular-nums whitespace-nowrap text-slate-900 tracking-tight">
              {formatCurrency(stats.avgTicket)}
            </p>
            <p className="text-[11px] font-medium text-slate-500">
              {t("Par transaction client", "شحال كيخلّص الكليان ف المتوسط")}
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Calculator className="h-5 w-5" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
