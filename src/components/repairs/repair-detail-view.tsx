"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRepairsStore } from "@/stores/repairs-store";
import { todayISO } from "@/lib/repair-display";
import { useLocale } from "@/lib/i18n";
import { toast } from "sonner";
import { ChangeStatusDialog } from "./change-status-dialog";
import { DeliverRepairDialog } from "./deliver-repair-dialog";
import { NotifyCustomerDialog } from "./notify-customer-dialog";
import { AddPartDialog } from "./add-part-dialog";
import { RecordPaymentDialog } from "./record-payment-dialog";
import { QuoteRevisionDialog } from "./quote-revision-dialog";
import { RepairDetailHeader } from "./repair-detail-header";
import { RepairOverviewTab } from "./repair-detail-overview-tab";
import { RepairDiagnosticTab } from "./repair-detail-diagnostic-tab";
import { RepairPartsTab } from "./repair-detail-parts-tab";
import { RepairQuoteTab } from "./repair-detail-quote-tab";
import { RepairPhotosTab, RepairTimelineTab } from "./repair-detail-extra-tabs";

interface RepairDetailViewProps {
  repairId: string;
}

export function RepairDetailView({ repairId }: RepairDetailViewProps) {
  const { t } = useLocale();
  const repair = useRepairsStore((state) =>
    state.repairs.find((r) => r.id === repairId || r.repairNumber === repairId)
  );
  const consumePart = useRepairsStore((state) => state.consumePart);
  const removePart = useRepairsStore((state) => state.removePart);
  const updateChecklistItem = useRepairsStore((state) => state.updateChecklistItem);
  const updateQuoteStatus = useRepairsStore((state) => state.updateQuoteStatus);
  const addTimelineNote = useRepairsStore((state) => state.addTimelineNote);

  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [deliverDialogOpen, setDeliverDialogOpen] = useState(false);
  const [notifyDialogOpen, setNotifyDialogOpen] = useState(false);
  const [addPartDialogOpen, setAddPartDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [quoteRevisionDialogOpen, setQuoteRevisionDialogOpen] = useState(false);

  const [today] = useState(todayISO);

  if (!repair) {
    return (
      <div className="py-16 text-center space-y-4">
        <Wrench className="h-12 w-12 mx-auto text-slate-300" />
        <h2 className="text-xl font-bold text-slate-800">
          {t("Dossier introuvable", "ما لقيناش هاد الدوسي")}
        </h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          {t(
            <>
              La réparation <span className="font-mono font-bold">{repairId}</span> n&apos;a pas été trouvée.
            </>,
            <>
              الدوسي <span className="font-mono font-bold">{repairId}</span> ما كايناش ف التطبيق.
            </>
          )}
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/repairs">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t("Retour à la liste des réparations", "رجع لليستة ديال الريباراسيون")}
          </Link>
        </Button>
      </div>
    );
  }

  const totalChecklist = repair.checklist.length;
  const completedChecklist = repair.checklist.filter((c) => c.checked).length;
  const checklistPercent =
    totalChecklist > 0 ? Math.round((completedChecklist / totalChecklist) * 100) : 0;

  const handleConsumePart = (partId: string) => {
    const result = consumePart(repair.id, partId, repair.technician);
    if (result.success) {
      toast.success(
        t(
          "Pièce consommée : déduite automatiquement du stock.",
          "القطعة تسجلات مستعملة — وتحيدات دغيا من الستوك."
        )
      );
    } else {
      toast.error(
        result.error ||
          t(
            "Impossible de consommer cette pièce.",
            "ما قدرناش نحيدو القطعة من الستوك."
          )
      );
    }
  };

  const handleRemovePart = (partId: string) => {
    const result = removePart(repair.id, partId);
    if (result.success) {
      toast.info(t("Pièce retirée du dossier.", "القطعة تحيدات من الدوسي."));
    } else {
      toast.error(
        result.error ||
          t("Impossible de retirer la pièce.", "ما قدرناش نحيدو هاد القطعة.")
      );
    }
  };

  const handleAddNote = (note: string) => {
    addTimelineNote(repair.id, note, "Yassine B.");
    toast.success(t("Note ajoutée au journal.", "الملاحظة تزادت ف الجورنال."));
  };

  return (
    <div className="space-y-6">
      <RepairDetailHeader
        repair={repair}
        today={today}
        onOpenStatus={() => setStatusDialogOpen(true)}
        onOpenNotify={() => setNotifyDialogOpen(true)}
        onOpenPayment={() => setPaymentDialogOpen(true)}
        onOpenDeliver={() => setDeliverDialogOpen(true)}
      />

      <Tabs defaultValue="overview" className="space-y-4">
        <div className="overflow-x-auto pb-1 max-w-full">
          <TabsList className="inline-flex h-12 w-max min-w-full justify-start rounded-xl bg-slate-100 p-1 sm:min-w-0">
            <TabsTrigger value="overview" className="whitespace-nowrap px-4 text-sm font-semibold">
              {t("Vue d'ensemble", "نظرة عامة")}
            </TabsTrigger>
            <TabsTrigger value="diagnostic" className="gap-1.5 whitespace-nowrap px-4 text-sm font-semibold">
              {t("Diagnostic", "شنو لقينا")}
              <Badge variant="outline" className="text-[10px] py-0 px-1 bg-white">
                {checklistPercent}%
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="parts" className="gap-1.5 whitespace-nowrap px-4 text-sm font-semibold">
              {t("Pièces", "القطع")} ({repair.parts.length})
            </TabsTrigger>
            <TabsTrigger value="quote" className="gap-1.5 whitespace-nowrap px-4 text-sm font-semibold">
              {t("Devis & Paiements", "الثمن والخلاص")} ({repair.payments.length})
            </TabsTrigger>
            <TabsTrigger value="photos" className="whitespace-nowrap px-4 text-sm font-semibold">
              {t("Photos & Docs", "تصاور وأوراق")}
            </TabsTrigger>
            <TabsTrigger value="timeline" className="whitespace-nowrap px-4 text-sm font-semibold">
              {t("Historique", "كلشي اللي وقع")} ({repair.timeline.length})
            </TabsTrigger>
          </TabsList>
        </div>

        <RepairOverviewTab repair={repair} />
        <RepairDiagnosticTab
          repair={repair}
          completedChecklist={completedChecklist}
          totalChecklist={totalChecklist}
          checklistPercent={checklistPercent}
          onToggleChecklist={updateChecklistItem}
        />
        <RepairPartsTab
          repair={repair}
          onOpenAddPart={() => setAddPartDialogOpen(true)}
          onOpenQuoteRevision={() => setQuoteRevisionDialogOpen(true)}
          onConsumePart={handleConsumePart}
          onRemovePart={handleRemovePart}
        />
        <RepairQuoteTab
          repair={repair}
          onOpenQuoteRevision={() => setQuoteRevisionDialogOpen(true)}
          onOpenPayment={() => setPaymentDialogOpen(true)}
          onUpdateQuoteStatus={updateQuoteStatus}
        />
        <RepairPhotosTab repair={repair} />
        <RepairTimelineTab repair={repair} onAddNote={handleAddNote} />
      </Tabs>

      <ChangeStatusDialog
        repair={repair}
        open={statusDialogOpen}
        onOpenChange={setStatusDialogOpen}
        onDeliveredRequested={() => setDeliverDialogOpen(true)}
      />
      <DeliverRepairDialog
        repair={repair}
        open={deliverDialogOpen}
        onOpenChange={setDeliverDialogOpen}
      />
      <NotifyCustomerDialog
        repair={repair}
        open={notifyDialogOpen}
        onOpenChange={setNotifyDialogOpen}
      />
      <AddPartDialog
        repair={repair}
        open={addPartDialogOpen}
        onOpenChange={setAddPartDialogOpen}
      />
      <RecordPaymentDialog
        repair={repair}
        open={paymentDialogOpen}
        onOpenChange={setPaymentDialogOpen}
      />
      <QuoteRevisionDialog
        repair={repair}
        open={quoteRevisionDialogOpen}
        onOpenChange={setQuoteRevisionDialogOpen}
      />
    </div>
  );
}
