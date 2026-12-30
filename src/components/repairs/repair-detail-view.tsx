"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  AlertTriangle,
  Wrench,
  User,
  Laptop,
  CheckCircle2,
  Printer,
  SlidersHorizontal,
  Package,
  Plus,
  Coins,
  MessageSquare,
  Truck,
  History,
  FileText,
  Camera,
  CheckSquare,
  Trash2,
  Send,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useRepairsStore } from "@/stores/repairs-store";
import { formatCurrency, formatDateTime, formatDate } from "@/lib/formatters";
import {
  REPAIR_STATUS_CONFIG,
  PRIORITY_CONFIG,
} from "@/types/repairs";
import {
  STATUS_PRESENTATION,
  DEVICE_ICON,
  getDeadlineInfo,
  todayISO,
} from "@/lib/repair-display";
import { getPartsGap } from "@/lib/repair-billing";
import { RepairProgressSteps } from "./repair-progress-steps";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ChangeStatusDialog } from "./change-status-dialog";
import { DeliverRepairDialog } from "./deliver-repair-dialog";
import { NotifyCustomerDialog } from "./notify-customer-dialog";
import { AddPartDialog } from "./add-part-dialog";
import { RecordPaymentDialog } from "./record-payment-dialog";
import { QuoteRevisionDialog } from "./quote-revision-dialog";

interface RepairDetailViewProps {
  repairId: string;
}

