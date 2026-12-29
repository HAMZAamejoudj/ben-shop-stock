"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Eye,
  Printer,
  RotateCcw,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Wrench,
  AlertTriangle,
  MessageSquare,
  Truck,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRepairsStore } from "@/stores/repairs-store";
import { formatCurrency, formatDate } from "@/lib/formatters";
import {
  REPAIR_STATUS_CONFIG,
  type RepairRecord,
} from "@/types/repairs";
import { ChangeStatusDialog } from "./change-status-dialog";
import { DeliverRepairDialog } from "./deliver-repair-dialog";
import { NotifyCustomerDialog } from "./notify-customer-dialog";

const ITEMS_PER_PAGE = 8;

export function RepairsTable() {
  const repairs = useRepairsStore((state) => state.repairs);
  const technicians = useRepairsStore((state) => state.technicians);

  // Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [techFilter, setTechFilter] = useState<string>("all");
  const [deviceFilter, setDeviceFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);

  // Dialogs State
  const [statusDialogRepair, setStatusDialogRepair] = useState<RepairRecord | null>(null);
  const [deliverDialogRepair, setDeliverDialogRepair] = useState<RepairRecord | null>(null);
  const [notifyDialogRepair, setNotifyDialogRepair] = useState<RepairRecord | null>(null);

  const todayISO = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const filteredRepairs = useMemo(() => {
    return repairs.filter((r) => {
      // 1. Text Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchNumber = r.repairNumber.toLowerCase().includes(q);
        const matchCustomer =
          r.customer.name.toLowerCase().includes(q) ||
          r.customer.phone.toLowerCase().includes(q);
        const matchDevice =
          r.device.brand.toLowerCase().includes(q) ||
          r.device.model.toLowerCase().includes(q) ||
          (r.device.serialNumber && r.device.serialNumber.toLowerCase().includes(q)) ||
          (r.device.imei && r.device.imei.toLowerCase().includes(q));
        const matchIssue = r.issue.reportedIssue.toLowerCase().includes(q);

        if (!matchNumber && !matchCustomer && !matchDevice && !matchIssue) {
          return false;
        }
      }

      // 2. Status Filter
      if (statusFilter !== "all" && r.status !== statusFilter) {
        return false;
      }

      // 3. Technician Filter
      if (techFilter !== "all" && r.technician !== techFilter) {
        return false;
      }

      // 4. Device Filter
      if (deviceFilter !== "all" && r.device.type !== deviceFilter) {
        return false;
      }

      // 5. Priority Filter
      if (priorityFilter !== "all" && r.priority !== priorityFilter) {
        return false;
      }

      return true;
    });
  }, [repairs, searchQuery, statusFilter, techFilter, deviceFilter, priorityFilter]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredRepairs.length / ITEMS_PER_PAGE));
  const paginatedRepairs = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredRepairs.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredRepairs, currentPage]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setTechFilter("all");
    setDeviceFilter("all");
    setPriorityFilter("all");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    statusFilter !== "all" ||
    techFilter !== "all" ||
    deviceFilter !== "all" ||
    priorityFilter !== "all";

  return (
    <div className="space-y-4">
      {/* 1. Filters Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Rechercher par N° OR, client, modèle, IMEI..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-9 h-9 text-xs sm:text-sm bg-slate-50/50 border-slate-200"
            />
          </div>

          {/* Selectors */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Status */}
            <Select
              value={statusFilter}
              onValueChange={(val) => {
                setStatusFilter(val);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-[145px] h-9 text-xs bg-slate-50/50 border-slate-200">
                <SelectValue placeholder="Tous statuts" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs">Tous les statuts</SelectItem>
                <SelectItem value="received" className="text-xs">Reçu</SelectItem>
                <SelectItem value="diagnosis" className="text-xs">Diagnostic</SelectItem>
                <SelectItem value="pending_quote" className="text-xs">En attente devis</SelectItem>
                <SelectItem value="waiting_parts" className="text-xs">En attente pièce</SelectItem>
                <SelectItem value="in_progress" className="text-xs">En cours</SelectItem>
                <SelectItem value="ready" className="text-xs">Prêt</SelectItem>
                <SelectItem value="delivered" className="text-xs">Livré</SelectItem>
                <SelectItem value="cancelled" className="text-xs">Annulé</SelectItem>
              </SelectContent>
            </Select>

            {/* Priority */}
            <Select
              value={priorityFilter}
              onValueChange={(val) => {
                setPriorityFilter(val);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-[125px] h-9 text-xs bg-slate-50/50 border-slate-200">
                <SelectValue placeholder="Priorité" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs">Toutes priorités</SelectItem>
                <SelectItem value="urgent" className="text-xs">Urgente</SelectItem>
                <SelectItem value="normal" className="text-xs">Normale</SelectItem>
                <SelectItem value="low" className="text-xs">Faible</SelectItem>
              </SelectContent>
            </Select>

            {/* Device Type */}
            <Select
              value={deviceFilter}
              onValueChange={(val) => {
                setDeviceFilter(val);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-[140px] h-9 text-xs bg-slate-50/50 border-slate-200">
                <SelectValue placeholder="Type appareil" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs">Tous les appareils</SelectItem>
                <SelectItem value="smartphone" className="text-xs">Smartphone</SelectItem>
                <SelectItem value="laptop" className="text-xs">PC Portable</SelectItem>
                <SelectItem value="desktop" className="text-xs">PC Bureau</SelectItem>
                <SelectItem value="gaming_pc" className="text-xs">PC Gamer</SelectItem>
                <SelectItem value="console" className="text-xs">Console</SelectItem>
                <SelectItem value="tablet" className="text-xs">Tablette</SelectItem>
                <SelectItem value="scooter" className="text-xs">Trottinette</SelectItem>
              </SelectContent>
            </Select>

            {/* Technician */}
            <Select
              value={techFilter}
              onValueChange={(val) => {
                setTechFilter(val);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-[145px] h-9 text-xs bg-slate-50/50 border-slate-200">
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

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                className="h-9 text-xs text-slate-500 hover:text-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1" />
                Réinitialiser
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Interactive Repairs Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold text-xs uppercase tracking-wider">
                <th className="py-2.5 px-3">N° Dossier</th>
                <th className="py-2.5 px-3">Client</th>
                <th className="py-2.5 px-3">Appareil</th>
                <th className="py-2.5 px-3">Panne déclarée</th>
                <th className="py-2.5 px-3">Dépôt / Prévu</th>
                <th className="py-2.5 px-3">Technicien</th>
                <th className="py-2.5 px-3 text-right">Montant (DH)</th>
                <th className="py-2.5 px-3 text-center">Statut</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedRepairs.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <Wrench className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                    <p className="font-semibold text-slate-600 text-sm">
                      Aucune réparation trouvée
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Modifiez vos critères de recherche ou enregistrez un nouvel ordre de réparation.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedRepairs.map((repair: RepairRecord) => {
                  const statusConf = REPAIR_STATUS_CONFIG[repair.status];
                  const isOverdue =
                    repair.estimatedDeliveryDate &&
                    repair.estimatedDeliveryDate < todayISO &&
                    repair.status !== "delivered" &&
                    repair.status !== "cancelled";

                  return (
                    <tr
                      key={repair.id}
                      className="hover:bg-slate-50/60 transition-colors group"
                    >
                      {/* 1. Repair Number & Priority */}
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/repairs/${repair.id}`}
                            className="font-mono font-bold text-blue-600 hover:text-blue-800 transition-colors"
                          >
                            {repair.repairNumber}
                          </Link>
                          {repair.priority === "urgent" && (
                            <Badge
                              variant="outline"
                              className="text-[10px] py-0 px-1 bg-rose-50 text-rose-700 border-rose-200"
                            >
                              Urgent
                            </Badge>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {repair.id}
                        </div>
                      </td>

                      {/* 2. Customer */}
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-slate-900 leading-tight">
                          {repair.customer.name}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {repair.customer.phone}
                        </div>
                      </td>

                      {/* 3. Device */}
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-slate-900 truncate max-w-[170px]" title={`${repair.device.brand} ${repair.device.model}`}>
                          {repair.device.brand} {repair.device.model}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {repair.device.typeLabel}
                        </div>
                      </td>

                      {/* 4. Issue */}
                      <td className="py-2.5 px-3">
                        <div
                          className="text-xs text-slate-700 font-medium truncate max-w-[190px]"
                          title={repair.issue.reportedIssue}
                        >
                          {repair.issue.reportedIssue}
                        </div>
                      </td>

                      {/* 5. Dates */}
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="text-xs text-slate-600">
                          {formatDate(repair.receptionDate, "short")}
                        </div>
                        {repair.estimatedDeliveryDate && (
                          <div
                            className={`text-[11px] font-medium flex items-center gap-1 ${
                              isOverdue ? "text-rose-600 font-bold" : "text-slate-400"
                            }`}
                          >
                            {isOverdue && <AlertTriangle className="h-3 w-3" />}
                            <span>Prévu : {formatDate(repair.estimatedDeliveryDate, "short")}</span>
                          </div>
                        )}
                      </td>

                      {/* 6. Technician */}
                      <td className="py-2.5 px-3 text-xs text-slate-600 whitespace-nowrap">
                        {repair.technician}
                      </td>

                      {/* 7. Amount */}
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="font-mono font-bold text-slate-900 text-xs">
                          {formatCurrency(repair.currentQuote.totalTTC)}
                        </div>
                        {repair.remainingBalance > 0 ? (
                          <div className="text-[10px] font-mono text-rose-600 font-semibold">
                            Reste : {formatCurrency(repair.remainingBalance)}
                          </div>
                        ) : (
                          <div className="text-[10px] font-mono text-emerald-600 font-semibold">
                            Réglé
                          </div>
                        )}
                      </td>

                      {/* 8. Status */}
                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => setStatusDialogRepair(repair)}
                          className="cursor-pointer group-hover:opacity-90 transition-opacity"
                          title="Cliquer pour changer le statut"
                        >
                          <Badge
                            variant="outline"
                            className={`${statusConf.bgClass} ${statusConf.textClass} ${statusConf.borderClass} text-[11px] font-bold`}
                          >
                            {statusConf.label}
                          </Badge>
                        </button>
                      </td>

                      {/* 9. Actions */}
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            asChild
                            className="h-8 w-8 p-0 text-slate-600 hover:text-blue-600 hover:bg-blue-50"
                            title="Voir le dossier"
                          >
                            <Link href={`/repairs/${repair.id}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            asChild
                            className="h-8 w-8 p-0 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50"
                            title="Imprimer le bon"
                          >
                            <Link href={`/repairs/${repair.id}/receipt`}>
                              <Printer className="h-4 w-4" />
                            </Link>
                          </Button>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-slate-400 hover:text-slate-700"
                              >
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="text-xs">
                              <DropdownMenuItem asChild>
                                <Link href={`/repairs/${repair.id}`} className="gap-2">
                                  <Eye className="h-3.5 w-3.5 text-blue-600" />
                                  <span>Ouvrir la fiche complète</span>
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => setStatusDialogRepair(repair)}
                                className="gap-2"
                              >
                                <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-600" />
                                <span>Changer le statut</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => setNotifyDialogRepair(repair)}
                                className="gap-2"
                              >
                                <MessageSquare className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Notifier le client (WhatsApp / SMS)</span>
                              </DropdownMenuItem>
                              {repair.status !== "delivered" && (
                                <DropdownMenuItem
                                  onClick={() => setDeliverDialogRepair(repair)}
                                  className="gap-2 text-teal-700"
                                >
                                  <Truck className="h-3.5 w-3.5" />
                                  <span>Remettre l&apos;appareil au client</span>
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem asChild>
                                <Link
                                  href={`/repairs/${repair.id}/receipt`}
                                  className="gap-2"
                                >
                                  <Printer className="h-3.5 w-3.5 text-slate-600" />
                                  <span>Imprimer bon de prise en charge</span>
                                </Link>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 3. Pagination Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-slate-200 bg-slate-50/50 text-xs text-slate-500">
          <div>
            Affichage de{" "}
            <span className="font-semibold text-slate-800">
              {filteredRepairs.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1}
            </span>{" "}
            à{" "}
            <span className="font-semibold text-slate-800">
              {Math.min(currentPage * ITEMS_PER_PAGE, filteredRepairs.length)}
            </span>{" "}
            sur{" "}
            <span className="font-semibold text-slate-800">
              {filteredRepairs.length}
            </span>{" "}
            réparation(s)
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="h-8 px-2.5 text-xs border-slate-200 bg-white"
            >
              <ChevronLeft className="h-3.5 w-3.5 mr-1" />
              Précédent
            </Button>
            <div className="px-2 font-medium text-slate-700">
              Page {currentPage} sur {totalPages}
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 px-2.5 text-xs border-slate-200 bg-white"
            >
              Suivant
              <ChevronRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </div>
        </div>
      </div>

      {/* Dialogs */}
      <ChangeStatusDialog
        repair={statusDialogRepair}
        open={Boolean(statusDialogRepair)}
        onOpenChange={(open) => !open && setStatusDialogRepair(null)}
        onDeliveredRequested={(rep) => setDeliverDialogRepair(rep)}
      />

      <DeliverRepairDialog
        repair={deliverDialogRepair}
        open={Boolean(deliverDialogRepair)}
        onOpenChange={(open) => !open && setDeliverDialogRepair(null)}
      />

      <NotifyCustomerDialog
        repair={notifyDialogRepair}
        open={Boolean(notifyDialogRepair)}
        onOpenChange={(open) => !open && setNotifyDialogRepair(null)}
      />
    </div>
  );
}
