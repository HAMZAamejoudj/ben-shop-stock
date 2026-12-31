"use client";

import * as React from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { useUIStore } from "@/stores/ui-store";
import { useLocale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/client";
import { PROFILE_STORAGE_KEY } from "@/components/shared/user-nav";

export function DashboardHeader() {
  const { t, isDarija } = useLocale();
  const { dashboardDateRange, setDashboardDateRange } = useUIStore();
  const [userName, setUserName] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    async function loadUser() {
      let overrideName: string | null = null;
      try {
        const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as { fullName?: string; shortName?: string };
          overrideName = parsed.fullName?.trim() || parsed.shortName?.trim() || null;
        }
      } catch {
        // ignore storage errors
      }

      if (overrideName && active) {
        setUserName(overrideName);
        return;
      }

      try {
        const supabase = createClient();
        const { data: auth } = await supabase.auth.getUser();
        const user = auth.user;
        if (!user || !active) return;

        const { data } = await supabase
          .from("profiles")
          .select("short_name, full_name")
          .eq("id", user.id)
          .maybeSingle();

        const resolved =
          data?.short_name?.trim() ||
          data?.full_name?.trim() ||
          user.email?.split("@")[0] ||
          null;
        if (active && resolved) setUserName(resolved);
      } catch {
        // ignore auth fetch errors
      }
    }
    void loadUser();
    return () => {
      active = false;
    };
  }, []);

  const todayLabel = React.useMemo(
    () =>
      isDarija
        ? new Date().toLocaleDateString("ar-MA-u-nu-latn", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })
        : format(new Date(), "EEEE d MMMM yyyy", { locale: fr }),
    [isDarija]
  );

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-0.5 min-w-0">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111B35] dark:text-white">
          {t("Tableau de bord", "لوحة القيادة")}
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 truncate">
          {userName
            ? t(
                `Bonjour ${userName} ! Voici le résumé de votre magasin.`,
                `مرحباً ${userName}! هادا ملخص المحل ديالك.`
              )
            : t(
                "Voici le résumé de l'activité de votre magasin.",
                "هادا ملخص نشاط المحل ديالك."
              )}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <DateRangePicker
          value={dashboardDateRange}
          onChange={setDashboardDateRange}
          allLabel={t("Aujourd'hui", "اليوم")}
          className="h-10 sm:h-9 px-3 text-xs"
        />

        <div className="hidden md:inline-flex items-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-[#0B1528] dark:text-slate-300">
          <span>{todayLabel}</span>
        </div>
      </div>
    </div>
  );
}
