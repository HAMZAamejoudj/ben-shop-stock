"use client";

import Link from "next/link";
import { Wrench, Plus, Kanban, Download, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useRepairsStore } from "@/stores/repairs-store";
import { toast } from "sonner";
import { getStatusLabel, getDeviceTypeLabel } from "@/lib/repair-display";
import { useLocale } from "@/lib/i18n";

export function RepairsHeader() {
  const { t, locale } = useLocale();
  const repairs = useRepairsStore((state) => state.repairs);

  const handleExportCSV = () => {
    if (repairs.length === 0) {
      toast.error(t("Aucune réparation à exporter.", "ما كاين حتى ريباراسيون باش تحمّل."));
      return;
    }

    const headers = [
      t("N° Réparation", "رقم الريباراسيون"),
      t("Client", "الكليان"),
      t("Téléphone", "التيليفون"),
      t("Appareil", "الجهاز"),
      t("Marque", "الماركة"),
      t("Modèle", "الموديل"),
      t("N° Série / IMEI", "رقم السيري / IMEI"),
      t("Panne déclarée", "شنو المشكل"),
      t("Date de dépôt", "إمتا وصل"),
      t("Date livraison prévue", "إمتا وعدتيه"),
      t("Technicien", "الريباراتور"),
      t("Statut", "فين واصل"),
      t("Priorité", "مستعجل ولا لا"),
      t("Total Devis TTC (DH)", "الثمن كامل (DH)"),
      t("Acompte payé (DH)", "خلّص (DH)"),
      t("Reste dû (DH)", "باقي عليه (DH)"),
    ];

    const rows = repairs.map((r) => [
      r.repairNumber,
      `"${r.customer.name.replace(/"/g, '""')}"`,
      r.customer.phone,
      getDeviceTypeLabel(r.device.type, locale),
      r.device.brand,
      `"${r.device.model.replace(/"/g, '""')}"`,
      r.device.serialNumber || r.device.imei || "-",
      `"${r.issue.reportedIssue.replace(/"/g, '""')}"`,
      r.receptionDate,
      r.estimatedDeliveryDate || "-",
      `"${r.technician}"`,
      `"${getStatusLabel(r.status, locale)}"`,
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

    toast.success(
      t(
        `${repairs.length} dossier(s) de réparation exporté(s) en CSV.`,
        `${repairs.length} ديال الدوسيات تحمّلو ف فايل Excel.`
      )
    );
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
      <div>
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Wrench className="h-5 w-5" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            {t("Gestion des réparations", "الريباراسيون")}
          </h1>
          <Badge
            variant="outline"
            className="border-blue-200 bg-blue-50/50 text-blue-700 text-xs py-0.5 gap-1 font-semibold"
          >
            <ShieldAlert className="h-3 w-3 text-blue-500" />
            {t("Mode démo", "نسخة تجريبية")}
          </Badge>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          {t(
            "Gérez les appareils déposés, les diagnostics, les interventions et les livraisons.",
            "كل جهاز خلّاه عندك شي كليان: شوف فين واصل، شحال غادي يكلّف، وإمتا غادي يهزّو."
          )}
        </p>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <Button
          variant="outline"
          onClick={handleExportCSV}
          className="border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-medium h-9 gap-1.5 shadow-2xs"
        >
          <Download className="h-3.5 w-3.5 text-slate-500" />
          {t("Exporter CSV", "حمّل الليستة")}
        </Button>

        <Button
          asChild
          variant="outline"
          className="border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-medium h-9 gap-1.5 shadow-2xs"
        >
          <Link href="/repairs">
            <Kanban className="h-3.5 w-3.5 text-indigo-600" />
            {t("Vue Kanban", "وريهم ف لوحة")}
          </Link>
        </Button>

        <Button
          asChild
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold h-9 gap-1.5 shadow-sm"
        >
          <Link href="/repairs/new">
            <Plus className="h-4 w-4" />
            {t("Nouvelle réparation", "دوسي جديد")}
          </Link>
        </Button>
      </div>
    </div>
  );
}
