"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Package,
  Plus,
  FileText,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { TabsContent } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/formatters";
import type { RepairRecord } from "@/types/repairs";
import { getPartsGap } from "@/lib/repair-billing";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface RepairPartsTabProps {
  repair: RepairRecord;
  onOpenAddPart: () => void;
  onOpenQuoteRevision: () => void;
  onConsumePart: (partId: string) => void;
  onRemovePart: (partId: string) => void;
}

export function RepairPartsTab({
  repair,
  onOpenAddPart,
  onOpenQuoteRevision,
  onConsumePart,
  onRemovePart,
}: RepairPartsTabProps) {
  const { t } = useLocale();
  const partsGap = getPartsGap(repair);

  return (
    <TabsContent value="parts" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            {t("Pièces détachées affectées", "القطع اللي دخلات ف هاد الريباراسيون")}
          </h2>
          <p className="text-xs text-slate-500">
            {t(
              'Liez les composants du stock magasin. Le stock réel n\'est déduit que lors du clic sur "Marquer consommée".',
              "ربط القطع اللي عندك ف الستوك. الستوك الحقيقي ما كينقصش حتى تكليكي على «أكّد أنك استعملتيها»."
            )}
          </p>
        </div>

        <Button
          type="button"
          onClick={onOpenAddPart}
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-9 gap-1.5 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          {t("Ajouter une pièce du catalogue", "زيد قطعة من الكاطالوݣ")}
        </Button>
      </div>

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
                  ? t(
                      `${formatCurrency(partsGap.difference, { showDecimals: false })} de pièces ne sont pas facturés`,
                      `${formatCurrency(partsGap.difference, { showDecimals: false })} ديال القطع مازال ما تحسبوش ف الثمن`
                    )
                  : t(
                      `Le devis facture ${formatCurrency(Math.abs(partsGap.difference), { showDecimals: false })} de pièces en trop`,
                      `الثمن زايد ب ${formatCurrency(Math.abs(partsGap.difference), { showDecimals: false })} على القطع اللي تركبو`
                    )}
              </p>
              <p className="text-sm text-slate-700">
                {t(
                  `Pièces posées : ${formatCurrency(partsGap.partsTotal, { showDecimals: false })} · Devis accepté : ${formatCurrency(partsGap.quotedParts, { showDecimals: false })}. Le client a accepté l'ancien montant, il faut son accord sur le nouveau.`,
                  `القطع اللي تركبو: ${formatCurrency(partsGap.partsTotal, { showDecimals: false })} · الثمن المتفق عليه: ${formatCurrency(partsGap.quotedParts, { showDecimals: false })}. الكليان وافق على الثمن القديم، خاصو يوافق على الجديد.`
                )}
              </p>
            </div>
          </div>
          <Button
            type="button"
            onClick={onOpenQuoteRevision}
            className="h-11 shrink-0 gap-2 rounded-xl bg-[#155DFC] text-sm font-semibold text-white hover:bg-[#1150DC]"
          >
            <FileText className="h-4 w-4" />
            {t("Réviser le devis", "بدّل الثمن")}
          </Button>
        </div>
      )}

      <Card className="border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold uppercase text-[11px]">
                <th className="py-2.5 px-3">{t("Composant", "القطعة")}</th>
                <th className="py-2.5 px-3 text-center">{t("Qté", "العدد")}</th>
                <th className="py-2.5 px-3 text-right">{t("Coût achat", "ثمن الشرا")}</th>
                <th className="py-2.5 px-3 text-right">{t("Facturé client", "الثمن للكليان")}</th>
                <th className="py-2.5 px-3 text-center">{t("Statut Stock", "واش تحيدات من الستوك")}</th>
                <th className="py-2.5 px-3 text-right">{t("Actions", "خدمات")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {repair.parts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    <Package className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                    <p className="font-semibold text-slate-600">
                      {t("Aucune pièce affectée à ce dossier", "ما كاينة حتى قطعة ف هاد الدوسي")}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {t(
                        'Cliquez sur "Ajouter une pièce du catalogue" pour lier un composant.',
                        "كليكي على «زيد قطعة من الكاطالوݣ» باش تختار شي قطعة."
                      )}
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
                          {t("Consommée (Déduite)", "تستعملات (تحيدات من الستوك)")}
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="bg-amber-50 text-amber-700 border-amber-200 text-[10px] font-bold"
                        >
                          {t("Prévue (Non déduite)", "محجوزة (مازال ف الستوك)")}
                        </Badge>
                      )}
                    </td>

                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {!part.isConsumed ? (
                          <Button
                            size="sm"
                            onClick={() => onConsumePart(part.id)}
                            className="h-7 text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white"
                          >
                            {t("Marquer consommée", "أكّد أنك استعملتيها")}
                          </Button>
                        ) : (
                          <Badge
                            variant="outline"
                            className="text-[10px] font-mono text-slate-500 bg-slate-50"
                          >
                            {t("Déduit stock", "تحيدات من الستوك")}
                          </Badge>
                        )}

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onRemovePart(part.id)}
                          className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600"
                          title={t("Retirer", "حيّدها")}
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
  );
}
