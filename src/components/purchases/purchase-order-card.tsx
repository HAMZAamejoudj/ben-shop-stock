"use client";

import * as React from "react";
import {
  Clock,
  PackageCheck,
  AlertTriangle,
  Ban,
  FileText,
  Banknote,
  Pencil,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { getPurchaseTotals } from "@/lib/purchase-totals";
import {
  PURCHASE_STATUS_LABEL,
  type PurchaseOrder,
  type PurchaseStatus,
} from "@/types/purchases";

const STATUS_STYLE: Record<
  PurchaseStatus,
  { chip: string; accent: string; icon: typeof Clock }
> = {
  draft: {
    chip: "bg-slate-100 text-slate-700 border-slate-300",
    accent: "bg-slate-400",
    icon: FileText,
  },
  ordered: {
    chip: "bg-blue-100 text-blue-800 border-blue-300",
    accent: "bg-blue-500",
    icon: Clock,
  },
  partial: {
    chip: "bg-amber-100 text-amber-800 border-amber-300",
    accent: "bg-amber-500",
    icon: AlertTriangle,
  },
  received: {
    chip: "bg-emerald-100 text-emerald-800 border-emerald-300",
    accent: "bg-emerald-500",
    icon: PackageCheck,
  },
  cancelled: {
    chip: "bg-rose-100 text-rose-800 border-rose-300",
    accent: "bg-rose-400",
    icon: Ban,
  },
};

function formatDate(iso?: string, isDarija?: boolean): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(
    isDarija ? "ar-MA-u-nu-latn" : "fr-FR",
    { day: "2-digit", month: "short", year: "numeric" }
  );
}

/** Whole days late, counted from the promised date. */
export function daysLate(order: PurchaseOrder, todayISO: string): number {
  if (!order.expectedDate) return 0;
  if (order.status === "received" || order.status === "cancelled") return 0;

  const expected = new Date(order.expectedDate).getTime();
  const today = new Date(todayISO).getTime();
  const diff = Math.floor((today - expected) / 86400000);
  return diff > 0 ? diff : 0;
}

export function OrderCard({
  order,
  late,
  onView,
  onReceive,
  onPay,
  onEdit,
  onDelete,
}: {
  order: PurchaseOrder;
  late: number;
  onView: () => void;
  onReceive: () => void;
  onPay: () => void;
  onEdit: () => void;
  onCancel?: () => void;
  onDelete: () => void;
}) {
  const { t, isDarija } = useLocale();
  const totals = getPurchaseTotals(order);
  const style = STATUS_STYLE[order.status];
  const StatusIcon = style.icon;

  const canReceive = order.status === "ordered" || order.status === "partial";
  const canPay = order.status !== "cancelled" && totals.remaining > 0;

  return (
    <article
      onClick={onView}
      className="relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white p-4 ps-5 shadow-xs transition-all hover:border-[#155DFC]/50 hover:shadow-md dark:border-[#1A2E54] dark:bg-[#0B1528]"
    >
      <span className={cn("absolute inset-y-0 start-0 w-1.5", style.accent)} />

      <div className="space-y-3">
        {/* Header: Supplier + Reference + Status */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2
              dir="auto"
              className="truncate text-base font-bold text-[#111B35] dark:text-white"
              title={order.supplierName}
            >
              {order.supplierName}
            </h2>
            <p className="mt-0.5 font-mono text-xs text-slate-500">
              {order.reference}
            </p>
          </div>

          <div className="text-end shrink-0">
            <p className="text-lg font-extrabold tabular-nums whitespace-nowrap text-[#111B35] dark:text-white">
              {formatCurrency(totals.totalTTC, { showDecimals: false })}
            </p>
            <p className="text-[11px] text-slate-400">
              {order.lines.length}{" "}
              {t(
                order.lines.length > 1 ? "articles" : "article",
                order.lines.length > 1 ? "سّلع" : "سلعة"
              )}
            </p>
          </div>
        </div>

        {/* Status & Late Badges */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-bold",
              style.chip
            )}
          >
            <StatusIcon className="h-3 w-3" />
            {PURCHASE_STATUS_LABEL[order.status]}
          </span>
          {late > 0 && (
            <span className="rounded-lg bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white">
              {t(`${late}j retard`, `متأخر ${late} ي`)}
            </span>
          )}
        </div>

        {/* Delivery progress */}
        <div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-300">
              {t(
                `Reçu ${totals.quantityReceived}/${totals.quantityOrdered}`,
                `وصلو ${totals.quantityReceived}/${totals.quantityOrdered}`
              )}
            </span>
            <span className="font-semibold tabular-nums text-slate-500">
              {totals.receivedPercent} %
            </span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                totals.receivedPercent >= 100 ? "bg-emerald-500" : "bg-blue-500"
              )}
              style={{ width: `${Math.min(100, totals.receivedPercent)}%` }}
            />
          </div>
        </div>

        {/* Compact Facts */}
        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800">
          <span className="text-slate-500">
            {formatDate(order.receivedDate ?? order.expectedDate ?? order.orderDate, isDarija)}
          </span>
          <span
            className={cn(
              "font-bold tabular-nums",
              totals.remaining > 0 ? "text-rose-700" : "text-emerald-700"
            )}
          >
            {totals.remaining > 0
              ? `${t("Reste", "باقي")} ${formatCurrency(totals.remaining, { showDecimals: false })}`
              : t("Soldée", "خلّصتي")}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div
        className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        {canReceive && (
          <Button
            size="sm"
            onClick={onReceive}
            className="h-9 flex-1 gap-1.5 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <PackageCheck className="h-3.5 w-3.5" />
            {t("Reçu", "وصلات")}
          </Button>
        )}
        {canPay && (
          <Button
            size="sm"
            variant="outline"
            onClick={onPay}
            className="h-9 flex-1 gap-1.5 rounded-xl text-xs font-semibold"
          >
            <Banknote className="h-3.5 w-3.5" />
            {t("Payer", "خلّص")}
          </Button>
        )}
        <Button
          size="icon"
          variant="outline"
          onClick={onEdit}
          title={t("Modifier", "بدّل")}
          aria-label={t("Modifier", "بدّل")}
          className="h-9 w-9 shrink-0 rounded-xl"
        >
          <Pencil className="h-3.5 w-3.5 text-slate-600" />
        </Button>
        <Button
          size="icon"
          variant="outline"
          onClick={onDelete}
          title={t("Supprimer", "مسح")}
          aria-label={t("Supprimer", "مسح")}
          className="h-9 w-9 shrink-0 rounded-xl text-rose-600 hover:bg-rose-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </article>
  );
}
