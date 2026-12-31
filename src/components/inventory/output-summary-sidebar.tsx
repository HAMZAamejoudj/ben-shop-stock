"use client";

import { MinusCircle, FileText, Loader2, ShieldAlert } from "lucide-react";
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
import { EXIT_REASON_LABEL, type ExitReason } from "@/types/inventory";
import type { Product } from "@/types/product";

interface OutputSummarySidebarProps {
  currentStock: number;
  numQuantity: number;
  remainingStock: number;
  financialCost: number;
  isStockInsufficient: boolean;
  isInvalidQuantity: boolean;
  isSubmitting: boolean;
  hasProduct: boolean;
  reason: ExitReason;
  reference: string;
}

export function OutputSummarySidebar({
  currentStock,
  numQuantity,
  remainingStock,
  financialCost,
  isStockInsufficient,
  isInvalidQuantity,
  isSubmitting,
  hasProduct,
  reason,
  reference,
}: OutputSummarySidebarProps) {
  const { t } = useLocale();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5 sticky top-20">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <FileText className="h-4 w-4 text-rose-600" />
          <h3 className="font-semibold text-slate-900 text-sm">
            {t("Synthèse de la sortie", "الملخص")}
          </h3>
        </div>

        {/* 3-Box Calculation Preview */}
        <div
          className={`rounded-xl border p-3 text-center transition-colors ${
            isStockInsufficient
              ? "bg-rose-50 border-rose-300"
              : "bg-slate-50 border-slate-200"
          }`}
        >
          <div className="grid grid-cols-3 items-center gap-2">
            <div>
              <span className="text-[11px] text-slate-500 font-medium">
                {t("Actuel", "دابا")}
              </span>
              <p className="text-lg font-bold text-slate-800">{currentStock}</p>
            </div>
            <div>
              <span className="text-[11px] text-rose-600 font-medium">
                {t("Déduction", "غادي يحيّد")}
              </span>
              <p className="text-lg font-bold text-rose-600">-{numQuantity}</p>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 font-medium">
                {t("Restant", "غادي يبقى")}
              </span>
              <p
                className={`text-lg font-bold ${
                  isStockInsufficient
                    ? "text-rose-600 underline"
                    : remainingStock === 0
                    ? "text-amber-600"
                    : "text-slate-900"
                }`}
              >
                {remainingStock}
              </p>
            </div>
          </div>

          {financialCost > 0 && (
            <div className="mt-3 border-t border-slate-200/80 pt-2 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                {t("Valeur sortie (HT) :", "شحال ديال الفلوس خارجة:")}
              </span>
              <span className="font-bold text-slate-900">
                {formatCurrency(financialCost)}
              </span>
            </div>
          )}
        </div>

        {/* Negative Stock Warning Banner */}
        {isStockInsufficient && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
            <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
            <div>
              <p className="font-bold">{t("Stock insuffisant", "ما كافيش ف الستوك")}</p>
              <p className="mt-0.5 text-rose-700">
                {t(
                  `La quantité demandée (${numQuantity}) est supérieure au stock disponible (${currentStock}). Le système interdit tout stock négatif.`,
                  `بغيتي تحيّد ${numQuantity} وما عندك غير ${currentStock}. التطبيق ما يخليكش تهبط تحت صفر.`
                )}
              </p>
            </div>
          </div>
        )}

        {/* Operation details */}
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500">{t("Opérateur :", "شكون دارها:")}</span>
            <span className="font-semibold text-slate-800">Yassine B.</span>
          </div>

          <div className="flex items-center justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500">{t("Motif :", "علاش:")}</span>
            <span className="font-semibold text-slate-800 text-right truncate max-w-[170px]">
              {t(reason, EXIT_REASON_LABEL[reason])}
            </span>
          </div>

          <div className="flex items-center justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500">{t("Réf. Bon de sortie :", "رقم البون:")}</span>
            <span className="font-mono font-medium text-slate-800">
              {reference}
            </span>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <Button
            type="submit"
            disabled={
              isSubmitting ||
              !hasProduct ||
              isStockInsufficient ||
              isInvalidQuantity ||
              currentStock === 0
            }
            className="w-full h-11 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm shadow-md shadow-rose-900/10 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("Traitement...", "كنخدمو...")}
              </>
            ) : (
              t("Confirmer et valider la sortie", "حيّدها من الستوك")
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

interface OutputConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedProduct: Product | undefined;
  numQuantity: number;
  reason: ExitReason;
  currentStock: number;
  remainingStock: number;
  isSubmitting: boolean;
  onConfirm: () => void;
}

export function OutputConfirmDialog({
  open,
  onOpenChange,
  selectedProduct,
  numQuantity,
  reason,
  currentStock,
  remainingStock,
  isSubmitting,
  onConfirm,
}: OutputConfirmDialogProps) {
  const { t } = useLocale();

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-2 text-rose-600">
            <MinusCircle className="h-5 w-5" />
            <AlertDialogTitle>
              {t("Confirmer la sortie de stock", "واش بصح بغيتي تحيّدها؟")}
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="space-y-2 text-xs text-slate-600">
            <p>
              {t(
                <>
                  Vous confirmez le retrait manuel de <strong>{numQuantity} unité(s)</strong> de{" "}
                  <strong>{selectedProduct?.name}</strong> pour le motif &quot;{reason}&quot;.
                </>,
                <>
                  غادي تحيّد <strong>{numQuantity} وحدة</strong> من{" "}
                  <strong>{selectedProduct?.name}</strong> — السبب: &quot;{EXIT_REASON_LABEL[reason]}&quot;.
                </>
              )}
            </p>
            <p>
              {t(
                <>
                  Le stock magasin passera immédiatement de <strong>{currentStock}</strong> à{" "}
                  <strong>{remainingStock}</strong> unité(s). Cette opération sera tracée dans le journal d&apos;audit.
                </>,
                <>
                  الستوك غادي ينقص من <strong>{currentStock}</strong> ل{" "}
                  <strong>{remainingStock}</strong> وحدة. وهاد العملية غادي تتسجل ف كلشي اللي وقع.
                </>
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
            className="bg-rose-600 hover:bg-rose-700 text-white"
          >
            {t("Confirmer la sortie", "إيه، حيّدها")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
