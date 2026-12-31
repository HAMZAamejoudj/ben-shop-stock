"use client";

import * as React from "react";
import Link from "next/link";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  X,
  Receipt,
  Printer,
  User,
  Phone,
  Mail,
  CreditCard,
  Banknote,
  Building,
  CheckCircle2,
  Package,
  Calendar,
  Store,
  ShieldCheck,
  ExternalLink,
  Boxes,
  Pencil,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useInventoryStore } from "@/stores/inventory-store";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import { formatDateTimeAr, formatWarrantyAr } from "@/lib/stock-display";
import { useLocale } from "@/lib/i18n";
import type { Sale } from "@/types/sales";

interface SaleDetailDrawerProps {
  sale: Sale | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit?: (sale: Sale) => void;
  onDelete?: (sale: Sale) => void;
}

export function SaleDetailDrawer({
  sale,
  open,
  onOpenChange,
  onEdit,
  onDelete,
}: SaleDetailDrawerProps) {
  const { t, isDarija } = useLocale();
  const movements = useInventoryStore((state) => state.movements);

  const saleMovements = React.useMemo(() => {
    if (!sale) return [];
    return movements.filter(
      (m) =>
        m.reference === sale.receiptNumber ||
        m.reference === sale.id ||
        m.id.includes(sale.id)
    );
  }, [movements, sale]);

  if (!sale) return null;

  const getPaymentIcon = () => {
    switch (sale.payment.method) {
      case "card":
        return <CreditCard className="h-4 w-4 text-blue-600" />;
      case "cash":
        return <Banknote className="h-4 w-4 text-emerald-600" />;
      case "transfer":
        return <Building className="h-4 w-4 text-purple-600" />;
    }
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          dir="ltr"
          className="fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right duration-200"
        >
          {/* Sticky Header */}
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-5 py-4 shrink-0">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Receipt className="h-5 w-5 text-[#155DFC] shrink-0" />
                <DialogPrimitive.Title className="font-mono text-lg font-extrabold text-[#111B35]">
                  {sale.receiptNumber}
                </DialogPrimitive.Title>
                <Badge
                  variant="outline"
                  className="border-emerald-200 bg-emerald-50 text-emerald-700 text-[11px] font-semibold gap-1"
                >
                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                  {t("Payé", "تخلّص")}
                </Badge>
              </div>
              <DialogPrimitive.Description className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span className="font-mono">{sale.id}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {isDarija ? formatDateTimeAr(sale.createdAt) : formatDateTime(sale.createdAt)}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Store className="h-3.5 w-3.5" />
                  {sale.store}
                </span>
              </DialogPrimitive.Description>
            </div>

            <DialogPrimitive.Close
              className="rounded-xl p-2 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 transition-colors cursor-pointer"
              aria-label={t("Fermer", "سد")}
            >
              <X className="h-5 w-5" />
            </DialogPrimitive.Close>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Customer Card */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <User className="h-3.5 w-3.5" />
                <span>{t("Client", "الكليان")}</span>
              </div>
              <p className="mt-1.5 text-base font-bold text-[#111B35]" dir="auto">
                {sale.customer.name}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                {sale.customer.phone && (
                  <span className="inline-flex items-center gap-1.5 font-mono">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {sale.customer.phone}
                  </span>
                )}
                {sale.customer.email && (
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    {sale.customer.email}
                  </span>
                )}
              </div>
            </div>

            {/* Items List */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#111B35]">
                  <Package className="h-4 w-4 text-[#155DFC]" />
                  {t(
                    `Articles vendus (${sale.items.length})`,
                    `السلعة اللي تباعات (${sale.items.length})`
                  )}
                </h3>
                <span className="text-xs text-slate-500">
                  {t("TVA 20% incluse", "الضريبة 20% داخلة")}
                </span>
              </div>

              <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
                {sale.items.map((item, idx) => (
                  <div
                    key={`${item.productId}-${idx}`}
                    className="flex items-start justify-between gap-3 p-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900" dir="auto">
                        {item.name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono">{item.sku}</span>
                        <span>•</span>
                        <span className="tabular-nums">
                          {item.quantity} × {formatCurrency(item.unitPriceTTC)}
                        </span>
                        {item.discountAmount > 0 && (
                          <span className="font-semibold text-rose-600 tabular-nums">
                            (-{formatCurrency(item.discountAmount)})
                          </span>
                        )}
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {item.serialNumber && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-800">
                            <ShieldCheck className="h-3 w-3" />
                            IMEI/SN: {item.serialNumber}
                          </span>
                        )}
                        {item.warranty && (
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                            {t("Garantie", "الݣارانتي")}:{" "}
                            {isDarija ? formatWarrantyAr(item.warranty) : item.warranty}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-sm font-bold tabular-nums text-slate-900">
                        {formatCurrency(item.totalTTC)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment & Totals */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  {getPaymentIcon()}
                  <span>{sale.payment.methodLabel}</span>
                </div>
                <div className="text-right text-xs text-slate-500">
                  <span>{t("Caissier", "الكيصيي")}: </span>
                  <strong className="text-slate-700">{sale.cashier}</strong>
                  {sale.payment.reference && (
                    <div className="font-mono text-[11px] text-slate-400">
                      {sale.payment.reference}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1.5 text-sm">
                {sale.totalVAT > 0 && (
                  <>
                    <div className="flex justify-between text-slate-600">
                      <span>{t("Total HT", "المجموع بلا ضريبة")}</span>
                      <span className="tabular-nums font-medium">
                        {formatCurrency(sale.subtotalHT)}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>{t("TVA", "الضريبة")}</span>
                      <span className="tabular-nums font-medium">
                        {formatCurrency(sale.totalVAT)}
                      </span>
                    </div>
                  </>
                )}
                {sale.discountAmount > 0 && (
                  <div className="flex justify-between text-rose-600 font-medium">
                    <span>{t("Remise accordée", "الريميز")}</span>
                    <span className="tabular-nums">
                      -{formatCurrency(sale.discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-100 pt-2.5 text-base font-extrabold text-[#111B35]">
                  <span>{t("Total encaissé TTC", "اللي تخلّص كامل")}</span>
                  <span className="tabular-nums text-[#155DFC]">
                    {formatCurrency(sale.totalTTC)}
                  </span>
                </div>
              </div>
            </div>

            {/* Linked Stock Movements */}
            {saleMovements.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <Boxes className="h-4 w-4 text-emerald-600" />
                  <span>{t("Impact sur le stock", "حركة الستوك")}</span>
                </div>
                {saleMovements.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between text-xs text-slate-600"
                  >
                    <span className="truncate">{m.productName}</span>
                    <span className="font-mono font-bold text-rose-600 tabular-nums shrink-0 ml-2">
                      {m.quantityDelta}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sticky Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/80 px-5 py-3.5 shrink-0">
            {onEdit && (
              <Button
                type="button"
                variant="outline"
                onClick={() => onEdit(sale)}
                className="h-10 gap-1.5 rounded-xl text-xs sm:text-sm font-semibold"
              >
                <Pencil className="h-4 w-4 text-amber-600" />
                {t("Modifier", "بدّل")}
              </Button>
            )}

            {onDelete && (
              <Button
                type="button"
                variant="outline"
                onClick={() => onDelete(sale)}
                className="h-10 gap-1.5 rounded-xl text-xs sm:text-sm font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700"
              >
                <Trash2 className="h-4 w-4" />
                {t("Supprimer", "مسح")}
              </Button>
            )}

            <Button
              asChild
              variant="outline"
              className="h-10 gap-1.5 rounded-xl text-xs sm:text-sm font-semibold"
            >
              <Link href={`/sales/${sale.id}`}>
                <ExternalLink className="h-4 w-4" />
                {t("Page complète", "الدوسي كامل")}
              </Link>
            </Button>

            <Button
              asChild
              className="h-10 flex-1 gap-2 rounded-xl bg-[#155DFC] text-xs sm:text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Link href={`/sales/${sale.id}/receipt`}>
                <Printer className="h-4 w-4" />
                {t("Imprimer le ticket", "طبع التشيكي")}
              </Link>
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
