"use client";

import * as React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { PieChart as PieIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useDashboard } from "@/lib/use-dashboard";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: {
      name: string;
      revenue: number;
      percentage: number;
      color: string;
    };
  }>;
  ofSalesLabel: string;
}

function CategoryTooltip({ active, payload, ofSalesLabel }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="rounded-xl border border-slate-200 bg-white/95 p-2.5 shadow-xl backdrop-blur-md dark:border-slate-800 dark:bg-[#0B1528]/95">
        <div className="flex items-center gap-2 mb-1">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: data.color }}
          />
          <span className="text-xs font-semibold text-[#111B35] dark:text-white">
            {data.name}
          </span>
        </div>
        <p className="text-xs font-bold text-[#155DFC]" dir="ltr">
          {formatCurrency(data.revenue)}
        </p>
        <p className="text-[10px] text-slate-400">
          {data.percentage}% {ofSalesLabel}
        </p>
      </div>
    );
  }
  return null;
}

export function CategoryDistributionChart() {
  const { t } = useLocale();
  const dashboard = useDashboard();
  const rawCategories = dashboard.categories;
  const totalRevenue = dashboard.summary.monthRevenue;

  // Group minor categories beyond top 4 into "Other"
  const categories = React.useMemo(() => {
    if (rawCategories.length <= 5) return rawCategories;
    const top = rawCategories.slice(0, 4);
    const rest = rawCategories.slice(4);
    const otherRev = rest.reduce((acc, c) => acc + c.revenue, 0);
    const otherPct = Math.round(
      rest.reduce((acc, c) => acc + c.percentage, 0) * 10
    ) / 10;
    return [
      ...top,
      {
        id: "cat-other",
        name: t("Autres", "أخرى"),
        revenue: otherRev,
        percentage: otherPct,
        color: "#94A3B8",
      },
    ];
  }, [rawCategories, t]);

  return (
    <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528] flex flex-col h-full">
      <CardHeader className="pb-2 pt-4 px-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <PieIcon className="h-4 w-4 text-[#155DFC]" />
            <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
              {t("Répartition du CA", "توزيع المبيعات حسب النوع")}
            </CardTitle>
          </div>
          <CardDescription className="text-[11px] text-slate-500">
            {t("Par catégorie de produits", "توزيع المداخيل على الأنواع")}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="px-4 pb-4 pt-1 flex-1 flex flex-col justify-center">
        {categories.length === 0 || totalRevenue === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-8 px-4 text-center space-y-1.5 dark:border-slate-800 dark:bg-slate-900/30">
            <p className="text-base font-extrabold text-[#111B35] dark:text-white" dir="ltr">
              0 DH
            </p>
            <p className="text-xs text-slate-500">
              {t("Aucune vente par catégorie pour le moment.", "ما كاينة حتى مبيعات مصنفة دابا.")}
            </p>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative h-40 w-40 shrink-0 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<CategoryTooltip ofSalesLabel={t("du CA", "من المبيعات")} />} />
                  <Pie
                    data={categories}
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="revenue"
                  >
                    {categories.map((entry) => (
                      <Cell key={entry.id} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
                <span className="text-xs font-extrabold text-[#111B35] dark:text-white" dir="ltr">
                  {formatCurrency(totalRevenue, { showDecimals: false })}
                </span>
                <span className="text-[10px] text-slate-400">
                  {t("Ce mois", "هاد الشهر")}
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-1.5 min-w-0">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between text-xs gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-slate-700 font-medium truncate dark:text-slate-300">
                      {cat.name}
                    </span>
                  </div>
                  <span className="font-bold text-[#111B35] dark:text-white tabular-nums shrink-0">
                    {cat.percentage}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
