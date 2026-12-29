"use client";

import * as React from "react";
import Link from "next/link";
import { Wrench, ArrowRight, Clock, CheckCircle2, AlertCircle, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRepairsStore } from "@/stores/repairs-store";
import { formatDate } from "@/lib/formatters";
import type { RepairRecord } from "@/types/repairs";

export function RecentRepairs() {
  const repairs = useRepairsStore((state) => state.repairs);

  const activeRepairs = React.useMemo(() => {
    return repairs
      .filter((r) => r.status !== "delivered" && r.status !== "cancelled")
      .slice(0, 5);
  }, [repairs]);

  const todayISO = React.useMemo(() => new Date().toISOString().slice(0, 10), []);

  const getStatusBadge = (repair: RepairRecord) => {
    const isOverdue =
      repair.estimatedDeliveryDate &&
      repair.estimatedDeliveryDate < todayISO &&
      repair.status !== "delivered" &&
      repair.status !== "cancelled";

    if (isOverdue) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700 border border-red-200">
          <AlertCircle className="h-3 w-3" />
          En retard
        </span>
      );
    }

    switch (repair.status) {
      case "waiting_parts":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 border border-amber-200">
            <AlertTriangle className="h-3 w-3" />
            En attente pièce
          </span>
        );
      case "ready":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="h-3 w-3" />
            Prêt
          </span>
        );
      case "diagnosis":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 border border-indigo-200">
            <Clock className="h-3 w-3" />
            Diagnostic
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#155DFC] border border-blue-200">
            <Clock className="h-3 w-3" />
            En cours
          </span>
        );
    }
  };

  return (
    <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs flex flex-col h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-3 pt-5 px-5">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Wrench className="h-4 w-4" />
          </div>
          <CardTitle className="text-sm font-bold text-[#111B35]">
            Réparations en attente
          </CardTitle>
        </div>

        <Link
          href="/repairs"
          className="group inline-flex items-center gap-1 text-xs font-semibold text-[#155DFC] hover:underline"
        >
          <span>Voir tout ({repairs.length})</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </CardHeader>

      <CardContent className="px-5 pb-5 pt-0 flex-1">
        <div className="divide-y divide-slate-100">
          {activeRepairs.map((repair) => (
            <Link
              key={repair.id}
              href={`/repairs/${repair.id}`}
              className="py-3 flex items-center justify-between gap-3 first:pt-1 last:pb-1 hover:bg-slate-50/50 rounded-lg transition-colors px-1"
            >
              {/* OR Number and Device Info */}
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-xs font-bold px-2 py-1 rounded-lg bg-slate-100 text-[#155DFC] border border-slate-200 shrink-0">
                  {repair.repairNumber}
                </span>

                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold text-[#111B35] truncate">
                    {repair.device.brand} {repair.device.model}
                  </span>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span className="truncate max-w-[140px]">{repair.issue.reportedIssue}</span>
                    <span>•</span>
                    <span className="shrink-0">{formatDate(repair.receptionDate, "short")}</span>
                  </div>
                </div>
              </div>

              {/* Status Badge */}
              <div className="shrink-0">
                {getStatusBadge(repair)}
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
