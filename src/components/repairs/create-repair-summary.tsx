"use client";

import Link from "next/link";
import { CheckCircle2, AlertCircle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/formatters";
import type { RepairPriority } from "@/types/repairs";
import { getPriorityLabel } from "@/lib/repair-display";
import { useLocale } from "@/lib/i18n";

interface CreateRepairSummaryProps {
  previewOrNumber: string;
  customerName: string;
  customerPhone: string;
  deviceBrand: string;
  deviceModel: string;
  reportedIssue: string;
  priority: RepairPriority;
  technician: string;
  estimatedTotalTTC: number;
  depositReceived: number;
  estimatedRemaining: number;
  isCustomerValid: boolean;
  isDeviceValid: boolean;
  isIssueValid: boolean;
  isFormComplete: boolean;
}

export function CreateRepairSummary({
  previewOrNumber,
  customerName,
  customerPhone,
  deviceBrand,
  deviceModel,
  reportedIssue,
  priority,
  technician,
  estimatedTotalTTC,
  depositReceived,
  estimatedRemaining,
  isCustomerValid,
  isDeviceValid,
  isIssueValid,
  isFormComplete,
}: CreateRepairSummaryProps) {
  const { t, locale } = useLocale();

  return (
    <div className="lg:col-span-4 sticky top-6 space-y-5">
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <CardHeader className="bg-slate-900 text-white py-4 px-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
                {t("APERÇU DU BON", "نظرة على التشيكي")}
              </span>
              <div className="text-xl font-mono font-black tracking-tight text-white mt-0.5">
                {previewOrNumber}
              </div>
            </div>
            <Badge
              variant="outline"
              className="bg-blue-600/30 text-blue-300 border-blue-500/50 text-[11px] font-semibold"
            >
              {t("Statut : Reçu", "المرحلة: وصل للمحل")}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="p-5 space-y-4 text-xs">
          <div className="space-y-2.5 divide-y divide-slate-100">
            <div className="flex justify-between items-start pt-1">
              <span className="text-slate-500">{t("Client :", "الكليان:")}</span>
              <span className="font-bold text-slate-800 text-right">
                {customerName || t("Non renseigné", "ما مكتوبش")}
              </span>
            </div>

            <div className="flex justify-between items-start pt-2">
              <span className="text-slate-500">{t("Téléphone :", "التيليفون:")}</span>
              <span className="font-mono text-slate-700">
                {customerPhone.trim() || "-"}
              </span>
            </div>

            <div className="flex justify-between items-start pt-2">
              <span className="text-slate-500">{t("Appareil :", "الجهاز:")}</span>
              <span className="font-semibold text-slate-800 text-right">
                {deviceBrand} {deviceModel || "-"}
              </span>
            </div>

            <div className="flex justify-between items-start pt-2">
              <span className="text-slate-500">{t("Panne :", "المشكل:")}</span>
              <span className="font-medium text-slate-700 text-right max-w-[180px] truncate">
                {reportedIssue || "-"}
              </span>
            </div>

            <div className="flex justify-between items-start pt-2">
              <span className="text-slate-500">{t("Priorité :", "مستعجل:")}</span>
              <Badge
                variant="outline"
                className={`text-[10px] font-bold ${
                  priority === "urgent"
                    ? "bg-rose-50 text-rose-700 border-rose-200"
                    : "bg-blue-50 text-blue-700 border-blue-200"
                }`}
              >
                {getPriorityLabel(priority, locale)}
              </Badge>
            </div>

            <div className="flex justify-between items-start pt-2">
              <span className="text-slate-500">{t("Technicien :", "الريباراتور:")}</span>
              <span className="text-slate-800 font-medium">
                {technician}
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex justify-between text-slate-600">
              <span>{t("Devis estimé TTC :", "الثمن كامل تقريبا:")}</span>
              <span className="whitespace-nowrap font-mono font-bold tabular-nums text-slate-900">
                {formatCurrency(estimatedTotalTTC)}
              </span>
            </div>

            {depositReceived > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>{t("Acompte déduit :", "الأفانس:")}</span>
                <span className="whitespace-nowrap font-mono font-semibold tabular-nums">
                  -{formatCurrency(depositReceived)}
                </span>
              </div>
            )}

            <div className="flex justify-between pt-2 border-t border-slate-200 font-bold text-sm">
              <span className="text-slate-800">
                {t("Reste dû estimé :", "باقي عليه تقريبا:")}
              </span>
              <span className="whitespace-nowrap font-mono tabular-nums text-blue-600">
                {formatCurrency(estimatedRemaining)}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              {t("Contrôle de saisie :", "واش كمّلتي كلشي:")}
            </span>
            <div className="space-y-1 text-[11px]">
              <div className="flex items-center gap-2">
                {isCustomerValid ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                )}
                <span className={isCustomerValid ? "text-slate-700" : "text-amber-700"}>
                  {t("Coordonnées client valides", "معلومات الكليان كاملة")}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {isDeviceValid ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                )}
                <span className={isDeviceValid ? "text-slate-700" : "text-amber-700"}>
                  {t("Marque & modèle saisis", "الماركة والموديل")}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {isIssueValid ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                )}
                <span className={isIssueValid ? "text-slate-700" : "text-amber-700"}>
                  {t("Panne déclarée décrite", "شنو قال ليك الكليان")}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2 space-y-2">
            <Button
              type="submit"
              disabled={!isFormComplete}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs h-10 shadow-sm"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              {t("Créer le dossier de réparation", "حلّ الدوسي")}
            </Button>

            <Button
              type="button"
              variant="outline"
              asChild
              className="w-full text-xs h-9 border-slate-200"
            >
              <Link href="/repairs">{t("Annuler", "خرج")}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
