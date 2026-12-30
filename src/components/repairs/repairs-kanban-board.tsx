"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Table as TableIcon,
  Plus,
  Search,
  RotateCcw,
  Kanban,
  ArrowRightLeft,
  Phone,
  AlertTriangle,
  Truck,
} from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRepairsStore } from "@/stores/repairs-store";
import { formatCurrency } from "@/lib/formatters";
import { REPAIR_STATUS_CONFIG, type RepairRecord } from "@/types/repairs";
import {
  STATUS_PRESENTATION,
  BOARD_STATUSES,
  DEVICE_ICON,
  getDeadlineInfo,
  todayISO,
} from "@/lib/repair-display";
import { ChangeStatusDialog } from "./change-status-dialog";
import { DeliverRepairDialog } from "./deliver-repair-dialog";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  A card on the board — compact, but every word readable.           */
/* ------------------------------------------------------------------ */

function BoardCard({
  repair,
  today,
  onChangeStatus,
  onDeliver,
}: {
  repair: RepairRecord;
  today: string;
  onChangeStatus: (r: RepairRecord) => void;
  onDeliver: (r: RepairRecord) => void;
}) {
  const presentation = STATUS_PRESENTATION[repair.status];
  const DeviceIcon = DEVICE_ICON[repair.device.type] ?? DEVICE_ICON.other;
  const deadline = getDeadlineInfo(repair, today);
  const isUrgent = repair.priority === "urgent";

  return (
    <article className="relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition-all hover:border-[#155DFC]/50 hover:shadow-md">
      <span
        aria-hidden="true"
        className={cn("absolute inset-y-0 left-0 w-1", presentation.accentClass)}
      />

      <div className="space-y-2.5 p-3.5 pl-4">
        {/* Ticket + flags */}
        <div className="flex flex-wrap items-center gap-1.5">
          <Link
            href={`/repairs/${repair.id}`}
            className="font-mono text-sm font-bold text-[#155DFC] hover:underline"
          >
            {repair.repairNumber}
          </Link>
          {isUrgent && (
            <span className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-[11px] font-bold text-rose-700">
              <AlertTriangle className="h-3 w-3" />
              Urgent
            </span>
          )}
          {deadline.tone === "overdue" && (
            <span className="rounded-md border border-rose-300 bg-rose-100 px-1.5 py-0.5 text-[11px] font-bold text-rose-800">
              En retard
            </span>
          )}
        </div>

        {/* Device */}
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <DeviceIcon className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0">
            <Link
              href={`/repairs/${repair.id}`}
              className="block text-sm font-bold leading-snug text-[#111B35] hover:text-[#155DFC]"
            >
              {repair.device.brand} {repair.device.model}
            </Link>
            <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-slate-500">
              {repair.issue.reportedIssue}
            </p>
          </div>
        </div>

        {/* Customer */}
        <div className="space-y-0.5 border-t border-slate-100 pt-2.5">
          <p className="truncate text-sm font-semibold text-slate-800">
            {repair.customer.name}
          </p>
          <a
            href={`tel:${repair.customer.phone.replace(/\s/g, "")}`}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#155DFC]"
          >
            <Phone className="h-3 w-3" />
            {repair.customer.phone}
          </a>
        </div>

        {/* Money + deadline */}
        <div className="flex items-end justify-between gap-2 border-t border-slate-100 pt-2.5">
          <span className={cn("text-xs", deadline.className)}>{deadline.label}</span>
          <span
            className={cn(
              "shrink-0 text-sm font-bold tabular-nums",
              repair.remainingBalance > 0 ? "text-rose-700" : "text-emerald-700"
            )}
          >
            {repair.remainingBalance > 0
              ? formatCurrency(repair.remainingBalance, { showDecimals: false })
              : "Soldé"}
          </span>
        </div>

        {/* Actions */}
        <div className="flex gap-1.5 pt-0.5">
          {repair.status === "ready" ? (
            <Button
              type="button"
              onClick={() => onDeliver(repair)}
              className="h-9 flex-1 gap-1.5 rounded-lg bg-teal-600 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Truck className="h-3.5 w-3.5" />
              Remettre
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={() => onChangeStatus(repair)}
              className="h-9 flex-1 gap-1.5 rounded-lg text-xs font-semibold"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
              Étape suivante
            </Button>
          )}
          <Button asChild variant="outline" className="h-9 rounded-lg px-2.5 text-xs font-semibold">
            <Link href={`/repairs/${repair.id}`}>Ouvrir</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */

export function RepairsKanbanBoard() {
  const repairs = useRepairsStore((state) => state.repairs);
  const technicians = useRepairsStore((state) => state.technicians);

  const [searchQuery, setSearchQuery] = useState("");
  const [techFilter, setTechFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [statusDialogRepair, setStatusDialogRepair] = useState<RepairRecord | null>(null);
  const [deliverDialogRepair, setDeliverDialogRepair] = useState<RepairRecord | null>(null);

  const [today] = useState(todayISO);

  const filteredRepairs = useMemo(() => {
    return repairs.filter((r) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const haystack = [
          r.repairNumber,
          r.customer.name,
          r.customer.phone,
          r.device.brand,
          r.device.model,
          r.issue.reportedIssue,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (techFilter !== "all" && r.technician !== techFilter) return false;
      if (priorityFilter !== "all" && r.priority !== priorityFilter) return false;
      return true;
    });
  }, [repairs, searchQuery, techFilter, priorityFilter]);

  /** One bucket per board column, late files floated to the top. */
  const columns = useMemo(() => {
    return BOARD_STATUSES.map((status) => {
      const items = filteredRepairs
        .filter((r) => r.status === status)
        .sort((a, b) => {
          const aLate = getDeadlineInfo(a, today).tone === "overdue" ? 1 : 0;
          const bLate = getDeadlineInfo(b, today).tone === "overdue" ? 1 : 0;
          if (aLate !== bLate) return bLate - aLate;
          return a.receptionDate.localeCompare(b.receptionDate);
        });

      return {
        status,
        label: REPAIR_STATUS_CONFIG[status].label,
        presentation: STATUS_PRESENTATION[status],
        items,
        lateCount: items.filter((r) => getDeadlineInfo(r, today).tone === "overdue").length,
      };
    });
  }, [filteredRepairs, today]);

  const hasActiveFilters =
    Boolean(searchQuery) || techFilter !== "all" || priorityFilter !== "all";

  const totalOnBoard = columns.reduce((sum, c) => sum + c.items.length, 0);

  return (
    <PageContainer className="max-w-[1700px] space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#111B35] sm:text-3xl">
            <Kanban className="h-7 w-7 text-[#155DFC]" />
            Tableau de l&apos;atelier
          </h1>
          <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
            Où en est chaque appareil, de son dépôt jusqu&apos;à sa remise au client.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <Button
            asChild
            variant="outline"
            className="h-12 gap-2 rounded-xl text-sm font-semibold"
          >
            <Link href="/repairs">
              <TableIcon className="h-5 w-5" />
              Vue liste
            </Link>
          </Button>
          <Button
            asChild
            className="h-12 gap-2 rounded-xl bg-[#155DFC] text-sm font-semibold hover:bg-blue-700"
          >
            <Link href="/repairs/new">
              <Plus className="h-5 w-5" />
              Nouveau dossier
            </Link>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nom du client, N° de dossier, appareil…"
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
              onClick={() => {
                setSearchQuery("");
                setTechFilter("all");
                setPriorityFilter("all");
              }}
              className="h-12 shrink-0 gap-2 rounded-xl text-sm text-slate-600 hover:text-slate-900"
            >
              <RotateCcw className="h-4 w-4" />
              Réinitialiser
            </Button>
          )}
        </div>

        <p className="mt-3 text-sm text-slate-500">
          <span className="font-semibold text-slate-700">{totalOnBoard}</span> appareil
          {totalOnBoard > 1 ? "s" : ""} dans l&apos;atelier
        </p>
      </div>

      {/*
        Below xl the board stacks into sections: 6 columns side by side on a
        phone means reading nothing. From xl it is a real board that scrolls
        sideways.
      */}
      <div className="space-y-4 xl:hidden">
        {columns.map((column) => {
          const Icon = column.presentation.icon;
          if (column.items.length === 0) return null;

          return (
            <section
              key={column.status}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50/80 p-4">
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1",
                    column.presentation.iconClass
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold text-[#111B35]">{column.label}</h2>
                  <p className="text-sm text-slate-500">
                    {column.presentation.nextAction}
                  </p>
                </div>
                <span className="shrink-0 rounded-lg bg-slate-200 px-2.5 py-1 text-sm font-bold tabular-nums text-slate-800">
                  {column.items.length}
                </span>
              </div>

              <div className="space-y-3 p-3">
                {column.items.map((repair) => (
                  <BoardCard
                    key={repair.id}
                    repair={repair}
                    today={today}
                    onChangeStatus={setStatusDialogRepair}
                    onDeliver={setDeliverDialogRepair}
                  />
                ))}
              </div>
            </section>
          );
        })}

        {totalOnBoard === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <p className="text-lg font-semibold text-slate-700">
              Aucun appareil dans l&apos;atelier
            </p>
          </div>
        )}
      </div>

      {/* The real board */}
      <div className="hidden xl:block">
        <div className="flex gap-4 overflow-x-auto pb-4">
          {columns.map((column) => {
            const Icon = column.presentation.icon;

            return (
              <div
                key={column.status}
                className="flex max-h-[calc(100vh-19rem)] min-h-80 w-[290px] shrink-0 flex-col rounded-2xl border border-slate-200 bg-slate-50/70"
              >
                {/* Column header — stays put while the column scrolls */}
                <div className="shrink-0 rounded-t-2xl border-b border-slate-200 bg-white p-3.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1",
                        column.presentation.iconClass
                      )}
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <h2 className="min-w-0 flex-1 truncate text-sm font-bold text-[#111B35]">
                      {column.label}
                    </h2>
                    <span className="shrink-0 rounded-lg bg-slate-200 px-2 py-0.5 text-sm font-bold tabular-nums text-slate-800">
                      {column.items.length}
                    </span>
                  </div>

                  <p className="mt-1.5 truncate text-xs text-slate-500">
                    {column.presentation.nextAction}
                  </p>

                  {column.lateCount > 0 && (
                    <p className="mt-1.5 inline-block rounded-md bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-800">
                      {column.lateCount} en retard
                    </p>
                  )}
                </div>

                {/* Cards — each column scrolls on its own */}
                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
                  {column.items.length === 0 ? (
                    <p className="py-10 text-center text-sm text-slate-400">
                      Rien ici
                    </p>
                  ) : (
                    column.items.map((repair) => (
                      <BoardCard
                        key={repair.id}
                        repair={repair}
                        today={today}
                        onChangeStatus={setStatusDialogRepair}
                        onDeliver={setDeliverDialogRepair}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <ChangeStatusDialog
        repair={statusDialogRepair}
        open={statusDialogRepair !== null}
        onOpenChange={(open) => {
          if (!open) setStatusDialogRepair(null);
        }}
        onDeliveredRequested={(repair) => {
          setStatusDialogRepair(null);
          setDeliverDialogRepair(repair);
        }}
      />
      <DeliverRepairDialog
        repair={deliverDialogRepair}
        open={deliverDialogRepair !== null}
        onOpenChange={(open) => {
          if (!open) setDeliverDialogRepair(null);
        }}
      />
    </PageContainer>
  );
}
