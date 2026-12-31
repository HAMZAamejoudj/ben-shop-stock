"use client";

import * as React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { useUIStore } from "@/stores/ui-store";
import { useLocale } from "@/lib/i18n";

export function DashboardHeader() {
  const { t, isDarija } = useLocale();
  const { dashboardDateRange, setDashboardDateRange } = useUIStore();

  const todayLabel = React.useMemo(
    () =>
      isDarija
        ? new Date().toLocaleDateString("ar-MA-u-nu-latn", {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : format(new Date(), "eee d MMM yyyy", { locale: fr }),
    [isDarija]
  );

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      {/* Title & Greeting */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111B35] dark:text-white">
          {t("Tableau de bord", "لوحة القيادة")}
        </h1>
        <p className="text-sm text-[#64748B] dark:text-slate-400">
          {t(
            "Bonjour Yassine ! Voici la performance de votre magasin.",
            "مرحبا Yassine! هادي الحالة ديال المحل ديالك."
          )}
        </p>
      </div>

      {/* Date Calendar Filter & Current Date */}
      <div className="flex flex-wrap items-center gap-2.5">
        <DateRangePicker
          value={dashboardDateRange}
          onChange={setDashboardDateRange}
          allLabel={t("Aujourd'hui", "اليوم")}
          className="h-10 px-3.5"
        />

        <div className="hidden sm:inline-flex items-center rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600 dark:bg-slate-800/80 dark:text-slate-400">
          <span>{todayLabel}</span>
        </div>
      </div>
    </div>
  );
}
