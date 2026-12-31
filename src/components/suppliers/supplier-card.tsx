"use client";

import * as React from "react";
import Link from "next/link";
import {
  Pencil,
  Trash2,
  Phone,
  Mail,
  MapPin,
  PackageSearch,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/shared/whatsapp-icon";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { waLink } from "@/lib/contact";
import {
  SUPPLIER_KIND_LABEL,
  PAYMENT_TERMS_LABEL,
  type Supplier,
} from "@/types/partners";
import { cn } from "@/lib/utils";

export interface SupplierStats {
  articles: number;
  units: number;
  value: number;
  toReorder: number;
}

export function SupplierCard({
  supplier,
  entry,
  onEdit,
  onDelete,
}: {
  supplier: Supplier;
  entry?: SupplierStats;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { t, isDarija } = useLocale();

  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-xs transition-all hover:border-slate-300 hover:shadow-sm sm:p-5",
        supplier.isActive ? "border-slate-200" : "border-slate-200 opacity-75"
      )}
    >
      <div>
        {/* Header: Monogram + Name + Badges */}
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-extrabold text-slate-700">
            {supplier.name.slice(0, 2).toUpperCase()}
          </span>

          <div className="min-w-0 flex-1">
            <p dir="auto" className="truncate text-base font-bold text-[#111B35]">
              {supplier.name}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                {SUPPLIER_KIND_LABEL[supplier.kind]}
              </span>
              {!supplier.isActive && (
                <span className="rounded-md bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600">
                  {t("Inactif", "موقّف")}
                </span>
              )}
              {(entry?.toReorder ?? 0) > 0 && (
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                  <span className="tabular-nums">{entry?.toReorder}</span>{" "}
                  {t("à recommander", "خاصك تكوماندي")}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="mt-3 space-y-1 text-sm text-slate-600">
          {supplier.contactName && (
            <p dir="auto" className="truncate text-xs font-semibold text-slate-700">
              {supplier.contactName}
            </p>
          )}
          <a
            href={`tel:${supplier.phone.replace(/\s/g, "")}`}
            className="inline-flex items-center gap-1.5 font-medium text-[#155DFC] hover:underline"
          >
            <Phone className="h-3.5 w-3.5 shrink-0" />
            <span dir="ltr">{supplier.phone}</span>
          </a>
          {supplier.email && (
            <div className="flex min-w-0 items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate text-xs text-slate-500" dir="ltr">
                {supplier.email}
              </span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="text-xs text-slate-500" dir="auto">
              {supplier.city}
            </span>
          </div>
        </div>

        {supplier.notes && (
          <p dir="auto" className="mt-2.5 line-clamp-2 text-xs italic text-slate-500">
            {supplier.notes}
          </p>
        )}

        {/* Stats Grid */}
        <dl className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-2.5 border-t border-slate-100 pt-3">
          <div>
            <dt className="text-xs text-slate-500">
              {t("Articles fournis", "شحال من سلعة")}
            </dt>
            <dd className="text-sm font-bold tabular-nums text-[#111B35]">
              {entry?.articles ?? 0}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">
              {t("En stock", "كاين ف الستوك")}
            </dt>
            <dd className="text-sm font-bold tabular-nums text-[#111B35]">
              {entry?.units ?? 0}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">{t("Valeur", "الثمن")}</dt>
            <dd className="text-sm font-bold tabular-nums text-[#111B35]">
              {formatCurrency(entry?.value ?? 0, { showDecimals: false })}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">
              {t("Règlement", "الخلاص")}
            </dt>
            <dd className="truncate text-sm font-bold text-[#111B35]">
              {isDarija
                ? PAYMENT_TERMS_LABEL[supplier.paymentTerms]
                : PAYMENT_TERMS_LABEL[supplier.paymentTerms].replace(
                    "Paiement ",
                    ""
                  )}
            </dd>
          </div>
        </dl>
      </div>

      {/* Card Footer Actions */}
      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
        <Button
          asChild
          variant="outline"
          size="sm"
          className="h-9 flex-1 gap-1.5 rounded-xl text-xs font-semibold"
        >
          <a
            href={waLink(supplier.phone)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon className="h-4 w-4" />
            WhatsApp
          </a>
        </Button>

        {(entry?.articles ?? 0) > 0 && (
          <Button
            asChild
            variant="outline"
            size="icon"
            className="h-9 w-9 shrink-0 rounded-xl"
            title={t("Ses articles", "السلعة ديالو")}
            aria-label={t("Ses articles", "السلعة ديالو")}
          >
            <Link
              href={`/products?supplier=${encodeURIComponent(supplier.name)}`}
            >
              <PackageSearch className="h-3.5 w-3.5 text-slate-600" />
            </Link>
          </Button>
        )}

        <Button
          variant="outline"
          size="sm"
          className="h-9 flex-1 gap-1.5 rounded-xl text-xs font-semibold"
          onClick={onEdit}
        >
          <Pencil className="h-3.5 w-3.5 text-slate-600" />
          {t("Modifier", "بدّل")}
        </Button>

        <Button
          variant="outline"
          size="icon"
          className="h-9 w-9 shrink-0 rounded-xl"
          title={t("Supprimer", "مسح")}
          aria-label={t("Supprimer", "مسح")}
          onClick={onDelete}
        >
          <Trash2 className="h-3.5 w-3.5 text-rose-600" />
        </Button>
      </div>
    </div>
  );
}

export function FilterChip({
  active,
  onClick,
  count,
  tone,
  children,
}: {
  active: boolean;
  onClick: () => void;
  count: number;
  tone?: "warn";
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors",
        active
          ? tone === "warn"
            ? "border-amber-400 bg-amber-100 text-amber-900"
            : "border-[#155DFC] bg-[#155DFC] text-white"
          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
      )}
    >
      {children}
      <span
        className={cn(
          "rounded-md px-1.5 py-0.5 text-xs tabular-nums",
          active && tone !== "warn" ? "bg-white/20" : "bg-slate-100 text-slate-700"
        )}
      >
        {count}
      </span>
    </button>
  );
}

export function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "warn";
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-5 shadow-xs",
        tone === "warn" ? "border-amber-300 bg-amber-50/70" : "border-slate-200 bg-white"
      )}
    >
      <span className="text-sm font-semibold text-slate-600">{label}</span>
      <p
        className={cn(
          "mt-2 text-2xl font-extrabold tabular-nums",
          tone === "warn" ? "text-amber-900" : "text-[#111B35]"
        )}
      >
        {value}
      </p>
    </div>
  );
}
