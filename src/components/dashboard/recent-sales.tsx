"use client";

import * as React from "react";
import Link from "next/link";
import {
  Receipt,
  ArrowRight,
  Smartphone,
  Laptop,
  Gamepad2,
  Monitor,
  Shield,
  CreditCard,
  Banknote,
  Building,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DASHBOARD_DATASET } from "@/data/mock/dashboard-data";
import type { PaymentMethod } from "@/types/dashboard";

export function RecentSales() {
  const sales = DASHBOARD_DATASET.recentSales;

  const getProductIcon = (category: string) => {
    switch (category) {
      case "Smartphones":
        return <Smartphone className="h-4 w-4" />;
      case "PC portable":
        return <Laptop className="h-4 w-4" />;
      case "Gaming":
        return <Gamepad2 className="h-4 w-4" />;
      case "PC gamer":
        return <Monitor className="h-4 w-4" />;
      default:
        return <Shield className="h-4 w-4" />;
    }
  };

  const getPaymentIcon = (method: PaymentMethod) => {
    switch (method) {
      case "Carte Bancaire":
        return <CreditCard className="h-3 w-3" />;
      case "Espèces":
        return <Banknote className="h-3 w-3" />;
      default:
        return <Building className="h-3 w-3" />;
    }
  };

  return (
    <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528] flex flex-col h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-3 pt-5 px-5">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-[#155DFC] dark:bg-blue-950/60 dark:text-blue-400">
            <Receipt className="h-4 w-4" />
          </div>
          <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
            Ventes récentes
          </CardTitle>
        </div>

        <Link
          href="/sales"
          className="group inline-flex items-center gap-1 text-xs font-semibold text-[#155DFC] hover:underline"
        >
          <span>Voir toutes</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </CardHeader>

      <CardContent className="px-5 pb-5 pt-0 flex-1">
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {sales.map((sale) => (
            <div
              key={sale.id}
              className="py-3 flex items-center justify-between gap-3 first:pt-1 last:pb-1"
            >
              {/* Product icon & Info */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-50 border border-slate-200/80 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
                  {getProductIcon(sale.category)}
                </div>

                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold text-[#111B35] truncate dark:text-white">
                    {sale.productName}
                  </span>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span>{sale.formattedDate}</span>
                    <span>•</span>
                    <span className="truncate">{sale.customerName}</span>
                  </div>
                </div>
              </div>

              {/* Amount and Payment method */}
              <div className="flex flex-col items-end shrink-0">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                  {sale.formattedAmount}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                  {getPaymentIcon(sale.paymentMethod)}
                  {sale.paymentMethod}
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
