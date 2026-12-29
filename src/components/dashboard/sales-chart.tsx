"use client";

import * as React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DASHBOARD_DATASET } from "@/data/mock/dashboard-data";
import { formatCurrency, formatNumber } from "@/lib/formatters";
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
}

function CustomTooltip({ active, payload, metric }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="rounded-xl border border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur-md dark:border-slate-800 dark:bg-[#0B1528]/95">
        <p className="text-xs font-semibold text-slate-500 mb-1">
          {data.date} <span className="text-[10px] text-slate-400">({data.fullDate})</span>
        </p>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#155DFC]" />
          <span className="text-sm font-bold text-[#111B35] dark:text-white">
            {metric === "revenue"
              ? formatCurrency(data.revenue)
              : `${formatNumber(data.orders)} ventes`}
          </span>
        </div>
        {metric === "revenue" && (
          <p className="text-[11px] text-slate-400 mt-1">
            {data.orders} transactions réalisées
          </p>
        )}
      </div>
    );
  }
  return null;
}

export function SalesChart() {
  const [period, setPeriod] = React.useState<PeriodRange>("7days");
  const [metric, setMetric] = React.useState<MetricType>("revenue");

  const chartData = DASHBOARD_DATASET.salesTrend[period];

  const periodLabels: Record<PeriodRange, string> = {
    "7days": "7 derniers jours",
    "30days": "30 derniers jours",
    "90days": "90 derniers jours",
  };

  return (
    <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#155DFC]" />
            <CardTitle className="text-base font-bold text-[#111B35] dark:text-white">
              Tendance des ventes
            </CardTitle>
          </div>
          <CardDescription className="text-xs text-slate-500">
            {metric === "revenue"
              ? `Évolution du chiffre d'affaires (${periodLabels[period].toLowerCase()})`
              : `Volume des commandes (${periodLabels[period].toLowerCase()})`}
          </CardDescription>
        </div>

        {/* Controls: Metric Toggle & Period Selector */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Metric Toggle */}
          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setMetric("revenue")}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                metric === "revenue"
                  ? "bg-white text-[#155DFC] shadow-xs dark:bg-slate-900 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              Chiffre d&apos;affaires
            </button>
            <button
              type="button"
              onClick={() => setMetric("orders")}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                metric === "orders"
                  ? "bg-white text-[#155DFC] shadow-xs dark:bg-slate-900 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              Nombre de ventes
            </button>
          </div>

          {/* Period Selector */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 text-xs font-medium dark:border-slate-800 dark:bg-slate-900">
            {(["7days", "30days", "90days"] as PeriodRange[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                  period === p
                    ? "bg-slate-100 font-semibold text-[#111B35] dark:bg-slate-800 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400"
                }`}
              >
                {p === "7days" ? "7j" : p === "30days" ? "30j" : "90j"}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4 pb-2">
        <div className="h-[280px] sm:h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#155DFC" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#155DFC" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E2E8F0"
                opacity={0.7}
              />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748B", fontSize: 11 }}
                dy={10}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#64748B", fontSize: 11 }}
                tickFormatter={(val) =>
                  metric === "revenue"
                    ? val >= 1000
                      ? `${val / 1000}k`
                      : `${val}`
                    : `${val}`
                }
              />
              <Tooltip content={<CustomTooltip metric={metric} />} />
              <Area
                type="monotone"
                dataKey={metric}
                stroke="#155DFC"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#salesGradient)"
                activeDot={{
                  r: 6,
                  fill: "#155DFC",
                  stroke: "#FFFFFF",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
