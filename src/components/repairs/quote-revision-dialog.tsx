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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRepairsStore } from "@/stores/repairs-store";
import { formatCurrency } from "@/lib/formatters";
import type { RepairRecord } from "@/types/repairs";
import { toast } from "sonner";
import { Calculator, FileText } from "lucide-react";
import { useLocale } from "@/lib/i18n";

interface QuoteRevisionDialogProps {
  repair: RepairRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuoteRevisionDialog({
  repair,
  open,
  onOpenChange,
}: QuoteRevisionDialogProps) {
  const { t } = useLocale();
  const createQuoteRevision = useRepairsStore((state) => state.createQuoteRevision);

  const current = repair?.currentQuote;

  const [diagnosticFee, setDiagnosticFee] = useState<number>(current?.diagnosticFee || 0);
  const [estimatedParts, setEstimatedParts] = useState<number>(current?.estimatedParts || 0);
  const [estimatedLabor, setEstimatedLabor] = useState<number>(current?.estimatedLabor || 0);
  const [otherFees, setOtherFees] = useState<number>(current?.otherFees || 0);
  const [discount, setDiscount] = useState<number>(current?.discount || 0);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!repair) return null;

  const subtotalBrut = diagnosticFee + estimatedParts + estimatedLabor + otherFees;
  const safeDiscount = Math.min(subtotalBrut, Math.max(0, discount));
  const totalTTC = Math.max(0, subtotalBrut - safeDiscount);

  const handleConfirm = () => {
    setIsSubmitting(true);
    const result = createQuoteRevision(repair.id, {
      diagnosticFee,
      estimatedParts,
      estimatedLabor,
      otherFees,
      discount: safeDiscount,
      notes,
    });
    setIsSubmitting(false);

    if (result.success) {
      toast.success(
        t(
          `Révision de devis n°${repair.quotes.length + 1} créée (${formatCurrency(totalTTC)}). L'ancien devis est conservé dans l'historique.`,
          `الثمن الجديد رقم ${repair.quotes.length + 1} تسجّل (${formatCurrency(totalTTC)}). الثمن القديم باقي محفوظ ف السجل.`
        )
      );
      onOpenChange(false);
    } else {
      toast.error(
        result.error ||
          t("Échec de la création du devis.", "ما قدرناش نسجّلو الثمن الجديد.")
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <Calculator className="h-5 w-5 text-indigo-600" />
            <span>{t("Réviser le devis —", "بدّل الثمن —")}</span>
            <span className="font-mono text-blue-600">{repair.repairNumber}</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            {t(
              `Émettez une nouvelle version (v${repair.quotes.length + 1}). Les versions antérieures sont archivées de manière immuable.`,
              `خرج نسخة جديدة (v${repair.quotes.length + 1}). النسخ القديمة كتبقى محفوظة.`
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-[11px] text-slate-600 font-semibold">
                {t("Frais diagnostic (DH) :", "ثمن الكشف (DH):")}
              </Label>
              <Input
                type="number"
                min={0}
                value={diagnosticFee}
                onChange={(e) => setDiagnosticFee(parseFloat(e.target.value) || 0)}
                className="h-8 text-xs font-mono mt-1"
              />
            </div>

            <div>
              <Label className="text-[11px] text-slate-600 font-semibold">
                {t("Pièces estimées (DH) :", "القطع (DH):")}
              </Label>
              <Input
                type="number"
                min={0}
                value={estimatedParts}
                onChange={(e) => setEstimatedParts(parseFloat(e.target.value) || 0)}
                className="h-8 text-xs font-mono mt-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-[11px] text-slate-600 font-semibold">
                {t("Main d'œuvre (DH) :", "اليد العاملة (DH):")}
              </Label>
              <Input
                type="number"
                min={0}
                value={estimatedLabor}
                onChange={(e) => setEstimatedLabor(parseFloat(e.target.value) || 0)}
                className="h-8 text-xs font-mono mt-1"
              />
            </div>

            <div>
              <Label className="text-[11px] text-slate-600 font-semibold">
                {t("Autres frais (DH) :", "مصاريف أخرى (DH):")}
              </Label>
              <Input
                type="number"
                min={0}
                value={otherFees}
                onChange={(e) => setOtherFees(parseFloat(e.target.value) || 0)}
                className="h-8 text-xs font-mono mt-1"
              />
            </div>
          </div>

          <div>
            <Label className="text-[11px] text-slate-600 font-semibold">
              {t("Remise accordée (DH) :", "الريميز (DH):")}
            </Label>
            <Input
              type="number"
              min={0}
              value={discount}
              onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
              className="h-8 text-xs font-mono mt-1"
            />
          </div>

          <div>
            <Label className="text-[11px] text-slate-600 font-semibold">
              {t("Motif de la révision :", "علاش بدّلتي الثمن:")}
            </Label>
            <Textarea
              placeholder={t(
                "Ex: Découverte oxydation carte mère suite au démontage...",
                "مثلا: ملي فكّيناه لقينا الكارط مير صدّات…"
              )}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[60px] text-xs border-slate-200 mt-1"
            />
          </div>

          {/* Recalculated Total Preview */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <span className="font-bold text-slate-800">
              {t("Nouveau Total TTC :", "الثمن الجديد كامل:")}
            </span>
            <span className="font-mono font-extrabold text-base text-blue-600">
              {formatCurrency(totalTTC)}
            </span>
          </div>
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
            disabled={isSubmitting}
            className="text-xs h-9 bg-indigo-600 hover:bg-indigo-700 text-white gap-1.5"
          >
            <FileText className="h-4 w-4" />
            {t(
              `Émettre la révision n°${repair.quotes.length + 1}`,
              `سجّل الثمن رقم ${repair.quotes.length + 1}`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
