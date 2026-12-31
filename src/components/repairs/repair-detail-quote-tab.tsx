"use client";

import { Plus, Coins, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { TabsContent } from "@/components/ui/tabs";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import type { RepairRecord } from "@/types/repairs";
import { useLocale } from "@/lib/i18n";

interface RepairQuoteTabProps {
  repair: RepairRecord;
  onOpenQuoteRevision: () => void;
  onOpenPayment: () => void;
  onUpdateQuoteStatus: (
    repairId: string,
    quoteId: string,
    status: "approved" | "rejected",
    notes: string,
    actor: string
  ) => void;
}

export function RepairQuoteTab({
  repair,
  onOpenQuoteRevision,
  onOpenPayment,
  onUpdateQuoteStatus,
}: RepairQuoteTabProps) {
  const { t } = useLocale();

  return (
    <TabsContent value="quote" className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active Quote Details (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-600" />
              <span>
                {t(
                  `Devis en vigueur (Révision n°${repair.currentQuote.revisionNumber})`,
                  `الثمن الحالي (النسخة رقم ${repair.currentQuote.revisionNumber})`
                )}
              </span>
            </h3>

            <Button
              variant="outline"
              size="sm"
              onClick={onOpenQuoteRevision}
              className="text-xs h-8 border-slate-200"
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              {t("Réviser le devis", "بدّل الثمن")}
            </Button>
          </div>

          <Card className="border-slate-200 shadow-2xs">
            <CardContent className="p-4 space-y-3 text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <span className="text-slate-500">
                  {t("Statut du devis :", "واش الكليان وافق:")}
                </span>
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
                    ? t("Approuvé par le client", "الكليان وافق")
                    : repair.currentQuote.status === "rejected"
                    ? t("Refusé par le client", "الكليان ما بغاش")
                    : t("En attente validation client", "كنتسناو موافقة الكليان")}
                </Badge>
              </div>

              {repair.currentQuote.status === "pending_approval" && (
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs">
                  <span className="text-slate-700 font-medium">
                    {t("Décision du client :", "جواب الكليان:")}
                  </span>
                  <Button
                    size="sm"
                    onClick={() =>
                      onUpdateQuoteStatus(
                        repair.id,
                        repair.currentQuote.id,
                        "approved",
                        t("Accord validé au comptoir", "وافق ف المحل"),
                        "Yassine B."
                      )
                    }
                    className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    {t("Accepter", "الكليان وافق")}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      onUpdateQuoteStatus(
                        repair.id,
                        repair.currentQuote.id,
                        "rejected",
                        t("Devis refusé par le client", "الكليان ما بغاش"),
                        "Yassine B."
                      )
                    }
                    className="h-7 text-xs text-rose-600 border-rose-200 hover:bg-rose-50"
                  >
                    {t("Refuser", "الكليان ما بغاش")}
                  </Button>
                </div>
              )}

              <div className="space-y-2 pt-1 divide-y divide-slate-100">
                <div className="flex justify-between pt-1">
                  <span className="text-slate-500">
                    {t("Frais de diagnostic :", "ثمن الكشف:")}
                  </span>
                  <span className="font-mono">{formatCurrency(repair.currentQuote.diagnosticFee)}</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-slate-500">
                    {t("Pièces estimées :", "القطع:")}
                  </span>
                  <span className="font-mono">{formatCurrency(repair.currentQuote.estimatedParts)}</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-slate-500">
                    {t("Main d'œuvre :", "اليد العاملة:")}
                  </span>
                  <span className="font-mono">{formatCurrency(repair.currentQuote.estimatedLabor)}</span>
                </div>
                {repair.currentQuote.otherFees > 0 && (
                  <div className="flex justify-between pt-1">
                    <span className="text-slate-500">
                      {t("Autres frais :", "مصاريف أخرى:")}
                    </span>
                    <span className="font-mono">{formatCurrency(repair.currentQuote.otherFees)}</span>
                  </div>
                )}
                {repair.currentQuote.discount > 0 && (
                  <div className="flex justify-between pt-1 text-rose-600 font-semibold">
                    <span>{t("Remise accordée :", "الريميز:")}</span>
                    <span className="font-mono">-{formatCurrency(repair.currentQuote.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-1">
                  <span className="text-slate-500">
                    {t("Sous-total HT :", "المجموع بلا ضريبة:")}
                  </span>
                  <span className="font-mono">{formatCurrency(repair.currentQuote.subtotalHT)}</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-slate-500">
                    {t("TVA (20%) :", "الضريبة TVA (20%):")}
                  </span>
                  <span className="font-mono">{formatCurrency(repair.currentQuote.totalVAT)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t-2 border-slate-200 font-extrabold text-sm">
                  <span className="text-slate-900 uppercase">
                    {t("Total Devis TTC :", "الثمن كامل:")}
                  </span>
                  <span className="text-blue-600 font-mono">{formatCurrency(repair.currentQuote.totalTTC)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {repair.quotes.length > 1 && (
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-700 block">
                {t("Historique des versions du devis :", "الأثمنة القدام:")}
              </span>
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white p-3 text-xs">
                {repair.quotes.map((q) => (
                  <div key={q.id} className="py-2 flex justify-between items-center">
                    <div>
                      <span className="font-semibold text-slate-800">
                        {t(
                          `Révision n°${q.revisionNumber}`,
                          `النسخة رقم ${q.revisionNumber}`
                        )}
                      </span>
                      <span className="text-slate-400 text-[11px] block">
                        {t("Émise le", "تصاوبات نهار")} {formatDateTime(q.createdAt)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-bold text-slate-900 block">
                        {formatCurrency(q.totalTTC)}
                      </span>
                      <span className="text-[10px] inline-block mt-0.5 px-1.5 py-0.2 rounded font-medium text-slate-600 bg-slate-100">
                        {q.status === "approved"
                          ? t("Approuvé", "الكليان وافق")
                          : q.status === "rejected"
                          ? t("Refusé", "ما بغاش")
                          : q.status === "superseded"
                          ? t("Remplacé", "قديم (تبدّل)")
                          : t("En attente", "كنتسناو")}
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
              <span>{t("Règlements & Acomptes", "الخلاصات والأفانسات")}</span>
            </h3>

            <Button
              size="sm"
              onClick={onOpenPayment}
              className="text-xs h-8 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              {t("Encaisser", "خلّص")}
            </Button>
          </div>

          <Card className="border-slate-200 shadow-2xs">
            <CardContent className="p-4 space-y-3 text-xs">
              <div className="flex justify-between items-center text-slate-600">
                <span>{t("Total facturé :", "المجموع كامل:")}</span>
                <span className="font-mono font-semibold text-slate-900">
                  {formatCurrency(repair.currentQuote.totalTTC)}
                </span>
              </div>
              <div className="flex justify-between items-center text-emerald-700">
                <span>{t("Total encaissé :", "اللي خلّص:")}</span>
                <span className="font-mono font-bold">
                  {formatCurrency(repair.totalPaid)}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200 text-sm font-bold">
                <span className="text-slate-800">
                  {t("Reste à régler :", "باقي عليه:")}
                </span>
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

          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-700 block">
              {t("Détail des encaissements :", "كل مرة خلّص فيها:")}
            </span>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white p-3 text-xs">
              {repair.payments.length === 0 ? (
                <p className="py-4 text-center text-slate-400">
                  {t(
                    "Aucun règlement enregistré pour le moment.",
                    "ما خلّص حتى درهم حتى دابا."
                  )}
                </p>
              ) : (
                repair.payments.map((p) => (
                  <div key={p.id} className="py-2 flex justify-between items-center">
                    <div>
                      <span className="font-semibold text-slate-800 block">
                        {p.methodLabel} (
                        {p.type === "deposit"
                          ? t("Acompte", "أفانس")
                          : t("Règlement", "خلاص")}
                        )
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {formatDateTime(p.date)} • {t("Par", "من طرف")} {p.recordedBy}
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
  );
}
