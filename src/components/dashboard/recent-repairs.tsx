"use client";

import * as React from "react";
import Link from "next/link";
import {
  Wrench,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRepairsStore } from "@/stores/repairs-store";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { RepairRecord } from "@/types/repairs";

export function RecentRepairs() {
  const { t, isDarija } = useLocale();
  const repairs = useRepairsStore((state) => state.repairs);

  const activeRepairs = React.useMemo(
    () =>
      repairs
        .filter((r) => r.status !== "delivered" && r.status !== "cancelled")
        .slice(0, 5),
    [repairs]
  );

  const todayISO = React.useMemo(() => new Date().toISOString().slice(0, 10), []);

  const getStatusBadge = (repair: RepairRecord) => {
    const isOverdue =
      repair.estimatedDeliveryDate &&
      repair.estimatedDeliveryDate < todayISO &&
      repair.status !== "delivered" &&
      repair.status !== "cancelled";

    if (isOverdue) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700 border border-red-200 dark:bg-red-950/40 dark:text-red-400">
          <AlertCircle className="h-3 w-3" />
          {t("En retard", "متأخرة")}
        </span>
      );
    }

    switch (repair.status) {
      case "waiting_parts":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-400">
            <AlertTriangle className="h-3 w-3" />
            {t("Attente pièce", "كتسنى قطعة")}
          </span>
        );
      case "ready":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400">
            <CheckCircle2 className="h-3 w-3" />
            {t("Prêt", "جاهزة للتسليم")}
          </span>
        );
      case "diagnosis":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 border border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400">
            <Clock className="h-3 w-3" />
            {t("Diagnostic", "ف التشخيص")}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#155DFC] border border-blue-200 dark:bg-blue-950/40 dark:text-blue-400">
            <Clock className="h-3 w-3" />
            {t("En cours", "قيد الإصلاح")}
          </span>
        );
    }
  };

  return (
    <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528] flex flex-col h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2.5 pt-4 px-4">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Wrench className="h-4 w-4" />
          </div>
          <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
            {t("Réparations en attente", "الإصلاحات في الانتظار")}
          </CardTitle>
        </div>

        <Link
          href="/repairs"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#155DFC] hover:underline"
        >
          <span>{t("Voir tout", "عرض الكل")}</span>
          <ArrowRight className={cn("h-3.5 w-3.5", isDarija && "rotate-180")} />
        </Link>
      </CardHeader>

      <CardContent className="px-4 pb-4 pt-0 flex-1 flex flex-col justify-center">
        {activeRepairs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 py-6 px-4 text-center space-y-1 dark:border-slate-800">
            <p className="text-xs text-slate-500">
              {t("Aucune réparation en attente.", "ما كاين حتى إصلاح ف الانتظار.")}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {activeRepairs.map((repair) => (
              <Link
                key={repair.id}
                href={`/repairs/${repair.id}`}
                className="py-2.5 flex items-center justify-between gap-2.5 hover:bg-slate-50/70 rounded-lg px-1 transition-colors dark:hover:bg-slate-900/40"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs font-semibold text-[#111B35] dark:text-white truncate">
                    {repair.device.brand} {repair.device.model}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">
                    <span dir="ltr" className="font-mono">
                      {repair.repairNumber}
                    </span>{" "}
                    · {repair.customer.name}
                  </p>
                </div>

                <div className="shrink-0">{getStatusBadge(repair)}</div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
