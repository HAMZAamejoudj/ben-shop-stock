"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Table as TableIcon,
  Plus,
  Search,
  RotateCcw,
  Kanban,
} from "lucide-react";
import { toast } from "sonner";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useRepairsStore } from "@/stores/repairs-store";
import { type RepairRecord, type RepairStatus } from "@/types/repairs";
import {
  STATUS_PRESENTATION,
  BOARD_STATUSES,
  getDeadlineInfo,
  getStatusLabel,
  getStatusNextAction,
  getPriorityLabel,
  todayISO,
} from "@/lib/repair-display";
import { useLocale } from "@/lib/i18n";
import { ChangeStatusDialog } from "./change-status-dialog";
import { DeliverRepairDialog } from "./deliver-repair-dialog";
import { KanbanBoardColumns } from "./kanban-board-columns";

export function RepairsKanbanBoard() {
  const { t, locale } = useLocale();
  const repairs = useRepairsStore((state) => state.repairs);
  const technicians = useRepairsStore((state) => state.technicians);
  const changeStatus = useRepairsStore((state) => state.changeStatus);
  const deleteRepair = useRepairsStore((state) => state.deleteRepair);

  const [searchQuery, setSearchQuery] = useState("");
  const [techFilter, setTechFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<RepairStatus | null>(null);

  const [statusDialogRepair, setStatusDialogRepair] = useState<RepairRecord | null>(null);
  const [deliverDialogRepair, setDeliverDialogRepair] = useState<RepairRecord | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<RepairRecord | null>(null);

  const [today] = useState(todayISO);

  const handleCardDragStart = (e: React.DragEvent<HTMLElement>, repairId: string) => {
    e.dataTransfer.setData("text/plain", repairId);
    e.dataTransfer.effectAllowed = "move";
    setDraggedId(repairId);
  };

  const handleCardDragEnd = () => {
    setDraggedId(null);
    setDragOverStatus(null);
  };

  const handleColumnDrop = (e: React.DragEvent<HTMLElement>, targetStatus: RepairStatus) => {
    e.preventDefault();
    const repairId = e.dataTransfer.getData("text/plain") || draggedId;
    setDragOverStatus(null);
    setDraggedId(null);
    if (!repairId) return;

    const repair = repairs.find((r) => r.id === repairId);
    if (!repair || repair.status === targetStatus) return;

    const result = changeStatus(repair.id, targetStatus, undefined, undefined, true);
    if (result.success) {
      const targetLabel = getStatusLabel(targetStatus, locale);
      toast.success(`${repair.repairNumber} → ${targetLabel}`);
    } else if (result.error) {
      toast.error(result.error);
    }
  };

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
          const aLate = getDeadlineInfo(a, today, locale).tone === "overdue" ? 1 : 0;
          const bLate = getDeadlineInfo(b, today, locale).tone === "overdue" ? 1 : 0;
          if (aLate !== bLate) return bLate - aLate;
          return a.receptionDate.localeCompare(b.receptionDate);
        });

      return {
        status,
        label: getStatusLabel(status, locale),
        nextAction: getStatusNextAction(status, locale),
        presentation: STATUS_PRESENTATION[status],
        items,
        lateCount: items.filter((r) => getDeadlineInfo(r, today, locale).tone === "overdue").length,
      };
    });
  }, [filteredRepairs, today, locale]);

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
            {t("Tableau de l'atelier", "لوحة لاتولي")}
          </h1>
          <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
            {t(
              "Où en est chaque appareil, de son dépôt jusqu'à sa remise au client.",
              "كل جهاز فين واصل، من اللي دخل للمحل حتى يهزّو الكليان. كل عمود هو مرحلة."
            )}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <Button
            asChild
            variant="outline"
            className="h-12 gap-2 rounded-xl text-sm font-semibold"
          >
            <Link href="/repairs/list">
              <TableIcon className="h-5 w-5" />
              {t("Vue liste", "وريهم ف ليستة")}
            </Link>
          </Button>
          <Button
            asChild
            className="h-12 gap-2 rounded-xl bg-[#155DFC] text-sm font-semibold hover:bg-blue-700"
          >
            <Link href="/repairs/new">
              <Plus className="h-5 w-5" />
              {t("Nouveau dossier", "دوسي جديد")}
            </Link>
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t(
                "Nom du client, N° de dossier, appareil…",
                "قلّب بسمية الكليان، رقم الدوسي ولا الجهاز…"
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
              onClick={() => {
                setSearchQuery("");
                setTechFilter("all");
                setPriorityFilter("all");
              }}
              className="h-12 shrink-0 gap-2 rounded-xl text-sm text-slate-600 hover:text-slate-900"
            >
              <RotateCcw className="h-4 w-4" />
              {t("Réinitialiser", "رجّع كلشي")}
            </Button>
          )}
        </div>

        <p className="mt-3 text-sm text-slate-500">
          <span className="font-semibold text-slate-700">{totalOnBoard}</span>{" "}
          {t(
            `appareil${totalOnBoard > 1 ? "s" : ""} dans l'atelier`,
            "ديال الأجهزة ف لاتولي"
          )}
        </p>
      </div>

      <KanbanBoardColumns
        columns={columns}
        today={today}
        draggedId={draggedId}
        dragOverStatus={dragOverStatus}
        totalOnBoard={totalOnBoard}
        onDragOverColumn={setDragOverStatus}
        onDragLeaveColumn={() => setDragOverStatus(null)}
        onDropColumn={handleColumnDrop}
        onCardDragStart={handleCardDragStart}
        onCardDragEnd={handleCardDragEnd}
        onChangeStatus={setStatusDialogRepair}
        onDeliver={setDeliverDialogRepair}
        onDelete={setDeleteCandidate}
      />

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

      <AlertDialog
        open={deleteCandidate !== null}
        onOpenChange={(open) => !open && setDeleteCandidate(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t(
                `Supprimer la réparation ${deleteCandidate?.repairNumber} ?`,
                `واش نمسحو الدوسي ${deleteCandidate?.repairNumber}؟`
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                "Ce dossier SAV sera retiré définitivement du tableau.",
                "هاد الدوسي ديال الريباراسيون غادي يتمسح نهائيا."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Annuler", "لغي")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!deleteCandidate) return;
                const res = deleteRepair(deleteCandidate.id);
                if (res.success) {
                  toast.success(
                    t(
                      `Dossier ${deleteCandidate.repairNumber} supprimé.`,
                      `الدوسي ${deleteCandidate.repairNumber} تمسح.`
                    )
                  );
                } else {
                  toast.error(res.error ?? t("Suppression impossible.", "ما قدرناش نمسحو الدوسي."));
                }
                setDeleteCandidate(null);
              }}
              className="bg-rose-600 hover:bg-rose-700"
            >
              {t("Supprimer", "مسح")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageContainer>
  );
}
