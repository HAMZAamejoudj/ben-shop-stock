"use client";

import * as React from "react";
import {
  Pencil,
  Trash2,
  Phone,
  Mail,
  MapPin,
  Building2,
  User,
  ShoppingBag,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { WhatsAppIcon } from "@/components/shared/whatsapp-icon";
import { waLink } from "@/lib/contact";
import type { Customer } from "@/types/sales";
import { cn } from "@/lib/utils";

export interface CustomerStats {
  purchases: number;
  spent: number;
  lastPurchase?: string;
  repairs: number;
  openRepairs: number;
  owed: number;
}

export function CustomerCard({
  customer,
  entry,
  onSelect,
  onEdit,
  onDelete,
}: {
  customer: Customer;
  entry?: CustomerStats;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { t } = useLocale();
  const isCompany = customer.kind === "entreprise";

  return (
    <div
      onClick={onSelect}
      className="flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-all hover:border-[#155DFC]/50 hover:shadow-md sm:p-5"
    >
      <div>
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
              isCompany
                ? "bg-indigo-50 text-indigo-600"
                : "bg-slate-100 text-slate-600"
            )}
          >
            {isCompany ? (
              <Building2 className="h-5 w-5" />
            ) : (
              <User className="h-5 w-5" />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <p dir="auto" className="truncate text-base font-bold text-[#111B35]">
              {customer.name}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              {isCompany && (
                <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-800">
                  {t("Entreprise", "شركة")}
                </span>
              )}
              {(entry?.openRepairs ?? 0) > 0 && (
                <span className="rounded-md bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800">
                  <span className="tabular-nums">{entry?.openRepairs}</span>{" "}
                  {t("à l'atelier", "ف لاتولي")}
                </span>
              )}
              {(entry?.owed ?? 0) > 0 && (
                <span className="rounded-md bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-800">
                  {t("Doit", "خاصو يخلّص")}{" "}
                  <span className="tabular-nums">
                    {formatCurrency(entry?.owed ?? 0, { showDecimals: false })}
                  </span>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-3 space-y-1 text-sm text-slate-600">
          <a
            href={`tel:${customer.phone.replace(/\s/g, "")}`}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 font-medium text-[#155DFC] hover:underline"
          >
            <Phone className="h-3.5 w-3.5 shrink-0" />
            <span dir="ltr">{customer.phone}</span>
          </a>
          {customer.email && (
            <div className="flex min-w-0 items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate text-xs text-slate-500" dir="ltr">
                {customer.email}
              </span>
            </div>
          )}
          {customer.city && (
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="text-xs text-slate-500" dir="auto">
                {customer.city}
              </span>
            </div>
          )}
        </div>

        {customer.notes && (
          <p dir="auto" className="mt-2.5 line-clamp-2 text-xs italic text-slate-500">
            {customer.notes}
          </p>
        )}

        <dl className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-2.5 border-t border-slate-100 pt-3">
          <Stat
            icon={ShoppingBag}
            label={t("Achats", "شحال من مرة شرا")}
            value={String(entry?.purchases ?? 0)}
          />
          <Stat
            label={t("Total dépensé", "شحال صرف عندك")}
            value={formatCurrency(entry?.spent ?? 0, { showDecimals: false })}
          />
          <Stat
            icon={Wrench}
            label={t("Réparations", "الريباراسيون")}
            value={String(entry?.repairs ?? 0)}
          />
          <Stat
            label={t("Dernier achat", "آخر مرة شرا")}
            value={
              entry?.lastPurchase
                ? formatDate(entry.lastPurchase, "short")
                : t("Jamais", "حتى مرة")
            }
          />
        </dl>
      </div>

      <div
        className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3"
        onClick={(e) => e.stopPropagation()}
      >
        <Button
          asChild
          variant="outline"
          size="sm"
          className="h-9 flex-1 gap-1.5 rounded-xl text-xs font-semibold"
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

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-sm text-slate-500">
        {Icon && <Icon className="h-3.5 w-3.5 text-slate-400" />}
        {label}
      </dt>
      <dd className="text-base font-bold tabular-nums text-[#111B35]">{value}</dd>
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
  tone?: "warn" | "ok";
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-5 shadow-xs",
        tone === "warn"
          ? "border-amber-300 bg-amber-50/70"
          : "border-slate-200 bg-white"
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
