"use client";

import { useState, useMemo } from "react";
import { Search, RotateCcw, SearchX } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRepairsStore } from "@/stores/repairs-store";
import { type RepairRecord } from "@/types/repairs";
import {
  getDeadlineInfo,
  getPriorityLabel,
  todayISO,
} from "@/lib/repair-display";
import { useLocale } from "@/lib/i18n";
import { ChangeStatusDialog } from "./change-status-dialog";
import { DeliverRepairDialog } from "./deliver-repair-dialog";
import { NotifyCustomerDialog } from "./notify-customer-dialog";
import { RepairCard } from "./repairs-list-card";
import { cn } from "@/lib/utils";

export function RepairsList() {
  const { t, locale } = useLocale();
  const repairs = useRepairsStore((state) => state.repairs);
  const technicians = useRepairsStore((state) => state.technicians);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("open");
  const [techFilter, setTechFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [visibleCount, setVisibleCount] = useState(10);

  const [statusDialogRepair, setStatusDialogRepair] = useState<RepairRecord | null>(null);
  const [deliverDialogRepair, setDeliverDialogRepair] = useState<RepairRecord | null>(null);
  const [notifyDialogRepair, setNotifyDialogRepair] = useState<RepairRecord | null>(null);

  const [today] = useState(todayISO);

  /** Chips the owner actually thinks in, not raw status codes. */
  const quickFilters = useMemo(() => {
    const open = repairs.filter(
      (r) => r.status !== "delivered" && r.status !== "cancelled"
    );
    const late = open.filter((r) => getDeadlineInfo(r, today, locale).tone === "overdue");

    return [
      { id: "open", label: t("À l'atelier", "ف الخدمة"), count: open.length },
      { id: "late", label: t("En retard", "فاتهم الوقت"), count: late.length, tone: "danger" as const },
      {
        id: "ready",
        label: t("Prêts", "واجدين"),
        count: repairs.filter((r) => r.status === "ready").length,
        tone: "success" as const,
      },
      {
        id: "unpaid",
        label: t("À encaisser", "باقي ما خلّصوش"),
        count: open.filter((r) => r.remainingBalance > 0).length,
        tone: "warn" as const,
      },
      { id: "all", label: t("Tous", "كلشي"), count: repairs.length },
    ];
  }, [repairs, today, locale, t]);

  const filteredRepairs = useMemo(() => {
    return repairs
      .filter((r) => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const haystack = [
            r.repairNumber,
            r.customer.name,
            r.customer.phone,
            r.device.brand,
            r.device.model,
            r.device.serialNumber ?? "",
            r.device.imei ?? "",
            r.issue.reportedIssue,
          ]
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }

        const isOpen = r.status !== "delivered" && r.status !== "cancelled";
        switch (statusFilter) {
          case "open":
            if (!isOpen) return false;
            break;
          case "late":
            if (!isOpen || getDeadlineInfo(r, today).tone !== "overdue") return false;
            break;
          case "ready":
            if (r.status !== "ready") return false;
            break;
          case "unpaid":
            if (!isOpen || r.remainingBalance <= 0) return false;
            break;
          case "all":
            break;
          default:
            if (r.status !== statusFilter) return false;
        }

        if (techFilter !== "all" && r.technician !== techFilter) return false;
        if (priorityFilter !== "all" && r.priority !== priorityFilter) return false;

        return true;
      })
      .sort((a, b) => {
        const aLate = getDeadlineInfo(a, today).tone === "overdue" ? 1 : 0;
        const bLate = getDeadlineInfo(b, today).tone === "overdue" ? 1 : 0;
        if (aLate !== bLate) return bLate - aLate;

        const aUrgent = a.priority === "urgent" ? 1 : 0;
        const bUrgent = b.priority === "urgent" ? 1 : 0;
        if (aUrgent !== bUrgent) return bUrgent - aUrgent;

        return a.receptionDate.localeCompare(b.receptionDate);
      });
  }, [repairs, searchQuery, statusFilter, techFilter, priorityFilter, today]);

  const hasActiveFilters =
    Boolean(searchQuery) ||
    statusFilter !== "open" ||
    techFilter !== "all" ||
    priorityFilter !== "all";

  const handleReset = () => {
    setSearchQuery("");
    setStatusFilter("open");
    setTechFilter("all");
    setPriorityFilter("all");
    setVisibleCount(10);
  };

  const toneClasses = {
    danger: "border-rose-300 bg-rose-50 text-rose-800",
    success: "border-emerald-300 bg-emerald-50 text-emerald-800",
    warn: "border-amber-300 bg-amber-50 text-amber-800",
  };

  return (
    <div className="space-y-5">
      {/* Quick filters + search */}
      <div className="space-y-3.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap gap-2">
          {quickFilters.map((chip) => {
            const active = statusFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => {
                  setStatusFilter(chip.id);
                  setVisibleCount(10);
                }}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all",
                  active
                    ? "border-[#155DFC] bg-[#155DFC] text-white shadow-xs"
                    : chip.tone && chip.count > 0
                      ? toneClasses[chip.tone]
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                )}
              >
                {chip.label}
                <span
                  className={cn(
                    "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-bold tabular-nums",
                    active ? "bg-white/25 text-white" : "bg-black/5 text-current"
                  )}
                >
                  {chip.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(10);
              }}
              placeholder={t(
                "Nom du client, téléphone, N° de dossier, IMEI…",
                "قلّب بسمية الكليان، التيليفون، رقم الدوسي ولا IMEI…"
              )}
              className="h-12 rounded-xl border-slate-200 ps-11 text-base"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:w-auto">
            <Select value={techFilter} onValueChange={setTechFilter}>
              <SelectTrigger className="h-12 rounded-xl border-slate-200 text-sm lg:w-52">
                <SelectValue placeholder={t("Réparateur", "شكون كيصاوبو")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  {t("Tous les réparateurs", "كاملين")}
                </SelectItem>
                {technicians.map((tech) => (
                  <SelectItem key={tech} value={tech}>
                    {tech}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="h-12 rounded-xl border-slate-200 text-sm lg:w-44">
                <SelectValue placeholder={t("Priorité", "مستعجل ولا لا")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("Toutes priorités", "كلشي")}</SelectItem>
                <SelectItem value="urgent">{getPriorityLabel("urgent", locale)}</SelectItem>
                <SelectItem value="normal">{getPriorityLabel("normal", locale)}</SelectItem>
                <SelectItem value="low">{getPriorityLabel("low", locale)}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              onClick={handleReset}
              className="h-12 shrink-0 gap-2 rounded-xl text-sm text-slate-600 hover:text-slate-900"
            >
              <RotateCcw className="h-4 w-4" />
              {t("Réinitialiser", "رجّع كلشي")}
            </Button>
          )}
        </div>

        <p className="text-sm text-slate-500">
          {t(
            <>
              <span className="font-semibold text-slate-700">{filteredRepairs.length}</span>{" "}
              dossier{filteredRepairs.length > 1 ? "s" : ""} affiché
              {filteredRepairs.length > 1 ? "s" : ""}
            </>,
            <>
              مبيّن <span className="font-semibold text-slate-700">{filteredRepairs.length}</span>{" "}
              ديال الدوسيات
            </>
          )}
        </p>
      </div>

      {/* Cards */}
      {filteredRepairs.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white py-20 text-center">
          <SearchX className="h-12 w-12 text-slate-300" />
          <p className="text-lg font-semibold text-slate-700">
            {t("Aucun dossier trouvé", "ما لقينا حتى دوسي")}
          </p>
          <p className="max-w-sm text-sm text-slate-500">
            {t(
              "Essayez un autre nom, numéro de téléphone ou IMEI.",
              "جرّب سمية أخرى، ولا رقم تيليفون، ولا IMEI."
            )}
          </p>
          {hasActiveFilters && (
            <Button variant="outline" onClick={handleReset} className="mt-1 rounded-xl">
              {t("Réinitialiser", "رجّع كلشي")}
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredRepairs.slice(0, visibleCount).map((repair) => (
            <RepairCard
              key={repair.id}
              repair={repair}
              today={today}
              onChangeStatus={setStatusDialogRepair}
              onNotify={setNotifyDialogRepair}
              onDeliver={setDeliverDialogRepair}
            />
          ))}

          {visibleCount < filteredRepairs.length && (
            <div className="flex justify-center pt-2">
              <Button
                variant="outline"
                onClick={() => setVisibleCount((c) => c + 10)}
                className="h-12 rounded-xl px-8 text-base"
              >
                {t(
                  `Afficher plus (${filteredRepairs.length - visibleCount} restants)`,
                  `وري كثر (${filteredRepairs.length - visibleCount} باقيين)`
                )}
              </Button>
            </div>
          )}
        </div>
      )}

      <ChangeStatusDialog
        repair={statusDialogRepair}
        open={statusDialogRepair !== null}
        onOpenChange={(open) => {
          if (!open) setStatusDialogRepair(null);
        }}
      />
      <DeliverRepairDialog
        repair={deliverDialogRepair}
        open={deliverDialogRepair !== null}
        onOpenChange={(open) => {
          if (!open) setDeliverDialogRepair(null);
        }}
      />
      <NotifyCustomerDialog
        repair={notifyDialogRepair}
        open={notifyDialogRepair !== null}
        onOpenChange={(open) => {
          if (!open) setNotifyDialogRepair(null);
        }}
      />
    </div>
  );
}
