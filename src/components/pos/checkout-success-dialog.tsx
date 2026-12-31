"use client";

import Link from "next/link";
import {
  CheckCircle2,
  Printer,
  FileText,
  RotateCcw,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import { formatDateTimeAr } from "@/lib/stock-display";
import { useLocale } from "@/lib/i18n";
import type { Sale } from "@/types/sales";

interface CheckoutSuccessDialogProps {
  sale: Sale | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNewSale: () => void;
}

export function CheckoutSuccessDialog({
  sale,
  open,
  onOpenChange,
  onNewSale,
}: CheckoutSuccessDialogProps) {
  const { t } = useLocale();
  if (!sale) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md text-center p-6">
        <DialogHeader className="items-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-2 ring-8 ring-emerald-50">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <DialogTitle className="text-xl font-bold text-slate-900">
            {t("Vente validée avec succès !", "البيعة سالات.")}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            {t(
              "Stock magasin mis à jour et ticket de caisse généré.",
              "الستوك تنقّص أوطوماتيك، والتشيكي واجد."
            )}
          </DialogDescription>
        </DialogHeader>

        {/* Transaction Summary Card */}
        <div className="my-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs space-y-2.5 text-left">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
            <span className="text-slate-500">{t("N° Ticket de caisse :", "رقم التشيكي:")}</span>
            <span className="font-mono font-bold text-slate-900">
              {sale.receiptNumber}
            </span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
            <span className="text-slate-500">{t("Date & Heure :", "النهار والساعة:")}</span>
            <span className="font-medium text-slate-700">
              {t(formatDateTime(sale.createdAt), formatDateTimeAr(sale.createdAt))}
            </span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
            <span className="text-slate-500">{t("Client :", "الكليان:")}</span>
            <span className="font-semibold text-slate-800">
              {sale.customer.name}
            </span>
          </div>

          <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
            <span className="text-slate-500">{t("Mode de règlement :", "كيفاش خلّص:")}</span>
            <Badge variant="outline" className="text-[11px] bg-white font-medium">
              {sale.payment.methodLabel}
            </Badge>
          </div>

          <div className="flex items-center justify-between pt-1 text-sm font-bold">
            <span className="text-slate-700">{t("Total encaissé :", "اللي خديتي:")}</span>
            <span className="text-emerald-600 text-base">
              {formatCurrency(sale.totalTTC)}
            </span>
          </div>

          {sale.payment.method === "cash" &&
            sale.payment.changeGiven !== undefined &&
            sale.payment.changeGiven > 0 && (
              <div className="flex items-center justify-between pt-1 border-t border-slate-200 text-xs font-semibold text-blue-700">
                <span>{t("Monnaie rendue au client :", "الصرف اللي رديتي ليه:")}</span>
                <span>{formatCurrency(sale.payment.changeGiven)}</span>
              </div>
            )}
        </div>

        {/* Action Buttons */}
        <DialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
          <Button
            asChild
            className="w-full h-11 gap-2 bg-[#155DFC] hover:bg-blue-700 text-white font-semibold text-sm shadow-md shadow-blue-500/20"
          >
            <Link href={`/sales/${sale.id}/receipt`}>
              <Printer className="h-4 w-4" />
              <span>{t("Imprimer le ticket thermique", "طبع التشيكي")}</span>
            </Link>
          </Button>

          <div className="grid grid-cols-2 gap-2 w-full pt-1">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 text-xs border-slate-200 text-slate-700"
            >
              <Link href={`/sales/${sale.id}`}>
                <FileText className="h-3.5 w-3.5" />
                <span>{t("Voir la vente", "شوف البيعة")}</span>
              </Link>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onNewSale}
              className="h-9 gap-1.5 text-xs border-slate-200 text-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t("Nouvelle vente", "بيعة جديدة")}</span>
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
