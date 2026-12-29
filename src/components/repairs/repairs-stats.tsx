"use client";

import {
  Wrench,
  Search,
  Package,
  CheckCircle2,
  AlertTriangle,
  Coins,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useRepairsStore } from "@/stores/repairs-store";
import { formatCurrency, formatNumber } from "@/lib/formatters";

export function RepairsStats() {
  const getKPIs = useRepairsStore((state) => state.getKPIs);
  useRepairsStore((state) => state.repairs);
  const kpis = getKPIs();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
      {/* 1. Réparations en cours */}
      <Card className="border-slate-200 shadow-2xs hover:shadow-xs transition-shadow">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">En cours d&apos;atelier</p>
            <p className="text-2xl font-bold text-slate-900 tracking-tight">
              {formatNumber(kpis.inProgressCount)}
            </p>
            <p className="text-[11px] font-medium text-blue-600 flex items-center gap-1">
              <span>Interventions actives</span>
            </p>
          </div>
          <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Wrench className="h-5 w-5" />
          </div>
        </CardContent>
      </Card>

      {/* 2. En attente de diagnostic */}
      <Card className="border-slate-200 shadow-2xs hover:shadow-xs transition-shadow">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Attente diagnostic</p>
            <p className="text-2xl font-bold text-slate-900 tracking-tight">
              {formatNumber(kpis.waitingDiagnosisCount)}
            </p>
            <p className="text-[11px] font-medium text-slate-500">
              À examiner au banc
            </p>
          </div>
          <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Search className="h-5 w-5" />
          </div>
        </CardContent>
      </Card>

      {/* 3. En attente de pièces */}
      <Card className="border-slate-200 shadow-2xs hover:shadow-xs transition-shadow">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Attente pièces</p>
            <p className="text-2xl font-bold text-slate-900 tracking-tight">
              {formatNumber(kpis.waitingPartsCount)}
            </p>
            <p className="text-[11px] font-medium text-amber-600">
              Commande fournisseur
            </p>
          </div>
          <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Package className="h-5 w-5" />
          </div>
        </CardContent>
      </Card>

      {/* 4. Réparations prêtes */}
      <Card className="border-slate-200 shadow-2xs hover:shadow-xs transition-shadow">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">Prêts au retrait</p>
            <p className="text-2xl font-bold text-slate-900 tracking-tight">
              {formatNumber(kpis.readyCount)}
            </p>
            <p className="text-[11px] font-medium text-emerald-600 flex items-center gap-1">
              <span>Clients à notifier</span>
            </p>
          </div>
          <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </CardContent>
      </Card>

      {/* 5. Réparations en retard */}
      <Card className="border-slate-200 shadow-2xs hover:shadow-xs transition-shadow">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">En retard</p>
            <p className="text-2xl font-bold text-rose-600 tracking-tight">
              {formatNumber(kpis.overdueCount)}
            </p>
            <p className="text-[11px] font-semibold text-rose-600 flex items-center gap-1">
              <AlertTriangle className="h-3 w-3" />
              <span>Délai dépassé</span>
            </p>
          </div>
          <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </CardContent>
      </Card>

      {/* 6. Chiffre d'affaires des réparations */}
      <Card className="border-slate-200 shadow-2xs hover:shadow-xs transition-shadow">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">CA Réparations</p>
            <p className="text-xl font-bold text-slate-900 tracking-tight">
              {formatCurrency(kpis.collectedRevenue)}
            </p>
            <div className="text-[10px] text-slate-500">
              <span>Estimé : </span>
              <span className="font-semibold text-slate-700">
                {formatCurrency(kpis.estimatedRevenue)}
              </span>
            </div>
          </div>
          <div className="h-10 w-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
            <Coins className="h-5 w-5" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
