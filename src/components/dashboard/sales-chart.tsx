"use client";

import * as React from "react";
import Link from "next/link";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, ShoppingCart } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useDashboard } from "@/lib/use-dashboard";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import type { PeriodRange, MetricType } from "@/types/dashboard";

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    payload: {
      date: string;
      fullDate: string;
      revenue: number;
      orders: number;
    };
  }>;
  metric: MetricType;
  salesLabel: string;
  txLabel: string;
}

function CustomTooltip({ active, payload, metric, salesLabel, txLabel }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="rounded-xl border border-slate-200 bg-white/95 p-2.5 shadow-xl backdrop-blur-md dark:border-slate-800 dark:bg-[#0B1528]/95">
        <p className="text-[11px] font-semibold text-slate-500 mb-1">
          {data.date} <span className="text-[10px] text-slate-400">({data.fullDate})</span>
        </p>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#155DFC]" />
          <span className="text-xs font-bold text-[#111B35] dark:text-white" dir="ltr">
            {metric === "revenue"
              ? formatCurrency(data.revenue)
              : `${formatNumber(data.orders)} ${salesLabel}`}
          </span>
        </div>
        {metric === "revenue" && (
          <p className="text-[10px] text-slate-400 mt-0.5">
            {data.orders} {txLabel}
          </p>
        )}
      </div>
    );
  }
  return null;
}

export function SalesChart() {
  const { t } = useLocale();
  const [period, setPeriod] = React.useState<PeriodRange>("7days");
  const [metric, setMetric] = React.useState<MetricType>("revenue");

  const chartData = useDashboard().salesTrend[period];
  const hasAnySales = React.useMemo(
    () => chartData.some((d) => d.revenue > 0 || d.orders > 0),
    [chartData]
  );

  const periodLabels: Record<PeriodRange, string> = {
    "7days": t("7 derniers jours", "آخر 7 أيام"),
    "30days": t("30 derniers jours", "آخر 30 يوم"),
    "90days": t("90 derniers jours", "آخر 90 يوم"),
  };

  return (
    <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528] flex flex-col h-full">
      <CardHeader className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between pb-2 pt-4 px-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#155DFC]" />
            <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
              {t("Tendance des ventes", "تطور المبيعات")} ({periodLabels[period]})
            </CardTitle>
          </div>
          <CardDescription className="text-[11px] text-slate-500">
            {metric === "revenue"
              ? t("Évolution du chiffre d'affaires (DH)", "تطور المداخيل بالدرهم (DH)")
              : t("Nombre de ventes validées", "عدد المبيعات المكتملة")}
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex rounded-xl bg-slate-100 p-0.5 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setMetric("revenue")}
              className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition-all ${
                metric === "revenue"
                  ? "bg-white text-[#155DFC] shadow-xs dark:bg-slate-900 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
              }`}
            >
              {t("CA (DH)", "المداخيل")}
            </button>
            <button
              type="button"
              onClick={() => setMetric("orders")}
              className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition-all ${
                metric === "orders"
                  ? "bg-white text-[#155DFC] shadow-xs dark:bg-slate-900 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
              }`}
            >
              {t("Ventes", "المبيعات")}
            </button>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 text-[11px] font-medium dark:border-slate-800 dark:bg-slate-900">
            {(["7days", "30days", "90days"] as PeriodRange[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`rounded-lg px-2 py-1 transition-all ${
                  period === p
                    ? "bg-[#155DFC] text-white font-semibold"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
                }`}
              >
                {p === "7days" ? "7j" : p === "30days" ? "30j" : "90j"}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-4 pb-4 pt-1 flex-1 flex flex-col justify-center">
        {!hasAnySales ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-8 px-4 text-center space-y-2 dark:border-slate-800 dark:bg-slate-900/30">
            <p className="text-lg font-extrabold text-[#111B35] dark:text-white" dir="ltr">
              0 DH
            </p>
            <p className="text-xs text-slate-500">
              {t(
                "Aucune vente enregistrée sur cette période.",
                "ما تسجلات حتى بيعة ف هاد الفترة."
              )}
            </p>
            <Button asChild size="sm" className="h-8 rounded-xl bg-[#155DFC] text-white text-xs gap-1.5">
              <Link href="/pos">
                <ShoppingCart className="h-3.5 w-3.5" />
                {t("Ouvrir la caisse (POS)", "فتح الكاشير (POS)")}
              </Link>
            </Button>
          </div>
        ) : (
          <div className="h-52 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#155DFC" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#155DFC" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                  opacity={0.6}
                />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  dy={6}
                  minTickGap={20}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  width={54}
                  tickFormatter={(value) =>
                    metric === "revenue"
                      ? value >= 1000
                        ? `${Math.round(value / 1000)}k`
                        : `${value}`
                      : `${value}`
                  }
                />
                <Tooltip
                  content={
                    <CustomTooltip
                      metric={metric}
                      salesLabel={t("ventes", "مبيعات")}
                      txLabel={t("transactions", "معاملات")}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey={metric}
                  stroke="#155DFC"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                  activeDot={{ r: 5, fill: "#155DFC", stroke: "#ffffff", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
