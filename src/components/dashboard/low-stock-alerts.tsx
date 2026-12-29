"use client";

import * as React from "react";
import Link from "next/link";
import { Boxes, ArrowRight, Laptop, Smartphone, Headphones, HardDrive, Cpu, Plug } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DASHBOARD_DATASET } from "@/data/mock/dashboard-data";
import { cn } from "@/lib/utils";

export function LowStockAlerts() {
  const alerts = DASHBOARD_DATASET.lowStockAlerts;

  const getItemIcon = (sku: string) => {
    if (sku.startsWith("ACC-HGX")) return <Headphones className="h-4 w-4" />;
    if (sku.startsWith("ACC-USBC") || sku.startsWith("ACC-CHR")) return <Plug className="h-4 w-4" />;
    if (sku.startsWith("ACC-IP")) return <Smartphone className="h-4 w-4" />;
    if (sku.startsWith("PC-RAM")) return <Cpu className="h-4 w-4" />;
    if (sku.startsWith("SSD")) return <HardDrive className="h-4 w-4" />;
    return <Laptop className="h-4 w-4" />;
  };

  return (
    <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528] flex flex-col h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-3 pt-5 px-5">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
            <Boxes className="h-4 w-4" />
          </div>
          <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
            Articles en stock faible
          </CardTitle>
        </div>

        <Link
          href="/inventory"
          className="group inline-flex items-center gap-1 text-xs font-semibold text-[#155DFC] hover:underline"
        >
          <span>Voir tout (14)</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </CardHeader>

      <CardContent className="px-5 pb-5 pt-0 flex-1">
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {alerts.map((item) => (
            <div
              key={item.id}
              className="py-3 flex items-center justify-between gap-3 first:pt-1 last:pb-1"
            >
              {/* Product Info & Icon */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-50 border border-slate-200/80 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
                  {getItemIcon(item.sku)}
                </div>

                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold text-[#111B35] truncate dark:text-white">
                    {item.productName}
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {item.sku}
                  </span>
                </div>
              </div>

              {/* Stock and Status Badges */}
              <div className="flex items-center gap-3 shrink-0">
                <div className="flex items-center gap-2 text-right">
                  <span
                    className={cn(
                      "text-xs font-bold",
                      item.currentStock <= 2 ? "text-red-600 dark:text-red-400" : "text-amber-600 dark:text-amber-400"
                    )}
                  >
                    {item.currentStock}
                  </span>
                  <span className="text-[10px] text-slate-400">/ {item.minThreshold}</span>
                </div>

                <span
                  className={cn(
                    "text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                    item.status === "Critique"
                      ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-900"
                      : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900"
                  )}
                >
                  {item.status === "Critique" ? "Critique" : "Stock faible"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
