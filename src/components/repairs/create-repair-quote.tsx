"use client";

import { Coins } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useLocale } from "@/lib/i18n";

interface QuoteSectionProps {
  diagnosticFee: number;
  setDiagnosticFee: (v: number) => void;
  estimatedPartsCost: number;
  setEstimatedPartsCost: (v: number) => void;
  estimatedLaborCost: number;
  setEstimatedLaborCost: (v: number) => void;
  otherFees: number;
  setOtherFees: (v: number) => void;
  discountAmount: number;
  setDiscountAmount: (v: number) => void;
  depositReceived: number;
  setDepositReceived: (v: number) => void;
}

export function QuoteSection({
  diagnosticFee,
  setDiagnosticFee,
  estimatedPartsCost,
  setEstimatedPartsCost,
  estimatedLaborCost,
  setEstimatedLaborCost,
  otherFees,
  setOtherFees,
  discountAmount,
  setDiscountAmount,
  depositReceived,
  setDepositReceived,
}: QuoteSectionProps) {
  const { t } = useLocale();

  return (
    <Card className="border-slate-200 shadow-2xs">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3.5 px-4 sm:px-5">
        <CardTitle className="text-sm font-bold text-slate-800 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Coins className="h-4 w-4 text-emerald-600" />
            <span>{t("Section G — Devis Estimatif & Acompte (DH)", "القسم G — الثمن والأفانس (DH)")}</span>
          </span>
          <span className="text-xs font-normal text-slate-500">
            {t("Étape 7 sur 7", "7 من 7")}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="space-y-1">
            <Label className="text-[11px] font-semibold text-slate-600">
              {t("Frais diagnostic :", "ثمن الكشف:")}
            </Label>
            <Input
              type="number"
              min={0}
              value={diagnosticFee}
              onChange={(e) => setDiagnosticFee(parseFloat(e.target.value) || 0)}
              className="h-8 text-xs font-mono border-slate-200"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-[11px] font-semibold text-slate-600">
              {t("Coût pièces estimé :", "ثمن القطع:")}
            </Label>
            <Input
              type="number"
              min={0}
              value={estimatedPartsCost}
              onChange={(e) => setEstimatedPartsCost(parseFloat(e.target.value) || 0)}
              className="h-8 text-xs font-mono border-slate-200"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-[11px] font-semibold text-slate-600">
              {t("Main d'œuvre :", "اليد العاملة:")}
            </Label>
            <Input
              type="number"
              min={0}
              value={estimatedLaborCost}
              onChange={(e) => setEstimatedLaborCost(parseFloat(e.target.value) || 0)}
              className="h-8 text-xs font-mono border-slate-200"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-[11px] font-semibold text-slate-600">
              {t("Autres frais :", "مصاريف أخرى:")}
            </Label>
            <Input
              type="number"
              min={0}
              value={otherFees}
              onChange={(e) => setOtherFees(parseFloat(e.target.value) || 0)}
              className="h-8 text-xs font-mono border-slate-200"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div className="space-y-1">
            <Label className="text-[11px] font-semibold text-slate-600">
              {t("Remise accordée (DH) :", "الريميز (DH):")}
            </Label>
            <Input
              type="number"
              min={0}
              value={discountAmount}
              onChange={(e) => setDiscountAmount(parseFloat(e.target.value) || 0)}
              className="h-8 text-xs font-mono border-slate-200"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-[11px] font-semibold text-emerald-700">
              {t("Acompte encaissé (Espèces) :", "الأفانس اللي خدا (كاش):")}
            </Label>
            <Input
              type="number"
              min={0}
              value={depositReceived}
              onChange={(e) => setDepositReceived(parseFloat(e.target.value) || 0)}
              className="h-8 text-xs font-mono font-bold text-emerald-700 border-emerald-200 bg-emerald-50/40"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
