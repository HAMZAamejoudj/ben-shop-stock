"use client";

import {
  FileCheck2,
  AlertCircle,
  CheckCircle2,
  PackageCheck,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";

interface ReceiptSummarySidebarProps {
  supplier: string;
  reference: string;
  location: string;
  linesCount: number;
  totalUnits: number;
  totalValueHT: number;
  incompleteSerialCount: number;
  isSubmitting: boolean;
  onSubmit: () => void;
}

export function ReceiptSummarySidebar({
  supplier,
  reference,
  location,
  linesCount,
  totalUnits,
  totalValueHT,
  incompleteSerialCount,
  isSubmitting,
  onSubmit,
}: ReceiptSummarySidebarProps) {
  const { t } = useLocale();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5 sticky top-20">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <FileCheck2 className="h-4 w-4 text-emerald-600" />
          <h3 className="font-semibold text-slate-900 text-sm">
            {t("Récapitulatif de la réception", "ملخص السلعة الداخلة")}
          </h3>
        </div>

        {/* Key numbers */}
        <div className="space-y-3 text-sm">
          <div className="flex items-center justify-between py-1 border-b border-slate-100 text-xs">
            <span className="text-slate-500">{t("Fournisseur :", "الفورنيسور:")}</span>
            <span className="font-semibold text-slate-800 truncate max-w-[170px]">
              {supplier}
            </span>
          </div>

          <div className="flex items-center justify-between py-1 border-b border-slate-100 text-xs">
            <span className="text-slate-500">{t("Référence BL :", "رقم البون:")}</span>
            <span className="font-mono font-semibold text-slate-800">{reference}</span>
          </div>

          <div className="flex items-center justify-between py-1 border-b border-slate-100 text-xs">
            <span className="text-slate-500">{t("Destination :", "فين:")}</span>
            <span className="font-medium text-slate-800 truncate max-w-[170px]">
              {location}
            </span>
          </div>

          <div className="flex items-center justify-between py-1 border-b border-slate-100 text-xs">
            <span className="text-slate-500">{t("Nombre de références :", "شحال من سلعة:")}</span>
            <span className="font-bold text-slate-800">{linesCount}</span>
          </div>

          <div className="flex items-center justify-between py-1 border-b border-slate-100">
            <span className="text-slate-600 font-medium">
              {t("Total articles reçus :", "مجموع الوحدات:")}
            </span>
            <span className="text-base font-bold text-slate-900">
              {totalUnits} {t("unités", "وحدة")}
            </span>
          </div>

          <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
            <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
              {t("Valeur totale de l'arrivage (HT)", "شحال سوات هاد السلعة")}
            </span>
            <p className="text-2xl font-bold text-emerald-600 mt-1">
              {formatCurrency(totalValueHT)}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {t("TVA applicable selon réglementation marocaine", "بلا ضريبة")}
            </p>
          </div>
        </div>

        {/* Status checklist */}
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{t("Fournisseur et document renseignés", "الفورنيسور ورقم البون")}</span>
          </div>

          <div className="flex items-center gap-2 text-slate-700">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{t(`Lignes de produits vérifiées (${linesCount})`, `السلع تشيكاو (${linesCount})`)}</span>
          </div>

          <div className="flex items-center gap-2 text-slate-700">
            {incompleteSerialCount === 0 ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
            )}
            <span
              className={
                incompleteSerialCount > 0
                  ? "text-amber-800 font-medium"
                  : "text-slate-700"
              }
            >
              {incompleteSerialCount === 0
                ? t("Tous les numéros de série sont complets", "كاع رقام السيري كاملين")
                : t(
                    `${incompleteSerialCount} article(s) en attente de numéros`,
                    `${incompleteSerialCount} ديال السلع باقي خاصهم رقام`
                  )}
            </span>
          </div>
        </div>

        {/* Validation Action */}
        <div className="pt-2">
          <Button
            type="button"
            onClick={onSubmit}
            disabled={isSubmitting || linesCount === 0 || incompleteSerialCount > 0}
            className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md shadow-emerald-900/10 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("Traitement en cours...", "كنخدمو...")}
              </>
            ) : (
              t("Valider et intégrer au stock", "صادق ودخّلها للستوك")
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

interface ReceiptConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reference: string;
  supplier: string;
  totalUnits: number;
  totalValueHT: number;
  isSubmitting: boolean;
  onConfirm: () => void;
}

export function ReceiptConfirmDialog({
  open,
  onOpenChange,
  reference,
  supplier,
  totalUnits,
  totalValueHT,
  isSubmitting,
  onConfirm,
}: ReceiptConfirmDialogProps) {
  const { t } = useLocale();

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-2 text-emerald-600">
            <PackageCheck className="h-5 w-5" />
            <AlertDialogTitle>
              {t("Confirmer la réception de marchandise", "واش بصح وصلات السلعة؟")}
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="space-y-2 text-xs text-slate-600">
            <p>
              Vous êtes sur le point d&apos;enregistrer la réception <strong>{reference}</strong> de{" "}
              <strong>{supplier}</strong> pour un total de <strong>{totalUnits} article(s)</strong> d&apos;une valeur de{" "}
              <strong>{formatCurrency(totalValueHT)} HT</strong>.
            </p>
            <p>
              {t(
                "Ces articles seront immédiatement ajoutés au stock actif de vos magasins et répercutés dans les fiches produits.",
                "هاد السلعة غادي تزيد ف الستوك دابا نيشان، وغادي تبان ف الكاطالوݣ."
              )}
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isSubmitting}>
            {t("Annuler", "بلاتي")}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isSubmitting}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {t("Confirmer et mettre à jour le stock", "إيه، دخّلها للستوك")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
