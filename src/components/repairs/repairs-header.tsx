"use client";

import Link from "next/link";
import { Wrench, Plus, Kanban, Download, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRepairsStore } from "@/stores/repairs-store";
import { toast } from "sonner";
import { REPAIR_STATUS_CONFIG } from "@/types/repairs";

export function RepairsHeader() {
  const repairs = useRepairsStore((state) => state.repairs);

  const handleExportCSV = () => {
    if (repairs.length === 0) {
      toast.error("Aucune réparation à exporter.");
      return;
    }

    const headers = [
      "N° Réparation",
      "Client",
      "Téléphone",
      "Appareil",
      "Marque",
      "Modèle",
      "N° Série / IMEI",
      "Panne déclarée",
      "Date de dépôt",
      "Date livraison prévue",
      "Technicien",
      "Statut",
      "Priorité",
      "Total Devis TTC (DH)",
      "Acompte payé (DH)",
      "Reste dû (DH)",
    ];

    const rows = repairs.map((r) => [
      r.repairNumber,
      `"${r.customer.name.replace(/"/g, '""')}"`,
      r.customer.phone,
      r.device.typeLabel,
      r.device.brand,
      `"${r.device.model.replace(/"/g, '""')}"`,
      r.device.serialNumber || r.device.imei || "-",
      `"${r.issue.reportedIssue.replace(/"/g, '""')}"`,
      r.receptionDate,
      r.estimatedDeliveryDate || "-",
      `"${r.technician}"`,
      `"${REPAIR_STATUS_CONFIG[r.status].label}"`,
      r.priority,
      r.currentQuote.totalTTC.toFixed(2),
      r.totalPaid.toFixed(2),
      r.remainingBalance.toFixed(2),
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8,\uFEFF" +
      [headers.join(";"), ...rows.map((e) => e.join(";"))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `reparations-benalla-info-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success(`${repairs.length} dossier(s) de réparation exporté(s) en CSV.`);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
      <div>
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Wrench className="h-5 w-5" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Gestion des réparations
          </h1>
          <Badge
            variant="outline"
            className="border-blue-200 bg-blue-50/50 text-blue-700 text-xs py-0.5 gap-1 font-semibold"
          >
            <ShieldAlert className="h-3 w-3 text-blue-500" />
            Mode démo
          </Badge>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Gérez les appareils déposés, les diagnostics, les interventions et les livraisons.
        </p>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <Button
          variant="outline"
          onClick={handleExportCSV}
          className="border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-medium h-9 gap-1.5 shadow-2xs"
        >
          <Download className="h-3.5 w-3.5 text-slate-500" />
          Exporter CSV
        </Button>

        <Button
          asChild
          variant="outline"
          className="border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-medium h-9 gap-1.5 shadow-2xs"
        >
          <Link href="/repairs/board">
            <Kanban className="h-3.5 w-3.5 text-indigo-600" />
            Vue Kanban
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
  );
}
