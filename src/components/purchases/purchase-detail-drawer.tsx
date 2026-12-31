"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  X,
  PackageCheck,
  Banknote,
  Pencil,
  Trash2,
  Ban,
  Calendar,
  FileText,
  Receipt,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { getPurchaseTotals } from "@/lib/purchase-totals";
import {
  PURCHASE_STATUS_LABEL,
  type PurchaseOrder,
} from "@/types/purchases";

interface PurchaseDetailDrawerProps {
  order: PurchaseOrder | null;
  late: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReceive: (order: PurchaseOrder) => void;
  onPay: (order: PurchaseOrder) => void;
  onEdit: (order: PurchaseOrder) => void;
  onCancel: (order: PurchaseOrder) => void;
  onDelete: (order: PurchaseOrder) => void;
}

function formatDate(iso?: string, isDarija?: boolean): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(
    isDarija ? "ar-MA-u-nu-latn" : "fr-FR",
    { day: "2-digit", month: "short", year: "numeric" }
  );
}

export function PurchaseDetailDrawer({
  order,
  late,
  open,
  onOpenChange,
  onReceive,
  onPay,
  onEdit,
  onCancel,
  onDelete,
}: PurchaseDetailDrawerProps) {
  const { t, isDarija } = useLocale();
  if (!order) return null;

  const totals = getPurchaseTotals(order);
  const canReceive = order.status === "ordered" || order.status === "partial";
  const canPay = order.status !== "cancelled" && totals.remaining > 0;
  const canCancel = totals.quantityReceived === 0 && order.status !== "cancelled";

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          dir="ltr"
          className="fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right duration-200 dark:border-[#1A2E54] dark:bg-[#0B1528]"
        >
          {/* Sticky Header */}
          <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-5 py-4 dark:border-[#1A2E54] dark:bg-[#0F1E38]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <DialogPrimitive.Title className="text-lg font-extrabold text-[#111B35] dark:text-white">
                  {order.supplierName}
                </DialogPrimitive.Title>
                <Badge variant="outline" className="text-xs font-semibold">
                  {PURCHASE_STATUS_LABEL[order.status]}
                </Badge>
                {late > 0 && (
                  <Badge className="bg-rose-600 text-white hover:bg-rose-600">
                    {t(`Retard ${late}j`, `متأخر ${late} ي`)}
                  </Badge>
                )}
              </div>
              <DialogPrimitive.Description className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-slate-500">
                <span>{order.reference}</span>
                {order.invoiceNumber && (
                  <>
                    <span>•</span>
                    <span>
                      {t("Facture", "الفاكتورة")}: {order.invoiceNumber}
                    </span>
                  </>
                )}
              </DialogPrimitive.Description>
            </div>

            <DialogPrimitive.Close
              className="cursor-pointer rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700"
              aria-label={t("Fermer", "سد")}
            >
              <X className="h-5 w-5" />
            </DialogPrimitive.Close>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
            {/* Totals */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <p className="text-xs text-slate-500">{t("Total TTC", "المجموع")}</p>
                <p className="mt-0.5 text-lg font-extrabold tabular-nums text-[#111B35] dark:text-white">
                  {formatCurrency(totals.totalTTC, { showDecimals: false })}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                <p className="text-xs text-slate-500">{t("Payé", "اللي خلّصتي")}</p>
                <p className="mt-0.5 text-lg font-bold tabular-nums text-emerald-700">
                  {formatCurrency(totals.totalPaid, { showDecimals: false })}
                </p>
              </div>
              <div className="col-span-2 rounded-xl bg-slate-50 p-3 sm:col-span-1 dark:bg-slate-800/60">
                <p className="text-xs text-slate-500">{t("Reste", "الباقي")}</p>
                <p
                  className={cn(
                    "mt-0.5 text-lg font-extrabold tabular-nums",
                    totals.remaining > 0 ? "text-rose-700" : "text-emerald-700"
                  )}
                >
                  {totals.remaining > 0
                    ? formatCurrency(totals.remaining, { showDecimals: false })
                    : t("Soldée", "خلّصتي كلشي")}
                </p>
              </div>
            </div>

            {/* Progress + Dates */}
            <div className="rounded-2xl border border-slate-200 p-4 space-y-3 dark:border-slate-800">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {t(
                    `Reçu ${totals.quantityReceived} / ${totals.quantityOrdered} articles`,
                    `وصلو ${totals.quantityReceived} من ${totals.quantityOrdered}`
                  )}
                </span>
                <span className="tabular-nums font-bold text-[#155DFC]">
                  {totals.receivedPercent} %
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    totals.receivedPercent >= 100 ? "bg-emerald-500" : "bg-blue-500"
                  )}
                  style={{ width: `${Math.min(100, totals.receivedPercent)}%` }}
                />
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>
                    {t("Commandé :", "كوماندّيتي:")}{" "}
                    <strong>{formatDate(order.orderDate, isDarija)}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>
                    {order.receivedDate
                      ? t("Reçu :", "وصل:")
                      : t("Prévu :", "غادي يوصل:")}{" "}
                    <strong>
                      {formatDate(order.receivedDate ?? order.expectedDate, isDarija)}
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Order Lines */}
            <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Receipt className="h-4 w-4 text-[#155DFC]" />
                {t("Articles commandés", "السلعة اللي ف الكوموند")}
              </div>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {order.lines.map((line) => {
                  const rem = line.quantityOrdered - line.quantityReceived;
                  return (
                    <li key={line.id} className="flex items-start justify-between gap-3 py-2.5 text-sm">
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 font-semibold text-[#111B35] dark:text-slate-100">
                          {isDarija ? (
                            <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          )}
                          <span className="truncate">{line.productName}</span>
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-slate-400">
                          {line.sku}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                          {line.quantityReceived}/{line.quantityOrdered} ×{" "}
                          {formatCurrency(line.unitCost, { showDecimals: false })}
                        </p>
                        {rem > 0 && order.status !== "cancelled" && (
                          <p className="text-xs font-semibold text-amber-700">
                            {t(`Reste ${rem}`, `باقي ${rem}`)}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Payments History */}
            {order.payments.length > 0 && (
              <div className="rounded-2xl border border-slate-200 p-4 space-y-2 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <Banknote className="h-4 w-4 text-emerald-600" />
                  {t("Paiements enregistrés", "الخلاصات اللي تسجلو")}
                </div>
                <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
                  {order.payments.map((p) => (
                    <li key={p.id} className="flex items-center justify-between py-2">
                      <div>
                        <p className="font-medium text-slate-800 dark:text-slate-200">
                          {formatDate(p.date, isDarija)}
                        </p>
                        {p.reference && (
                          <p className="font-mono text-xs text-slate-400">{p.reference}</p>
                        )}
                      </div>
                      <span className="font-bold tabular-nums text-emerald-700">
                        {formatCurrency(p.amount, { showDecimals: false })}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Notes */}
            {order.notes && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-1 dark:border-slate-800 dark:bg-slate-900/40">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <FileText className="h-3.5 w-3.5" />
                  {t("Notes", "ملاحظات")}
                </div>
                <p dir="auto" className="text-sm text-slate-700 dark:text-slate-300">
                  {order.notes}
                </p>
              </div>
            )}
          </div>

          {/* Sticky Footer */}
          <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-slate-200 bg-slate-50/80 px-5 py-3.5 dark:border-[#1A2E54] dark:bg-[#0F1E38]">
            {canReceive && (
              <Button
                type="button"
                onClick={() => onReceive(order)}
                className="h-10 flex-1 gap-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
              >
                <PackageCheck className="h-4 w-4" />
                {t("Réceptionner", "السلعة وصلات")}
              </Button>
            )}
            {canPay && (
              <Button
                type="button"
                variant="outline"
                onClick={() => onPay(order)}
                className="h-10 gap-1.5 rounded-xl"
              >
                <Banknote className="h-4 w-4" />
                {t("Payer", "خلّص")}
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={() => onEdit(order)}
              className="h-10 gap-1.5 rounded-xl"
            >
              <Pencil className="h-4 w-4 text-slate-600" />
              {t("Modifier", "بدّل")}
            </Button>
            {canCancel && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => onCancel(order)}
                className="h-10 gap-1.5 rounded-xl text-slate-500 hover:text-rose-600"
              >
                <Ban className="h-4 w-4" />
                {t("Annuler", "لغي")}
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={() => onDelete(order)}
              className="h-10 gap-1.5 rounded-xl text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
              {t("Supprimer", "مسح")}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
