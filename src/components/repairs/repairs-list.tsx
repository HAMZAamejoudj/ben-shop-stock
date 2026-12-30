"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  RotateCcw,
  Phone,
  MessageSquare,
  Truck,
  ArrowRightLeft,
  Printer,
  SearchX,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";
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
import { formatCurrency, formatDate } from "@/lib/formatters";
import { REPAIR_STATUS_CONFIG, PRIORITY_CONFIG, type RepairRecord } from "@/types/repairs";
import {
  STATUS_PRESENTATION,
  DEVICE_ICON,
  getDeadlineInfo,
  todayISO,
} from "@/lib/repair-display";
import { ChangeStatusDialog } from "./change-status-dialog";
import { DeliverRepairDialog } from "./deliver-repair-dialog";
import { NotifyCustomerDialog } from "./notify-customer-dialog";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  One repair file as a card: status first, then who and what.        */
/* ------------------------------------------------------------------ */

function RepairCard({
  repair,
  today,
  onChangeStatus,
  onNotify,
  onDeliver,
}: {
  repair: RepairRecord;
  today: string;
  onChangeStatus: (r: RepairRecord) => void;
  onNotify: (r: RepairRecord) => void;
  onDeliver: (r: RepairRecord) => void;
}) {
  const status = REPAIR_STATUS_CONFIG[repair.status];
  const presentation = STATUS_PRESENTATION[repair.status];
  const StatusIcon = presentation.icon;
  const DeviceIcon = DEVICE_ICON[repair.device.type] ?? DEVICE_ICON.other;
  const deadline = getDeadlineInfo(repair, today);
  const isUrgent = repair.priority === "urgent";
  const isClosed = repair.status === "delivered" || repair.status === "cancelled";

  return (
    <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:border-[#155DFC]/40 hover:shadow-md">
      {/* Status accent strip */}
      <span
        aria-hidden="true"
        className={cn("absolute inset-y-0 left-0 w-1.5", presentation.accentClass)}
      />

      <div className="space-y-4 p-4 pl-5 sm:p-5 sm:pl-6">
        {/* Row 1 — status, ticket number, flags */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-bold",
              presentation.chipClass
            )}
          >
            <StatusIcon className="h-4 w-4" />
            {status.label}
          </span>

          <Link
            href={`/repairs/${repair.id}`}
            className="font-mono text-base font-bold text-[#155DFC] hover:underline"
          >
            {repair.repairNumber}
          </Link>

          {isUrgent && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs",
                PRIORITY_CONFIG.urgent.badgeClass
              )}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Urgent
            </span>
          )}

          {deadline.tone === "overdue" && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-800">
              {deadline.label}
            </span>
          )}

          {!isClosed && (
            <span className="ml-auto hidden text-sm font-medium text-slate-500 sm:block">
              {presentation.nextAction}
            </span>
          )}
        </div>

        {/* Row 2 — the device and the fault */}
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <DeviceIcon className="h-6 w-6" />
          </span>

          <div className="min-w-0 flex-1">
            <Link
              href={`/repairs/${repair.id}`}
              className="block text-base font-bold leading-snug text-[#111B35] hover:text-[#155DFC] sm:text-lg"
            >
              {repair.device.brand} {repair.device.model}
            </Link>
            <p className="mt-0.5 text-sm text-slate-600">{repair.issue.reportedIssue}</p>
          </div>
        </div>

        {/* Row 3 — customer, dates, money */}
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-100 pt-3.5 lg:grid-cols-4">
          <div className="min-w-0">
            <dt className="text-xs font-medium text-slate-500">Client</dt>
            <dd className="truncate text-sm font-semibold text-slate-800">
              {repair.customer.name}
            </dd>
            <dd>
              <a
                href={`tel:${repair.customer.phone.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-1 whitespace-nowrap text-xs text-slate-500 hover:text-[#155DFC]"
              >
                <Phone className="h-3 w-3" />
                {repair.customer.phone}
              </a>
            </dd>
          </div>

          <div className="min-w-0">
            <dt className="text-xs font-medium text-slate-500">Déposé le</dt>
            <dd className="text-sm font-semibold text-slate-800">
              {formatDate(repair.receptionDate, "short")}
            </dd>
            <dd className={cn("text-xs", deadline.className)}>{deadline.label}</dd>
          </div>

          <div className="min-w-0">
            <dt className="text-xs font-medium text-slate-500">Réparateur</dt>
            <dd className="truncate text-sm font-semibold text-slate-800">
              {repair.technician}
            </dd>
          </div>

          <div className="min-w-0">
            <dt className="text-xs font-medium text-slate-500">
              {repair.remainingBalance > 0 ? "Reste à payer" : "Règlement"}
            </dt>
            <dd
              className={cn(
                "text-base font-bold tabular-nums",
                repair.remainingBalance > 0 ? "text-rose-700" : "text-emerald-700"
              )}
            >
              {repair.remainingBalance > 0
                ? formatCurrency(repair.remainingBalance)
                : "Soldé"}
            </dd>
            <dd className="text-xs text-slate-500">
              Devis {formatCurrency(repair.currentQuote.totalTTC)}
            </dd>
          </div>
        </dl>

        {/* Row 4 — the actions that matter, written out */}
        <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3.5">
          <Button
            asChild
            variant="outline"
            className="h-10 flex-1 gap-1.5 rounded-xl text-sm font-semibold sm:flex-none"
          >
            <Link href={`/repairs/${repair.id}`}>
              Ouvrir le dossier
              <ChevronRight className="h-4 w-4" />
            </Link>
          </Button>

          {!isClosed && (
            <Button
              type="button"
              variant="outline"
              onClick={() => onChangeStatus(repair)}
              className="h-10 flex-1 gap-1.5 rounded-xl text-sm font-semibold sm:flex-none"
            >
              <ArrowRightLeft className="h-4 w-4" />
              Changer l&apos;étape
            </Button>
          )}

          {repair.status === "ready" && (
            <>
              <Button
                type="button"
                onClick={() => onNotify(repair)}
                className="h-10 flex-1 gap-1.5 rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 sm:flex-none"
              >
                <MessageSquare className="h-4 w-4" />
                Prévenir le client
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => onDeliver(repair)}
                className="h-10 flex-1 gap-1.5 rounded-xl border-teal-300 text-sm font-semibold text-teal-700 hover:bg-teal-50 sm:flex-none"
              >
                <Truck className="h-4 w-4" />
                Remettre au client
              </Button>
            </>
          )}

          <Button
            asChild
            variant="outline"
            className="h-10 w-10 shrink-0 rounded-xl p-0"
            title="Imprimer le bon de dépôt"
          >
            <Link href={`/repairs/${repair.id}/receipt`} aria-label="Imprimer le bon de dépôt">
              <Printer className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */

export function RepairsList() {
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
    const late = open.filter((r) => getDeadlineInfo(r, today).tone === "overdue");

    return [
      { id: "open", label: "En cours", count: open.length },
      { id: "late", label: "En retard", count: late.length, tone: "danger" as const },
      {
        id: "ready",
        label: "Prêts à rendre",
        count: repairs.filter((r) => r.status === "ready").length,
        tone: "success" as const,
      },
      {
        id: "unpaid",
        label: "Reste à encaisser",
        count: open.filter((r) => r.remainingBalance > 0).length,
        tone: "warn" as const,
      },
      { id: "all", label: "Tous les dossiers", count: repairs.length },
    ];
  }, [repairs, today]);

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
        // Late first, then urgent, then oldest deposit.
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
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(10);
              }}
              placeholder="Nom du client, téléphone, N° de dossier, IMEI…"
              className="h-12 rounded-xl border-slate-200 pl-11 text-base"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:w-auto">
            <Select value={techFilter} onValueChange={setTechFilter}>
              <SelectTrigger className="h-12 rounded-xl border-slate-200 text-sm lg:w-52">
                <SelectValue placeholder="Réparateur" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les réparateurs</SelectItem>
                {technicians.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="h-12 rounded-xl border-slate-200 text-sm lg:w-44">
                <SelectValue placeholder="Priorité" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes priorités</SelectItem>
                <SelectItem value="urgent">Urgente</SelectItem>
                <SelectItem value="normal">Normale</SelectItem>
                <SelectItem value="low">Faible</SelectItem>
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
              Réinitialiser
            </Button>
          )}
        </div>

        <p className="text-sm text-slate-500">
          <span className="font-semibold text-slate-700">{filteredRepairs.length}</span>{" "}
          dossier{filteredRepairs.length > 1 ? "s" : ""} affiché
          {filteredRepairs.length > 1 ? "s" : ""}
        </p>
      </div>

      {/* Cards */}
      {filteredRepairs.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white py-20 text-center">
          <SearchX className="h-12 w-12 text-slate-300" />
          <p className="text-lg font-semibold text-slate-700">Aucun dossier trouvé</p>
          <p className="max-w-sm text-sm text-slate-500">
            Essayez un autre nom, numéro de téléphone ou IMEI.
          </p>
          {hasActiveFilters && (
            <Button variant="outline" onClick={handleReset} className="mt-1 rounded-xl">
              Réinitialiser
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
                Afficher plus ({filteredRepairs.length - visibleCount} restants)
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
