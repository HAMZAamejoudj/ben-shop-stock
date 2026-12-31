"use client";

import * as React from "react";
import {
  ShoppingCart,
  Coins,
  Package,
  Wrench,
  TrendingUp,
  AlertTriangle,
  Clock,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useDashboard } from "@/lib/use-dashboard";
import { useUIStore } from "@/stores/ui-store";
import { useRepairsStore } from "@/stores/repairs-store";

export function DashboardStats() {
  const { selectedDatePreset } = useUIStore();
  const repairs = useRepairsStore((state) => state.repairs);
  const dashboard = useDashboard();

  const isMonthView = selectedDatePreset === "month" || selectedDatePreset === "30days";
  const baseMetrics = isMonthView
    ? dashboard.kpis.month
    : dashboard.kpis.today;

  const todayISO = React.useMemo(() => new Date().toISOString().slice(0, 10), []);
  const activeRepairsCount = repairs.filter(
    (r) => r.status !== "delivered" && r.status !== "cancelled"
  ).length;
  const overdueRepairsCount = repairs.filter(
    (r) =>
      r.estimatedDeliveryDate &&
      r.estimatedDeliveryDate < todayISO &&
      r.status !== "delivered" &&
      r.status !== "cancelled"
  ).length;

  const repairMetric = {
    ...baseMetrics[3],
    value: activeRepairsCount,
    formattedValue: String(activeRepairsCount),
    alertText: overdueRepairsCount > 0 ? `Dont ${overdueRepairsCount} en retard` : "Tous dans les délais",
  };

  const metrics = [baseMetrics[0], baseMetrics[1], baseMetrics[2], repairMetric];

  const cardConfigs = [
    {
      metric: metrics[0],
      icon: ShoppingCart,
      iconBg: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400",
      accentBorder: "border-emerald-100 dark:border-emerald-900/40",
      badge: (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
          <TrendingUp className="h-3 w-3" />
          +{metrics[0].changePercent}% {metrics[0].changeLabel}
        </span>
      ),
    },
    {
      metric: metrics[1],
      icon: Coins,
      iconBg: "bg-blue-50 text-[#155DFC] dark:bg-blue-950/50 dark:text-blue-400",
      accentBorder: "border-blue-100 dark:border-blue-900/40",
      badge: (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
          <TrendingUp className="h-3 w-3" />
          +{metrics[1].changePercent}% {metrics[1].changeLabel}
        </span>
      ),
    },
    {
      metric: metrics[2],
      icon: Package,
      iconBg: "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400",
      accentBorder: "border-amber-100 dark:border-amber-900/40",
      badge: (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 border border-amber-200/60 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-900">
          <AlertTriangle className="h-3 w-3" />
          {metrics[2].alertText}
        </span>
      ),
    },
    {
      metric: metrics[3],
      icon: Wrench,
      iconBg: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400",
      accentBorder: "border-indigo-100 dark:border-indigo-900/40",
      badge: (
        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700 border border-red-200/60 dark:bg-red-950/60 dark:text-red-400 dark:border-red-900">
          <Clock className="h-3 w-3" />
          {metrics[3].alertText || "5 urgentes"}
        </span>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cardConfigs.map((config) => {
        const Icon = config.icon;
        const m = config.metric;

        return (
          <Card
            key={m.id}
            className="card-elevation-hover overflow-hidden rounded-2xl border-[#E8EEF5] bg-white transition-all dark:bg-[#0B1528] dark:border-[#1A2E54]"
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#64748B] dark:text-slate-400">
                  {m.title}
                </span>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${config.iconBg} shadow-2xs`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>

              <div className="mt-3 space-y-2">
                <div className="text-2xl font-bold tracking-tight text-[#111B35] dark:text-white">
                  {m.formattedValue}
                </div>

                <div className="flex items-center justify-between pt-1">
                  {config.badge}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
