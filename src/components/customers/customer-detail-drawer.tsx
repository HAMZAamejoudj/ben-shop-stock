"use client";

import * as React from "react";
import Link from "next/link";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  X,
  User,
  Building2,
  Phone,
  Mail,
  MapPin,
  Pencil,
  Trash2,
  ShoppingBag,
  Wrench,
  Receipt,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/shared/whatsapp-icon";
import { usePosStore } from "@/stores/pos-store";
import { useRepairsStore } from "@/stores/repairs-store";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { getStatusLabel } from "@/lib/repair-display";
import { samePhone, waLink } from "@/lib/contact";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Customer } from "@/types/sales";

interface CustomerDetailDrawerProps {
  customer: Customer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
}

export function CustomerDetailDrawer({
  customer,
  open,
  onOpenChange,
  onEdit,
  onDelete,
}: CustomerDetailDrawerProps) {
  const { t, locale } = useLocale();
  const sales = usePosStore((s) => s.sales);
  const repairs = useRepairsStore((s) => s.repairs);

  const customerSales = React.useMemo(() => {
    if (!customer) return [];
    return sales.filter(
      (sale) =>
        sale.customer.id === customer.id ||
        (!sale.customer.id && samePhone(sale.customer.phone, customer.phone))
    );
  }, [sales, customer]);

  const customerRepairs = React.useMemo(() => {
    if (!customer) return [];
    return repairs.filter(
      (repair) =>
        repair.customer.id === customer.id ||
        samePhone(repair.customer.phone, customer.phone)
    );
  }, [repairs, customer]);

  if (!customer) return null;

  const isCompany = customer.kind === "entreprise";
  const totalSpent = customerSales.reduce((sum, s) => sum + s.totalTTC, 0);
  const totalOwed = customerRepairs.reduce((sum, r) => sum + r.remainingBalance, 0);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          dir="ltr"
          className="fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right duration-200"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-5 py-4 shrink-0">
            <div className="flex min-w-0 items-start gap-3">
              <span
                className={cn(
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
                  isCompany
                    ? "bg-indigo-100 text-indigo-600"
                    : "bg-blue-50 text-[#155DFC]"
                )}
              >
                {isCompany ? (
                  <Building2 className="h-6 w-6" />
                ) : (
                  <User className="h-6 w-6" />
                )}
              </span>
              <div className="min-w-0">
                <DialogPrimitive.Title
                  dir="auto"
                  className="text-lg font-extrabold text-[#111B35] truncate"
                >
                  {customer.name}
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                  <span className="rounded-md bg-slate-200/70 px-2 py-0.5 font-semibold text-slate-700">
                    {isCompany
                      ? t("Entreprise", "شركة")
                      : t("Particulier", "كليان عادي")}
                  </span>
                  {totalOwed > 0 && (
                    <span className="rounded-md bg-rose-100 px-2 py-0.5 font-semibold text-rose-800 tabular-nums">
                      {t("Doit", "خاصو يخلّص")} {formatCurrency(totalOwed, { showDecimals: false })}
                    </span>
                  )}
                </DialogPrimitive.Description>
              </div>
            </div>

            <DialogPrimitive.Close
              className="rounded-xl p-2 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 transition-colors cursor-pointer"
              aria-label={t("Fermer", "سد")}
            >
              <X className="h-5 w-5" />
            </DialogPrimitive.Close>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Contact info */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 space-y-2 text-sm">
              <div className="flex items-center gap-2 text-slate-700">
                <Phone className="h-4 w-4 text-[#155DFC] shrink-0" />
                <a
                  href={`tel:${customer.phone.replace(/\s/g, "")}`}
                  className="font-mono font-semibold text-[#155DFC] hover:underline"
                >
                  {customer.phone}
                </a>
              </div>
              {customer.email && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                  <span className="truncate">{customer.email}</span>
                </div>
              )}
              {customer.city && (
                <div className="flex items-center gap-2 text-slate-600">
                  <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                  <span dir="auto">{customer.city}</span>
                </div>
              )}
              {customer.notes && (
                <p
                  dir="auto"
                  className="mt-2 border-t border-slate-200/70 pt-2 text-xs italic text-slate-500"
                >
                  {customer.notes}
                </p>
              )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                <p className="text-[11px] font-medium text-slate-500">
                  {t("Achats", "الشرايات")}
                </p>
                <p className="mt-1 text-xl font-extrabold tabular-nums text-[#111B35]">
                  {customerSales.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                <p className="text-[11px] font-medium text-slate-500">
                  {t("Total dépensé", "المجموع")}
                </p>
                <p className="mt-1 text-lg font-extrabold tabular-nums text-emerald-700">
                  {formatCurrency(totalSpent, { showDecimals: false })}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
                <p className="text-[11px] font-medium text-slate-500">
                  {t("Réparations", "الإصلاحات")}
                </p>
                <p className="mt-1 text-xl font-extrabold tabular-nums text-[#111B35]">
                  {customerRepairs.length}
                </p>
              </div>
            </div>

            {/* Recent Sales */}
            <div className="space-y-2">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#111B35]">
                <ShoppingBag className="h-4 w-4 text-[#155DFC]" />
                {t("Historique des achats", "سجل الشرايات")}
              </h3>
              {customerSales.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 py-4 text-center text-xs text-slate-400">
                  {t("Aucun achat enregistré", "مازال ما شرا والو")}
                </p>
              ) : (
                <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
                  {customerSales.map((sale) => (
                    <Link
                      key={sale.id}
                      href={`/sales/${sale.id}`}
                      className="flex items-center justify-between gap-3 p-3 hover:bg-slate-50 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 font-mono text-xs font-bold text-[#155DFC]">
                          <Receipt className="h-3.5 w-3.5" />
                          {sale.receiptNumber}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {formatDate(sale.createdAt, "short")} • {sale.totalQuantity}{" "}
                          {t("article(s)", "سلعة")}
                        </p>
                      </div>
                      <span className="font-bold text-sm tabular-nums text-slate-900 shrink-0">
                        {formatCurrency(sale.totalTTC)}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Repairs */}
            <div className="space-y-2">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#111B35]">
                <Wrench className="h-4 w-4 text-indigo-600" />
                {t("Réparations à l'atelier", "الإصلاحات ف لاتولي")}
              </h3>
              {customerRepairs.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 py-4 text-center text-xs text-slate-400">
                  {t("Aucune réparation", "ما عندو حتى إصلاح")}
                </p>
              ) : (
                <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
                  {customerRepairs.map((repair) => (
                    <Link
                      key={repair.id}
                      href={`/repairs/${repair.id}`}
                      className="flex items-center justify-between gap-3 p-3 hover:bg-slate-50 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-bold text-indigo-600">
                          {repair.repairNumber} — {repair.device.brand} {repair.device.model}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {getStatusLabel(repair.status, locale)}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "text-xs font-bold tabular-nums shrink-0",
                          repair.remainingBalance > 0 ? "text-rose-600" : "text-emerald-600"
                        )}
                      >
                        {repair.remainingBalance > 0
                          ? formatCurrency(repair.remainingBalance, { showDecimals: false })
                          : t("Soldé", "خلّص")}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center gap-2 border-t border-slate-200 bg-slate-50/80 px-5 py-3.5 shrink-0">
            <Button
              asChild
              variant="outline"
              className="h-10 gap-2 rounded-xl text-xs sm:text-sm font-semibold"
            >
              <a
                href={waLink(customer.phone)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon className="h-4 w-4" />
                WhatsApp
              </a>
            </Button>

            <Button
              type="button"
              onClick={() => {
                onOpenChange(false);
                onEdit(customer);
              }}
              className="h-10 flex-1 gap-2 rounded-xl bg-[#155DFC] text-xs sm:text-sm font-semibold text-white hover:bg-[#1150DC]"
            >
              <Pencil className="h-4 w-4" />
              {t("Modifier", "بدّل المعلومات")}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => {
                onOpenChange(false);
                onDelete(customer);
              }}
              className="h-10 w-10 shrink-0 rounded-xl border-rose-200 hover:bg-rose-50"
              title={t("Supprimer", "مسح")}
              aria-label={t("Supprimer", "مسح")}
            >
              <Trash2 className="h-4 w-4 text-rose-600" />
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
