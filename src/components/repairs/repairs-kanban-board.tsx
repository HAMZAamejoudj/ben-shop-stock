"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Kanban,
  Table as TableIcon,
  Plus,
  Search,
  SlidersHorizontal,
  Eye,
  User,
  Laptop,
  Smartphone,
  Gamepad2,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRepairsStore } from "@/stores/repairs-store";
import { formatCurrency, formatDate } from "@/lib/formatters";
import {
  REPAIR_STATUS_CONFIG,
  type RepairRecord,
  type RepairStatus,
} from "@/types/repairs";
import { ChangeStatusDialog } from "./change-status-dialog";
import { DeliverRepairDialog } from "./deliver-repair-dialog";

const KANBAN_COLUMNS: RepairStatus[] = [
  "received",
  "diagnosis",
  "pending_quote",
  "waiting_parts",
  "in_progress",
  "ready",
  "delivered",
];

export function RepairsKanbanBoard() {
  const repairs = useRepairsStore((state) => state.repairs);
  const technicians = useRepairsStore((state) => state.technicians);

  // Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [techFilter, setTechFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [showCancelled, setShowCancelled] = useState(false);

  // Dialogs
  const [selectedRepairForStatus, setSelectedRepairForStatus] = useState<RepairRecord | null>(null);
  const [selectedRepairForDeliver, setSelectedRepairForDeliver] = useState<RepairRecord | null>(null);

  const todayISO = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const filteredRepairs = useMemo(() => {
    return repairs.filter((r) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matches =
          r.repairNumber.toLowerCase().includes(q) ||
          r.customer.name.toLowerCase().includes(q) ||
          r.device.brand.toLowerCase().includes(q) ||
          r.device.model.toLowerCase().includes(q) ||
          r.issue.reportedIssue.toLowerCase().includes(q);
        if (!matches) return false;
      }

      if (techFilter !== "all" && r.technician !== techFilter) return false;
      if (priorityFilter !== "all" && r.priority !== priorityFilter) return false;

      return true;
    });
  }, [repairs, searchQuery, techFilter, priorityFilter]);

  const cancelledRepairs = useMemo(
    () => filteredRepairs.filter((r) => r.status === "cancelled"),
    [filteredRepairs]
  );

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case "smartphone":
      case "tablet":
        return <Smartphone className="h-3.5 w-3.5" />;
      case "console":
        return <Gamepad2 className="h-3.5 w-3.5" />;
      default:
        return <Laptop className="h-3.5 w-3.5" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Header with View Toggle & New Repair */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Kanban className="h-5 w-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Suivi des réparations (Kanban)
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Visualisez le flux de travail de l&apos;atelier par étapes de cycle de vie.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            asChild
            variant="outline"
            className="border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-medium h-9 gap-1.5 shadow-2xs"
          >
            <Link href="/repairs">
              <TableIcon className="h-3.5 w-3.5" />
              Vue Tableau
            </Link>
          </Button>

          <Button
            asChild
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold h-9 gap-1.5 shadow-sm"
          >
            <Link href="/repairs/new">
              <Plus className="h-4 w-4" />
              Nouvelle réparation
            </Link>
          </Button>
        </div>
      </div>

      {/* 2. Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
        <div className="relative flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Filtrer les cartes (OR, client, modèle)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9 text-xs bg-slate-50/50 border-slate-200"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Priority */}
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-[130px] h-9 text-xs border-slate-200">
              <SelectValue placeholder="Priorité" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">Toutes priorités</SelectItem>
              <SelectItem value="urgent" className="text-xs">Urgente</SelectItem>
              <SelectItem value="normal" className="text-xs">Normale</SelectItem>
              <SelectItem value="low" className="text-xs">Faible</SelectItem>
            </SelectContent>
          </Select>

          {/* Technician */}
          <Select value={techFilter} onValueChange={setTechFilter}>
            <SelectTrigger className="w-[145px] h-9 text-xs border-slate-200">
              <SelectValue placeholder="Technicien" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">Tous techniciens</SelectItem>
              {technicians.map((t) => (
                <SelectItem key={t} value={t} className="text-xs">
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant={showCancelled ? "secondary" : "outline"}
            size="sm"
            onClick={() => setShowCancelled(!showCancelled)}
            className="h-9 text-xs border-slate-200"
          >
            {showCancelled ? "Masquer annulés" : `Annulés (${cancelledRepairs.length})`}
          </Button>
        </div>
      </div>

      {/* 3. Horizontal Scrollable Kanban Columns */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-4 min-w-[1400px] items-start">
          {KANBAN_COLUMNS.map((colStatus) => {
            const conf = REPAIR_STATUS_CONFIG[colStatus];
            const columnRepairs = filteredRepairs.filter((r) => r.status === colStatus);

            return (
              <div
                key={colStatus}
                className="w-[280px] shrink-0 bg-slate-100/70 rounded-2xl p-3 border border-slate-200/80 flex flex-col max-h-[calc(100vh-250px)]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 px-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-xs text-slate-800">
                      {conf.label}
                    </span>
                    <Badge
                      variant="outline"
                      className="bg-white text-slate-700 text-[10px] px-1.5 py-0 h-4 font-bold border-slate-200"
                    >
                      {columnRepairs.length}
                    </Badge>
                  </div>
                </div>

                {/* Cards Container */}
                <div className="space-y-3 pt-3 overflow-y-auto flex-1 pr-0.5">
                  {columnRepairs.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 text-xs italic">
                      Aucun dossier
                    </div>
                  ) : (
                    columnRepairs.map((repair) => {
                      const isOverdue =
                        repair.estimatedDeliveryDate &&
                        repair.estimatedDeliveryDate < todayISO &&
                        repair.status !== "delivered" &&
                        repair.status !== "cancelled";

                      return (
                        <div
                          key={repair.id}
                          className="bg-white rounded-xl border border-slate-200 p-3 shadow-2xs hover:shadow-xs transition-all space-y-2.5 text-xs"
                        >
                          {/* Card Top: Number & Priority */}
                          <div className="flex items-center justify-between">
                            <Link
                              href={`/repairs/${repair.id}`}
                              className="font-mono font-bold text-blue-600 hover:text-blue-800"
                            >
                              {repair.repairNumber}
                            </Link>
                            <Badge
                              variant="outline"
                              className={`text-[9px] py-0 px-1.5 font-semibold ${
                                repair.priority === "urgent"
                                  ? "bg-rose-50 text-rose-700 border-rose-200"
                                  : "bg-slate-100 text-slate-700 border-slate-200"
                              }`}
                            >
                              {repair.priority === "urgent" ? "Urgent" : "Normal"}
                            </Badge>
                          </div>

                          {/* Customer */}
                          <div className="flex items-center gap-1.5 text-slate-700 font-semibold truncate">
                            <User className="h-3 w-3 text-slate-400 shrink-0" />
                            <span className="truncate">{repair.customer.name}</span>
                          </div>

                          {/* Device */}
                          <div className="flex items-center gap-1.5 text-slate-800 font-medium">
                            <span className="text-slate-400 shrink-0">
                              {getDeviceIcon(repair.device.type)}
                            </span>
                            <span className="truncate">
                              {repair.device.brand} {repair.device.model}
                            </span>
                          </div>

                          {/* Issue description */}
                          <p className="text-[11px] text-slate-500 line-clamp-2 leading-tight bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                            {repair.issue.reportedIssue}
                          </p>

                          {/* Due Date & Financial */}
                          <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px]">
                            <div className="flex items-center gap-1 text-slate-500">
                              <Calendar className="h-3 w-3" />
                              <span className={isOverdue ? "text-rose-600 font-bold" : ""}>
                                {repair.estimatedDeliveryDate
                                  ? formatDate(repair.estimatedDeliveryDate, "short")
                                  : "-"}
                              </span>
                            </div>

                            <span className="font-mono font-bold text-slate-900">
                              {formatCurrency(repair.currentQuote.totalTTC)}
                            </span>
                          </div>

                          {/* Card Footer: Quick Actions */}
                          <div className="flex items-center justify-between pt-1.5 border-t border-slate-100">
                            <Button
                              variant="ghost"
                              size="sm"
                              asChild
                              className="h-6 px-1.5 text-[11px] text-slate-500 hover:text-blue-600"
                            >
                              <Link href={`/repairs/${repair.id}`}>
                                <Eye className="h-3 w-3 mr-1" />
                                Dossier
                              </Link>
                            </Button>

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedRepairForStatus(repair)}
                              className="h-6 px-1.5 text-[11px] text-indigo-600 hover:bg-indigo-50"
                            >
                              <SlidersHorizontal className="h-3 w-3 mr-1" />
                              Changer statut
                            </Button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cancelled drawer if toggled */}
      {showCancelled && (
        <Card className="border-rose-200 bg-rose-50/20 shadow-2xs">
          <CardHeader className="py-3 px-4 border-b border-rose-100">
            <CardTitle className="text-xs font-bold text-rose-800 uppercase tracking-wider">
              Dossiers Annulés ({cancelledRepairs.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {cancelledRepairs.length === 0 ? (
              <p className="text-xs text-slate-400">Aucun dossier annulé.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {cancelledRepairs.map((r) => (
                  <div key={r.id} className="p-3 bg-white rounded-xl border border-rose-200 text-xs space-y-1">
                    <div className="flex justify-between font-bold">
                      <Link href={`/repairs/${r.id}`} className="font-mono text-rose-700">
                        {r.repairNumber}
                      </Link>
                      <span>{r.customer.name}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 truncate">{r.device.brand} {r.device.model}</p>
                    <p className="text-[10px] text-rose-600 italic">Motif : {r.statusReason || "Non précisé"}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Dialogs */}
      <ChangeStatusDialog
        repair={selectedRepairForStatus}
        open={Boolean(selectedRepairForStatus)}
        onOpenChange={(open) => !open && setSelectedRepairForStatus(null)}
        onDeliveredRequested={(rep) => setSelectedRepairForDeliver(rep)}
      />

      <DeliverRepairDialog
        repair={selectedRepairForDeliver}
        open={Boolean(selectedRepairForDeliver)}
        onOpenChange={(open) => !open && setSelectedRepairForDeliver(null)}
      />
    </div>
  );
}