export function RepairDetailView({ repairId }: RepairDetailViewProps) {
  const repair = useRepairsStore((state) =>
    state.repairs.find((r) => r.id === repairId || r.repairNumber === repairId)
  );
  const consumePart = useRepairsStore((state) => state.consumePart);
  const removePart = useRepairsStore((state) => state.removePart);
  const updateChecklistItem = useRepairsStore((state) => state.updateChecklistItem);
  const updateQuoteStatus = useRepairsStore((state) => state.updateQuoteStatus);
  const addTimelineNote = useRepairsStore((state) => state.addTimelineNote);

  // Modals state
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [deliverDialogOpen, setDeliverDialogOpen] = useState(false);
  const [notifyDialogOpen, setNotifyDialogOpen] = useState(false);
  const [addPartDialogOpen, setAddPartDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [quoteRevisionDialogOpen, setQuoteRevisionDialogOpen] = useState(false);

  // Manual timeline note input
  const [newNote, setNewNote] = useState("");

  // Captured once so render stays pure.
  const [today] = useState(todayISO);

  if (!repair) {
    return (
      <div className="py-16 text-center space-y-4">
        <Wrench className="h-12 w-12 mx-auto text-slate-300" />
        <h2 className="text-xl font-bold text-slate-800">Dossier introuvable</h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          L&apos;ordre de réparation <span className="font-mono font-bold">{repairId}</span> n&apos;a pas été trouvé.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/repairs">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour à la liste des réparations
          </Link>
        </Button>
      </div>
    );
  }

  const statusConf = REPAIR_STATUS_CONFIG[repair.status];
  const priorityConf = PRIORITY_CONFIG[repair.priority];
  const statusPresentation = STATUS_PRESENTATION[repair.status];
  const StatusIcon = statusPresentation.icon;
  const DeviceIcon = DEVICE_ICON[repair.device.type] ?? DEVICE_ICON.other;
  const deadline = getDeadlineInfo(repair, today);
  const partsGap = getPartsGap(repair);

  const totalChecklist = repair.checklist.length;
  const completedChecklist = repair.checklist.filter((c) => c.checked).length;
  const checklistPercent =
    totalChecklist > 0 ? Math.round((completedChecklist / totalChecklist) * 100) : 0;

  const handleConsumePart = (partId: string) => {
    const result = consumePart(repair.id, partId, repair.technician);
    if (result.success) {
      toast.success(
        "Pièce marquée comme utilisée : déduction immédiate effectuée dans le stock d'inventaire !"
      );
    } else {
      toast.error(result.error || "Échec de la sortie de pièce.");
    }
  };

  const handleRemovePart = (partId: string) => {
    const result = removePart(repair.id, partId);
    if (result.success) {
      toast.info("Pièce retirée du dossier de réparation.");
    } else {
      toast.error(result.error || "Impossible de retirer cette pièce.");
    }
  };

  const handleAddNote = () => {
    if (!newNote.trim()) return;
    addTimelineNote(repair.id, newNote.trim(), "Yassine B.");
    setNewNote("");
    toast.success("Note ajoutée au journal d'atelier.");
  };

  return (
    <div className="space-y-6">
      {/* 1. Identity, status and what to do next */}
      <div className="space-y-4">
        <Link
          href="/repairs"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-[#155DFC]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Retour aux réparations</span>
        </Link>

        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0 space-y-2.5">
            {/* The device is the subject; the ticket number is the reference. */}
            <div className="flex items-start gap-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <DeviceIcon className="h-6 w-6" />
              </span>
              <div className="min-w-0">
                <h1 className="text-2xl font-bold leading-tight tracking-tight text-[#111B35] sm:text-3xl">
                  {repair.device.brand} {repair.device.model}
                </h1>
                <p className="mt-1 text-base text-slate-600">
                  {repair.customer.name} ·{" "}
                  <a
                    href={`tel:${repair.customer.phone.replace(/\s/g, "")}`}
                    className="font-medium text-[#155DFC] hover:underline"
                  >
                    {repair.customer.phone}
                  </a>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-bold",
                  statusPresentation.chipClass
                )}
              >
                <StatusIcon className="h-4 w-4" />
                {statusConf.label}
              </span>

              <span className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-sm font-bold text-[#155DFC]">
                {repair.repairNumber}
              </span>

              {repair.priority === "urgent" && (
                <span className={cn("rounded-xl border px-3 py-1.5 text-sm", priorityConf.badgeClass)}>
                  Urgent
                </span>
              )}

              <span className="text-sm text-slate-500">
                Déposé le {formatDate(repair.receptionDate, "short")}
              </span>
            </div>
          </div>

          {/* Actions — same height, two per row on a phone */}
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap xl:justify-end">
            {repair.status !== "delivered" && repair.status !== "cancelled" && (
              <Button
                onClick={() => setStatusDialogOpen(true)}
                variant="outline"
                className="h-11 gap-2 rounded-xl text-sm font-semibold"
              >
                <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
                Changer l&apos;étape
              </Button>
            )}

            <Button asChild variant="outline" className="h-11 gap-2 rounded-xl text-sm font-semibold">
              <Link href={`/repairs/${repair.id}/receipt`}>
                <Printer className="h-4 w-4 text-slate-600" />
                Imprimer le bon
              </Link>
            </Button>

            <Button
              onClick={() => setNotifyDialogOpen(true)}
              variant="outline"
              className="h-11 gap-2 rounded-xl text-sm font-semibold"
            >
              <MessageSquare className="h-4 w-4 text-emerald-600" />
              WhatsApp
            </Button>

            {repair.remainingBalance > 0 && (
              <Button
                onClick={() => setPaymentDialogOpen(true)}
                className="h-11 gap-2 rounded-xl bg-emerald-600 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700"
              >
                <Coins className="h-4 w-4" />
                Encaisser
              </Button>
            )}

            {repair.status !== "delivered" && repair.status !== "cancelled" && (
              <Button
                onClick={() => setDeliverDialogOpen(true)}
                className="col-span-2 h-11 gap-2 rounded-xl bg-teal-600 text-sm font-semibold text-white shadow-xs hover:bg-teal-700 sm:col-span-1"
              >
                <Truck className="h-4 w-4" />
                Remettre au client
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Alerts that must not be missed */}
      {(deadline.tone === "overdue" || deadline.tone === "today") && (
        <div
          className={cn(
            "flex items-start gap-3 rounded-2xl border px-4 py-3.5",
            deadline.tone === "overdue"
              ? "border-rose-300 bg-rose-50"
              : "border-amber-300 bg-amber-50"
          )}
        >
          <AlertTriangle
            className={cn(
              "mt-0.5 h-5 w-5 shrink-0",
              deadline.tone === "overdue" ? "text-rose-700" : "text-amber-700"
            )}
          />
          <div>
            <p
              className={cn(
                "text-base font-bold",
                deadline.tone === "overdue" ? "text-rose-900" : "text-amber-900"
              )}
            >
              {deadline.label}
            </p>
            <p
              className={cn(
                "text-sm",
                deadline.tone === "overdue" ? "text-rose-700" : "text-amber-700"
              )}
            >
              Date promise au client :{" "}
              {repair.estimatedDeliveryDate
                ? formatDate(repair.estimatedDeliveryDate, "short")
                : "non définie"}
              . Prévenez le client si le délai glisse encore.
            </p>
          </div>
        </div>
      )}

      {/* 3. Where the device is in the workshop flow */}
      <RepairProgressSteps status={repair.status} />

      {/* 4. The next thing to do, spelled out */}
      {repair.status !== "delivered" && repair.status !== "cancelled" && (
        <div className="flex items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3.5">
          <span
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1",
              statusPresentation.iconClass
            )}
          >
            <StatusIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Prochaine étape
            </p>
            <p className="text-base font-bold text-[#111B35]">
              {statusPresentation.nextAction}
            </p>
          </div>
        </div>
      )}

      {/* 5. The four numbers that matter */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <span className="text-sm font-semibold text-slate-600">Réparateur</span>
          <p className="mt-2 truncate text-xl font-bold text-[#111B35]">
            {repair.technician}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <span className="text-sm font-semibold text-slate-600">À rendre le</span>
          <p className="mt-2 text-xl font-bold text-[#111B35]">
            {repair.estimatedDeliveryDate
              ? formatDate(repair.estimatedDeliveryDate, "short")
              : "Non définie"}
          </p>
          {deadline.label && (
            <p className={cn("mt-0.5 text-sm", deadline.className)}>{deadline.label}</p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <span className="text-sm font-semibold text-slate-600">Total du devis</span>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#111B35]">
            {formatCurrency(repair.currentQuote.totalTTC, { showDecimals: false })}
          </p>
          <p className="mt-0.5 text-sm text-slate-500">
            Déjà payé {formatCurrency(repair.totalPaid, { showDecimals: false })}
          </p>
        </div>

        <div
          className={cn(
            "rounded-2xl border p-5 shadow-xs",
            repair.remainingBalance > 0
              ? "border-rose-300 bg-rose-50/70"
              : "border-emerald-300 bg-emerald-50/70"
          )}
        >
          <span className="text-sm font-semibold text-slate-600">Reste à payer</span>
          <p
            className={cn(
              "mt-2 text-2xl font-extrabold tabular-nums",
              repair.remainingBalance > 0 ? "text-rose-900" : "text-emerald-900"
            )}
          >
            {repair.remainingBalance > 0
              ? formatCurrency(repair.remainingBalance, { showDecimals: false })
              : "Soldé"}
          </p>
          <p className="mt-0.5 text-sm text-slate-500">
            {repair.remainingBalance > 0
              ? "À encaisser avant la remise"
              : "Rien à encaisser"}
          </p>
        </div>
      </div>

      {/* 3. Detail Tabs Layout */}
      <Tabs defaultValue="overview" className="space-y-4">
        <div className="overflow-x-auto pb-1 max-w-full">
          <TabsList className="inline-flex h-12 w-max min-w-full justify-start rounded-xl bg-slate-100 p-1 sm:min-w-0">
            <TabsTrigger value="overview" className="whitespace-nowrap px-4 text-sm font-semibold">
              Vue d&apos;ensemble
            </TabsTrigger>
            <TabsTrigger value="diagnostic" className="gap-1.5 whitespace-nowrap px-4 text-sm font-semibold">
              Diagnostic & Checklist
              <Badge variant="outline" className="text-[10px] py-0 px-1 bg-white">
                {checklistPercent}%
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="parts" className="gap-1.5 whitespace-nowrap px-4 text-sm font-semibold">
              Pièces détachées ({repair.parts.length})
            </TabsTrigger>
            <TabsTrigger value="quote" className="gap-1.5 whitespace-nowrap px-4 text-sm font-semibold">
              Devis & Paiements ({repair.payments.length})
            </TabsTrigger>
            <TabsTrigger value="photos" className="whitespace-nowrap px-4 text-sm font-semibold">
              Photos & Documents
            </TabsTrigger>
            <TabsTrigger value="timeline" className="whitespace-nowrap px-4 text-sm font-semibold">
              Historique ({repair.timeline.length})
            </TabsTrigger>
          </TabsList>
        </div>

        {/* TAB 1: VUE D'ENSEMBLE */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Customer Details Card */}
            <Card className="border-slate-200 shadow-2xs">
              <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/50">
                <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                  <User className="h-4 w-4 text-blue-600" />
                  <span>Fiche Client</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Nom du client :</span>
                  <span className="font-bold text-slate-900">{repair.customer.name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Téléphone d&apos;appel :</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {repair.customer.phone}
                  </span>
                </div>
                {repair.customer.whatsapp && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">WhatsApp :</span>
                    <span className="font-mono text-emerald-700">
                      {repair.customer.whatsapp}
                    </span>
                  </div>
                )}
                {repair.customer.email && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Email :</span>
                    <span className="text-slate-700">{repair.customer.email}</span>
                  </div>
                )}
                {repair.customer.address && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Adresse / Ville :</span>
                    <span className="text-slate-700">{repair.customer.address}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Device Details Card */}
            <Card className="border-slate-200 shadow-2xs">
              <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/50">
                <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                  <Laptop className="h-4 w-4 text-blue-600" />
                  <span>Appareil Déposé</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Type d&apos;appareil :</span>
                  <span className="font-semibold text-slate-800">{repair.device.typeLabel}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Marque & Modèle :</span>
                  <span className="font-bold text-slate-900">
                    {repair.device.brand} {repair.device.model}
                  </span>
                </div>
                {repair.device.serialNumber && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Numéro de série (S/N) :</span>
                    <span className="font-mono font-semibold text-slate-800">
                      {repair.device.serialNumber}
                    </span>
                  </div>
                )}
                {repair.device.imei && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">IMEI :</span>
                    <span className="font-mono font-semibold text-blue-700">
                      {repair.device.imei}
                    </span>
                  </div>
                )}
                {repair.device.color && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Couleur :</span>
                    <span className="text-slate-700">{repair.device.color}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Garantie active :</span>
                  <Badge variant="outline" className="text-[10px]">
                    {repair.device.warranty ? "Oui" : "Hors garantie"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Condition & Accessories Card */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-slate-200 shadow-2xs">
              <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/50">
                <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  État des Lieux à la Réception
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-2.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">État écran :</span>
                  <span className="font-medium text-slate-900">
                    {repair.device.condition.screenCondition}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">État châssis :</span>
                  <span className="font-medium text-slate-900">
                    {repair.device.condition.chassisCondition}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">État batterie :</span>
                  <span className="font-medium text-slate-900">
                    {repair.device.condition.batteryCondition}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Connecteur charge :</span>
                  <span className="font-medium text-slate-900">
                    {repair.device.condition.chargingCondition}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Allumé à la réception :</span>
                  <Badge
                    variant="outline"
                    className={`text-[10px] ${
                      repair.device.condition.poweredOnAtIntake
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-600 border-slate-200"
                    }`}
                  >
                    {repair.device.condition.poweredOnAtIntake ? "Oui" : "Non"}
                  </Badge>
                </div>
                {repair.device.condition.visibleDamage && (
                  <div className="pt-2 border-t border-slate-100">
                    <span className="text-slate-500 block mb-0.5">Dommages visibles :</span>
                    <p className="text-slate-800 bg-slate-50 p-2 rounded-lg">
                      {repair.device.condition.visibleDamage}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-2xs">
              <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/50">
                <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Accessoires Remis & Panne Déclarée
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3 text-xs">
                <div>
                  <span className="text-slate-500 font-semibold block mb-1">
                    Accessoires laissés par le client :
                  </span>
                  {repair.accessories.items.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {repair.accessories.items.map((acc) => (
                        <Badge
                          key={acc}
                          variant="secondary"
                          className="text-[11px] bg-slate-100 text-slate-800"
                        >
                          {acc}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-400 italic">Aucun accessoire déposé.</p>
                  )}
                  {repair.accessories.notes && (
                    <p className="text-slate-600 text-[11px] mt-1 italic">
                      Notes : {repair.accessories.notes}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <span className="text-slate-500 font-semibold block mb-1">
                    Panne signalée :
                  </span>
                  <p className="text-slate-900 font-medium bg-rose-50/60 border border-rose-100 p-2.5 rounded-lg">
                    {repair.issue.reportedIssue}
                  </p>
                </div>

                {repair.issue.detailedDescription && (
                  <div>
                    <span className="text-slate-500 block mb-0.5">Description détaillée :</span>
                    <p className="text-slate-700 leading-relaxed">
                      {repair.issue.detailedDescription}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* TAB 2: DIAGNOSTIC & CHECKLIST */}
        <TabsContent value="diagnostic" className="space-y-6">
          <Card className="border-slate-200 shadow-2xs">
            <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/50">
              <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between">
                <span>Constat & Diagnostic de l&apos;Atelier</span>
                {repair.issue.diagnosticDate && (
                  <span className="text-[11px] text-slate-500 font-normal">
                    Effectué le {formatDateTime(repair.issue.diagnosticDate)}
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3 text-xs">
              <div>
                <span className="font-semibold text-slate-700 block mb-1">
                  Constat technique de l&apos;atelier :
                </span>
                <p className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-medium leading-relaxed">
                  {repair.issue.technicianDiagnosis || "En attente de diagnostic approfondi au banc de test."}
                </p>
              </div>

              {repair.issue.technicianRecommendations && (
                <div>
                  <span className="font-semibold text-slate-700 block mb-1">
                    Recommandations d&apos;intervention :
                  </span>
                  <p className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 text-blue-900 leading-relaxed">
                    {repair.issue.technicianRecommendations}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Interactive Checklist */}
          <Card className="border-slate-200 shadow-2xs">
            <CardHeader className="py-3.5 px-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                  <CheckSquare className="h-4 w-4 text-blue-600" />
                  <span>Checklist Technique de Test & Validation</span>
                </CardTitle>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    {completedChecklist} / {totalChecklist} validés
                  </span>
                  <Badge
                    variant="outline"
                    className={`text-xs font-bold ${
                      checklistPercent === 100
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-blue-50 text-blue-700 border-blue-200"
                    }`}
                  >
                    {checklistPercent}%
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {repair.checklist.map((item) => (
                  <div
                    key={item.id}
                    onClick={() =>
                      updateChecklistItem(
                        repair.id,
                        item.id,
                        !item.checked,
                        repair.technician
                      )
                    }
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl border transition-all cursor-pointer ${
                      item.checked
                        ? "bg-emerald-50/70 border-emerald-200 text-slate-900"
                        : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <Checkbox
                      checked={item.checked}
                      onCheckedChange={(checked) =>
                        updateChecklistItem(
                          repair.id,
                          item.id,
                          Boolean(checked),
                          repair.technician
                        )
                      }
                      className="mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <span className={`text-xs font-medium ${item.checked ? "line-through text-slate-500" : ""}`}>
                        {item.label}
                      </span>
                      {item.checked && item.checkedAt && (
                        <div className="text-[10px] text-emerald-700 mt-0.5">
                          Validé le {formatDateTime(item.checkedAt)} par {item.checkedBy}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: PIÈCES DÉTACHÉES (SPARE PARTS & INVENTORY INTEGRATION) */}
        <TabsContent value="parts" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Pièces détachées associées à la réparation
              </h2>
              <p className="text-xs text-slate-500">
                Liez des composants du stock magasin. Seule l&apos;action &quot;Consommer la pièce&quot; déduit le stock réel dans l&apos;inventaire.
              </p>
            </div>

            <Button
              type="button"
              onClick={() => setAddPartDialogOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-9 gap-1.5 shadow-sm"
            >
              <Plus className="h-4 w-4" />
              Ajouter une pièce du catalogue
            </Button>
          </div>

          {/*
            * The quote is frozen once the customer approves it, so a part
            * fitted after that is not billed until someone issues a new
            * revision. Say so plainly rather than let the gap go unnoticed.
            */}
          {partsGap.needsRevision && (
            <div
              className={cn(
                "flex flex-col gap-3 rounded-2xl border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between",
                partsGap.difference > 0
                  ? "border-amber-300 bg-amber-50"
                  : "border-blue-200 bg-blue-50"
              )}
            >
              <div className="flex items-start gap-3">
                <AlertTriangle
                  className={cn(
                    "mt-0.5 h-5 w-5 shrink-0",
                    partsGap.difference > 0 ? "text-amber-700" : "text-blue-700"
                  )}
                />
                <div>
                  <p className="text-base font-bold text-[#111B35]">
                    {partsGap.difference > 0
                      ? `${formatCurrency(partsGap.difference, { showDecimals: false })} de pièces ne sont pas facturés`
                      : `Le devis facture ${formatCurrency(Math.abs(partsGap.difference), { showDecimals: false })} de pièces en trop`}
                  </p>
                  <p className="text-sm text-slate-700">
                    Pièces posées : {formatCurrency(partsGap.partsTotal, { showDecimals: false })} ·
                    {" "}Devis accepté : {formatCurrency(partsGap.quotedParts, { showDecimals: false })}.
                    Le client a accepté l&apos;ancien montant, il faut son accord sur le nouveau.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                onClick={() => setQuoteRevisionDialogOpen(true)}
                className="h-11 shrink-0 gap-2 rounded-xl bg-[#155DFC] text-sm font-semibold text-white hover:bg-[#1150DC]"
              >
                <FileText className="h-4 w-4" />
                Refaire le devis
              </Button>
            </div>
          )}

          <Card className="border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase text-[11px]">
                    <th className="py-2.5 px-3">Article / Composant</th>
                    <th className="py-2.5 px-3 text-center">Qté</th>
                    <th className="py-2.5 px-3 text-right">Prix d&apos;achat HT</th>
                    <th className="py-2.5 px-3 text-right">Prix facturé TTC</th>
                    <th className="py-2.5 px-3 text-center">Statut d&apos;usage</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {repair.parts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400">
                        <Package className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold text-slate-600">
                          Aucune pièce détachée enregistrée sur ce dossier
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Cliquez sur &quot;Ajouter une pièce du catalogue&quot; pour sélectionner un composant.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    repair.parts.map((part) => (
                      <tr key={part.id} className="hover:bg-slate-50/50">
                        <td className="py-3 px-3">
                          <span className="font-semibold text-slate-900 block">
                            {part.productName}
                          </span>
                          <span className="text-[11px] text-slate-400 font-mono">
                            SKU: {part.sku}
                          </span>
                        </td>

                        <td className="py-3 px-3 text-center font-bold font-mono">
                          {part.quantity}
                        </td>

                        <td className="py-3 px-3 text-right font-mono text-slate-600">
                          {formatCurrency(part.unitCost)}
                        </td>

                        <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                          {formatCurrency(part.unitPrice * part.quantity)}
                        </td>

                        <td className="py-3 px-3 text-center">
                          {part.isConsumed ? (
                            <Badge
                              variant="outline"
                              className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold gap-1"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Pièce utilisée (Sortie de stock)
                            </Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="bg-amber-50 text-amber-700 border-amber-200 text-[10px] font-bold"
                            >
                              Pièce prévue (Non déduite)
                            </Badge>
                          )}
                        </td>

                        <td className="py-3 px-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {!part.isConsumed ? (
                              <Button
                                size="sm"
                                onClick={() => handleConsumePart(part.id)}
                                className="h-7 text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white"
                              >
                                Confirmer utilisation
                              </Button>
                            ) : (
                              <Badge
                                variant="outline"
                                className="text-[10px] font-mono text-slate-500 bg-slate-50"
                              >
                                Sortie validée
                              </Badge>
                            )}

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemovePart(part.id)}
                              className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600"
                              title="Retirer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        {/* TAB 4: DEVIS & PAIEMENTS */}
        <TabsContent value="quote" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Active Quote Details (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-blue-600" />
                  <span>Devis en vigueur (Révision n°{repair.currentQuote.revisionNumber})</span>
                </h3>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuoteRevisionDialogOpen(true)}
                  className="text-xs h-8 border-slate-200"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Créer révision
                </Button>
              </div>

              <Card className="border-slate-200 shadow-2xs">
                <CardContent className="p-4 space-y-3 text-xs">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                    <span className="text-slate-500">Statut approbation client :</span>
                    <Badge
                      variant="outline"
                      className={`text-xs font-bold ${
                        repair.currentQuote.status === "approved"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : repair.currentQuote.status === "rejected"
                          ? "bg-rose-50 text-rose-700 border-rose-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                    >
                      {repair.currentQuote.status === "approved"
                        ? "Devis Accepté"
                        : repair.currentQuote.status === "rejected"
                        ? "Devis Refusé"
                        : "En attente validation client"}
                    </Badge>
                  </div>

                  {repair.currentQuote.status === "pending_approval" && (
                    <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs">
                      <span className="text-slate-700 font-medium">Réponse client :</span>
                      <Button
                        size="sm"
                        onClick={() =>
                          updateQuoteStatus(
                            repair.id,
                            repair.currentQuote.id,
                            "approved",
                            "Approuvé au comptoir",
                            "Yassine B."
                          )
                        }
                        className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        Accepter le devis
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateQuoteStatus(
                            repair.id,
                            repair.currentQuote.id,
                            "rejected",
                            "Refusé par le client",
                            "Yassine B."
                          )
                        }
                        className="h-7 text-xs text-rose-600 border-rose-200 hover:bg-rose-50"
                      >
                        Refuser le devis
                      </Button>
                    </div>
                  )}

                  <div className="space-y-2 pt-1 divide-y divide-slate-100">
                    <div className="flex justify-between pt-1">
                      <span className="text-slate-500">Frais diagnostic :</span>
                      <span className="font-mono">{formatCurrency(repair.currentQuote.diagnosticFee)}</span>
                    </div>
                    <div className="flex justify-between pt-1">
                      <span className="text-slate-500">Pièces détachées :</span>
                      <span className="font-mono">{formatCurrency(repair.currentQuote.estimatedParts)}</span>
                    </div>
                    <div className="flex justify-between pt-1">
                      <span className="text-slate-500">Main-d&apos;œuvre atelier :</span>
                      <span className="font-mono">{formatCurrency(repair.currentQuote.estimatedLabor)}</span>
                    </div>
                    {repair.currentQuote.otherFees > 0 && (
                      <div className="flex justify-between pt-1">
                        <span className="text-slate-500">Autres frais :</span>
                        <span className="font-mono">{formatCurrency(repair.currentQuote.otherFees)}</span>
                      </div>
                    )}
                    {repair.currentQuote.discount > 0 && (
                      <div className="flex justify-between pt-1 text-rose-600 font-semibold">
                        <span>Remise déduite :</span>
                        <span className="font-mono">-{formatCurrency(repair.currentQuote.discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between pt-1">
                      <span className="text-slate-500">Sous-total HT :</span>
                      <span className="font-mono">{formatCurrency(repair.currentQuote.subtotalHT)}</span>
                    </div>
                    <div className="flex justify-between pt-1">
                      <span className="text-slate-500">TVA (20%) :</span>
                      <span className="font-mono">{formatCurrency(repair.currentQuote.totalVAT)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t-2 border-slate-200 font-extrabold text-sm">
                      <span className="text-slate-900 uppercase">TOTAL DEVIS (TTC) :</span>
                      <span className="text-blue-600 font-mono">{formatCurrency(repair.currentQuote.totalTTC)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quote Revisions History */}
              {repair.quotes.length > 1 && (
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-slate-700 block">
                    Historique des révisions antérieures :
                  </span>
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white p-3 text-xs">
                    {repair.quotes.map((q) => (
                      <div key={q.id} className="py-2 flex justify-between items-center">
                        <div>
                          <span className="font-semibold text-slate-800">
                            Révision n°{q.revisionNumber}
                          </span>
                          <span className="text-slate-400 text-[11px] block">
                            Émise le {formatDateTime(q.createdAt)}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-bold text-slate-900 block">
                            {formatCurrency(q.totalTTC)}
                          </span>
                          <span className="text-[10px] inline-block mt-0.5 px-1.5 py-0.2 rounded font-medium text-slate-600 bg-slate-100">
                            {q.status === "approved"
                              ? "Validé par le client"
                              : q.status === "rejected"
                              ? "Refusé"
                              : q.status === "superseded"
                              ? "Archivé (Révisé)"
                              : "En attente"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Payments & Financial Balances (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Coins className="h-4 w-4 text-emerald-600" />
                  <span>Règlements & Acomptes</span>
                </h3>

                <Button
                  size="sm"
                  onClick={() => setPaymentDialogOpen(true)}
                  className="text-xs h-8 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Encaisser
                </Button>
              </div>

              <Card className="border-slate-200 shadow-2xs">
                <CardContent className="p-4 space-y-3 text-xs">
                  <div className="flex justify-between items-center text-slate-600">
                    <span>Total facturé (TTC) :</span>
                    <span className="font-mono font-semibold text-slate-900">
                      {formatCurrency(repair.currentQuote.totalTTC)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-emerald-700">
                    <span>Total encaissé :</span>
                    <span className="font-mono font-bold">
                      {formatCurrency(repair.totalPaid)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-slate-200 text-sm font-bold">
                    <span className="text-slate-800">Reste dû :</span>
                    <span
                      className={`font-mono font-extrabold ${
                        repair.remainingBalance > 0 ? "text-rose-600" : "text-emerald-600"
                      }`}
                    >
                      {formatCurrency(repair.remainingBalance)}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Payments List */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-700 block">
                  Journal des encaissements :
                </span>
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white p-3 text-xs">
                  {repair.payments.length === 0 ? (
                    <p className="py-4 text-center text-slate-400">
                      Aucun règlement enregistré.
                    </p>
                  ) : (
                    repair.payments.map((p) => (
                      <div key={p.id} className="py-2 flex justify-between items-center">
                        <div>
                          <span className="font-semibold text-slate-800 block">
                            {p.methodLabel} ({p.type === "deposit" ? "Acompte" : "Règlement"})
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {formatDateTime(p.date)} • Par {p.recordedBy}
                          </span>
                        </div>
                        <span className="font-mono font-bold text-emerald-600">
                          +{formatCurrency(p.amount)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* TAB 5: PHOTOS & DOCUMENTS */}
        <TabsContent value="photos" className="space-y-4">
          <Card className="border-slate-200 shadow-2xs">
            <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/50">
              <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                <Camera className="h-4 w-4 text-blue-600" />
                <span>Galerie Photos & Pièces Jointes d&apos;Entrée</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {repair.device.condition.photos.map((photo, i) => (
                  <div
                    key={i}
                    className="aspect-square rounded-xl border border-slate-200 bg-slate-100 flex flex-col items-center justify-center p-2 relative group overflow-hidden"
                  >
                    <Camera className="h-8 w-8 text-slate-400 mb-1" />
                    <span className="text-[10px] text-slate-500 font-medium">
                      Photo d&apos;accueil #{i + 1}
                    </span>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => toast.info("Téléversement simulé en mémoire navigateur.")}
                  className="aspect-square rounded-xl border-2 border-dashed border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 flex flex-col items-center justify-center p-2 transition-all cursor-pointer text-slate-500 hover:text-blue-600"
                >
                  <Upload className="h-6 w-6 mb-1" />
                  <span className="text-[11px] font-semibold">+ Ajouter photo</span>
                </button>
              </div>

              <p className="text-[11px] text-slate-400 italic">
                * Les photographies de l&apos;appareil prises à la réception restent conservées en mémoire locale de session pour cette phase de démonstration.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 6: TIMELINE & HISTORIQUE */}
        <TabsContent value="timeline" className="space-y-4">
          <Card className="border-slate-200 shadow-2xs">
            <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                  <History className="h-4 w-4 text-blue-600" />
                  <span>Journal d&apos;Atelier & Historique Chronologique</span>
                </CardTitle>
                <span className="text-xs text-slate-400">
                  {repair.timeline.length} événement(s)
                </span>
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
              {/* Add Note Input */}
              <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
                <Input
                  placeholder="Ajouter une observation ou note interne au journal..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddNote()}
                  className="h-8 text-xs bg-white border-slate-200 flex-1"
                />
                <Button
                  size="sm"
                  onClick={handleAddNote}
                  className="h-8 text-xs bg-blue-600 hover:bg-blue-700 text-white gap-1"
                >
                  <Send className="h-3 w-3" />
                  Ajouter
                </Button>
              </div>

              {/* Timeline List */}
              <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200">
                {repair.timeline.map((act) => (
                  <div key={act.id} className="relative">
                    <div className="absolute -left-6 top-1 h-3 w-3 rounded-full bg-blue-600 ring-4 ring-white" />
                    <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-2xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-900">
                          {act.actor}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {formatDateTime(act.timestamp)}
                        </span>
                      </div>
                      <p className="text-slate-700 leading-relaxed">
                        {act.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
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
