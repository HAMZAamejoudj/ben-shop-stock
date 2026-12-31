"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useRepairsStore } from "@/stores/repairs-store";
import {
  REPAIR_STATUS_CONFIG,
  ALLOWED_STATUS_TRANSITIONS,
  type RepairRecord,
  type RepairStatus,
} from "@/types/repairs";
import { toast } from "sonner";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { getStatusLabel, getStatusDescription } from "@/lib/repair-display";

interface ChangeStatusDialogProps {
  repair: RepairRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeliveredRequested?: (repair: RepairRecord) => void;
}

export function ChangeStatusDialog({
  repair,
  open,
  onOpenChange,
  onDeliveredRequested,
}: ChangeStatusDialogProps) {
  const { t, locale } = useLocale();
  const changeStatus = useRepairsStore((state) => state.changeStatus);
  const [selectedStatus, setSelectedStatus] = useState<RepairStatus | null>(null);
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!repair) return null;

  const currentStatus = repair.status;
  const currentConfig = REPAIR_STATUS_CONFIG[currentStatus];
  const allowedStatuses = ALLOWED_STATUS_TRANSITIONS[currentStatus] || [];

  const handleConfirm = () => {
    if (!selectedStatus) return;

    // If moving to delivered, launch handover workflow
    if (selectedStatus === "delivered" && onDeliveredRequested) {
      onOpenChange(false);
      onDeliveredRequested(repair);
      return;
    }

    if (selectedStatus === "cancelled" && !reason.trim()) {
      toast.error(
        t(
          "Un motif est obligatoire pour annuler la réparation.",
          "كتب علاش بغيتي تلغي الدوسي."
        )
      );
      return;
    }

    setIsSubmitting(true);
    const result = changeStatus(repair.id, selectedStatus, reason, "Yassine B.");
    setIsSubmitting(false);

    if (result.success) {
      toast.success(
        t(
          `Statut mis à jour : ${getStatusLabel(selectedStatus, locale)}`,
          `المرحلة تبدلات: ${getStatusLabel(selectedStatus, locale)}`
        )
      );
      setSelectedStatus(null);
      setReason("");
      onOpenChange(false);
    } else {
      toast.error(
        result.error ||
          t("Échec du changement de statut.", "ما تبدلاتش المرحلة.")
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <span>{t("Changer le statut —", "بدّل المرحلة —")}</span>
            <span className="font-mono text-blue-600">{repair.repairNumber}</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            {t("Appareil :", "الجهاز:")} {repair.device.brand} {repair.device.model} ({repair.customer.name})
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Current Status */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs font-semibold text-slate-600">
              {t("Statut actuel :", "دابا فين واصل:")}
            </span>
            <Badge
              variant="outline"
              className={`${currentConfig.bgClass} ${currentConfig.textClass} ${currentConfig.borderClass} text-xs font-bold`}
            >
              {getStatusLabel(currentStatus, locale)}
            </Badge>
          </div>

          {/* Allowed Next Statuses */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Choisir le nouveau statut :", "ختار المرحلة الجديدة:")}
            </Label>

            {allowedStatuses.length === 0 ? (
              <p className="text-xs text-slate-500 italic p-2 bg-slate-50 rounded-lg">
                {t(
                  "Ce dossier est dans un état final. Aucune transition automatique disponible.",
                  "هاد الدوسي سالا. ما بقا والو تبدّل فيه."
                )}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-2">
                {allowedStatuses.map((target) => {
                  const isSelected = selectedStatus === target;

                  return (
                    <button
                      key={target}
                      type="button"
                      onClick={() => setSelectedStatus(target)}
                      className={`flex items-start justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? "bg-blue-50 border-blue-600 ring-2 ring-blue-500/20 shadow-xs"
                          : "bg-white border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-xs text-slate-900">
                            {getStatusLabel(target, locale)}
                          </span>
                          {target === "cancelled" && (
                            <Badge
                              variant="destructive"
                              className="text-[10px] py-0 px-1.5"
                            >
                              {t("Motif requis", "علاش لغيتيه")}
                            </Badge>
                          )}
                          {target === "delivered" && (
                            <Badge
                              variant="outline"
                              className="text-[10px] py-0 px-1.5 bg-teal-50 text-teal-700 border-teal-200"
                            >
                              {t("Clôture & remise", "عطيتيه للكليان")}
                            </Badge>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {getStatusDescription(target, locale)}
                        </p>
                      </div>

                      {isSelected ? (
                        <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                      ) : (
                        <ArrowRight className="h-4 w-4 text-slate-300 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Reason input for cancellation or exceptional transition */}
          {(selectedStatus === "cancelled" || selectedStatus === "diagnosis") && (
            <div className="space-y-1.5 pt-1">
              <Label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                <span>
                  {t("Motif / Justification", "السبب / التوضيح")}{" "}
                  {selectedStatus === "cancelled" ? "*" : t("(optionnel)", "(اختياري)")}
                </span>
              </Label>
              <Textarea
                placeholder={
                  selectedStatus === "cancelled"
                    ? t(
                        "Indiquez la raison de l'annulation (ex: Devis refusé par le client, pièce introuvable)...",
                        "كتب علاش تلغا الدوسي (مثلا: الكليان ما وافقش على الثمن، القطعة ما لقيناهاش)..."
                      )
                    : t(
                        "Notes explicatives pour le retour en diagnostic...",
                        "ملاحظات على الرجوع للفحص..."
                      )
                }
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="text-xs min-h-[70px] border-slate-200"
              />
            </div>
          )}

          {/* Delivery warning */}
          {selectedStatus === "delivered" && (
            <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-200 flex items-start gap-2 text-xs text-teal-800">
              <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
              <span>
                {t(
                  `La livraison exigera la vérification conjointe des accessoires et le règlement du solde restant (${repair.remainingBalance} DH).`,
                  `ملي تعطي الجهاز للكليان خاصك تتحقق من الحوايج اللي خلّا معاه ويخلّص الباقي (${repair.remainingBalance} DH).`
                )}
              </span>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="text-xs h-9"
          >
            {t("Annuler", "خرج")}
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={!selectedStatus || isSubmitting}
            className="text-xs h-9 bg-blue-600 hover:bg-blue-700 text-white"
          >
            {t("Confirmer la transition", "أكّد")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
