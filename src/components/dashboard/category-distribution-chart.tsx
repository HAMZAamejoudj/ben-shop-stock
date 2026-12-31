"use client";

import * as React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { PieChart as PieIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useDashboard } from "@/lib/use-dashboard";
import { formatCurrency } from "@/lib/formatters";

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
}

function CategoryTooltip({ active, payload }: CustomTooltipProps) {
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
        <p className="text-sm font-bold text-[#155DFC]">
          {formatCurrency(data.revenue)}
        </p>
        <p className="text-[11px] text-slate-400">
          {data.percentage}% du chiffre d&apos;affaires
        </p>
      </div>
    );
  }
  return null;
}

export function CategoryDistributionChart() {
  const dashboard = useDashboard();
  const categories = dashboard.categories;
  const totalRevenue = dashboard.summary.monthRevenue;

  return (
    <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <PieIcon className="h-4 w-4 text-[#155DFC]" />
              <CardTitle className="text-base font-bold text-[#111B35] dark:text-white">
                Répartition du chiffre d&apos;affaires
              </CardTitle>
            </div>
            <CardDescription className="text-xs text-slate-500">
              Distribution des ventes par famille de produits ce mois-ci
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-2">
        {/* Donut Chart with Center Label */}
        <div className="relative h-48 sm:h-52 w-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip content={<CategoryTooltip />} />
              <Pie
                data={categories}
                cx="50%"
                cy="50%"
                innerRadius={58}
                outerRadius={84}
                paddingAngle={4}
                dataKey="revenue"
              >
                {categories.map((entry) => (
                  <Cell
                    key={entry.id}
                    fill={entry.color}
                    stroke="none"
                    className="transition-all duration-200 hover:opacity-80 cursor-pointer"
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          {/* Center Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-sm sm:text-base font-extrabold text-[#111B35] dark:text-white">
              {formatCurrency(totalRevenue, { showDecimals: false })}
            </span>
            <span className="text-[10px] text-slate-400 font-medium">Ce mois-ci</span>
          </div>
        </div>

        {/* Categories Legend List */}
        <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between text-xs py-1"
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

              <div className="flex items-center gap-2.5 shrink-0">
                <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                  {cat.percentage}%
                </span>
                <span className="font-semibold text-slate-900 w-16 text-right dark:text-white">
                  {formatCurrency(cat.revenue, { showDecimals: false })}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
