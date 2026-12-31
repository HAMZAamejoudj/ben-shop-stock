"use client";

import Link from "next/link";
import {
  Phone,
  MessageSquare,
  Truck,
  ArrowRightLeft,
  Printer,
  AlertTriangle,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { PRIORITY_CONFIG, type RepairRecord } from "@/types/repairs";
import {
  STATUS_PRESENTATION,
  DEVICE_ICON,
  getDeadlineInfo,
  getStatusLabel,
  getStatusNextAction,
} from "@/lib/repair-display";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  One repair file as a card: status first, then who and what.        */
/* ------------------------------------------------------------------ */

export function RepairCard({
  repair,
  today,
  onChangeStatus,
  onNotify,
  onDeliver,
}: {
  repair: RepairRecord;
  today: string;
  onChangeStatus: (r: RepairRecord) => void;
  onNotify: (r: RepairRecord) => void;
  onDeliver: (r: RepairRecord) => void;
}) {
  const { t, locale } = useLocale();
  const presentation = STATUS_PRESENTATION[repair.status];
  const StatusIcon = presentation.icon;
  const DeviceIcon = DEVICE_ICON[repair.device.type] ?? DEVICE_ICON.other;
  const deadline = getDeadlineInfo(repair, today, locale);
  const isUrgent = repair.priority === "urgent";
  const isClosed = repair.status === "delivered" || repair.status === "cancelled";

  return (
    <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:border-[#155DFC]/40 hover:shadow-md">
      {/* Status accent strip */}
      <span
        aria-hidden="true"
        className={cn("absolute inset-y-0 left-0 w-1.5", presentation.accentClass)}
      />

      <div className="space-y-4 p-4 pl-5 sm:p-5 sm:pl-6">
        {/* Row 1 — status, ticket number, flags */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-bold",
              presentation.chipClass
            )}
          >
            <StatusIcon className="h-4 w-4" />
            {getStatusLabel(repair.status, locale)}
          </span>

          <Link
            href={`/repairs/${repair.id}`}
            className="font-mono text-base font-bold text-[#155DFC] hover:underline"
          >
            {repair.repairNumber}
          </Link>

          {isUrgent && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs",
                PRIORITY_CONFIG.urgent.badgeClass
              )}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              {t("Urgent", "مستعجل")}
            </span>
          )}

          {deadline.tone === "overdue" && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-800">
              {deadline.label}
            </span>
          )}

          {!isClosed && (
            <span className="ml-auto hidden text-sm font-medium text-slate-500 sm:block">
              {getStatusNextAction(repair.status, locale)}
            </span>
          )}
        </div>

        {/* Row 2 — the device and the fault */}
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <DeviceIcon className="h-6 w-6" />
          </span>

          <div dir="auto" className="min-w-0 flex-1">
            <Link
              href={`/repairs/${repair.id}`}
              className="block text-base font-bold leading-snug text-[#111B35] hover:text-[#155DFC] sm:text-lg"
            >
              {repair.device.brand} {repair.device.model}
            </Link>
            <p className="mt-0.5 text-sm text-slate-600">{repair.issue.reportedIssue}</p>
          </div>
        </div>

        {/* Row 3 — customer, dates, money */}
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-100 pt-3.5 lg:grid-cols-4">
          <div className="min-w-0">
            <dt className="text-xs font-medium text-slate-500">{t("Client", "الكليان")}</dt>
            <dd className="truncate text-sm font-semibold text-slate-800">
              {repair.customer.name}
            </dd>
            <dd>
              <a
                href={`tel:${repair.customer.phone.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-1 whitespace-nowrap text-xs text-slate-500 hover:text-[#155DFC]"
              >
                <Phone className="h-3 w-3" />
                {repair.customer.phone}
              </a>
            </dd>
          </div>

          <div className="min-w-0">
            <dt className="text-xs font-medium text-slate-500">{t("Déposé le", "وصل نهار")}</dt>
            <dd className="text-sm font-semibold text-slate-800">
              {formatDate(repair.receptionDate, "short")}
            </dd>
            <dd className={cn("text-xs", deadline.className)}>{deadline.label}</dd>
          </div>

          <div className="min-w-0">
            <dt className="text-xs font-medium text-slate-500">{t("Réparateur", "شكون كيصاوبو")}</dt>
            <dd className="truncate text-sm font-semibold text-slate-800">
              {repair.technician}
            </dd>
          </div>

          <div className="min-w-0">
            <dt className="text-xs font-medium text-slate-500">
              {repair.remainingBalance > 0
                ? t("Reste à payer", "باقي عليه")
                : t("Règlement", "الخلاص")}
            </dt>
            <dd
              className={cn(
                "text-base font-bold tabular-nums",
                repair.remainingBalance > 0 ? "text-rose-700" : "text-emerald-700"
              )}
            >
              {repair.remainingBalance > 0
                ? formatCurrency(repair.remainingBalance)
                : t("Soldé", "خلّص كلشي")}
            </dd>
            <dd className="text-xs text-slate-500">
              {t("Devis", "الثمن")} {formatCurrency(repair.currentQuote.totalTTC)}
            </dd>
          </div>
        </dl>

        {/* Row 4 — the actions that matter, written out */}
        <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3.5">
          <Button
            asChild
            variant="outline"
            className="h-10 flex-1 gap-1.5 rounded-xl text-sm font-semibold sm:flex-none"
          >
            <Link href={`/repairs/${repair.id}`}>
              {t("Ouvrir le dossier", "حلّ الدوسي")}
              <ChevronRight className="h-4 w-4" />
            </Link>
          </Button>

          {!isClosed && (
            <Button
              type="button"
              variant="outline"
              onClick={() => onChangeStatus(repair)}
              className="h-10 flex-1 gap-1.5 rounded-xl text-sm font-semibold sm:flex-none"
            >
              <ArrowRightLeft className="h-4 w-4" />
              {t("Changer l'étape", "بدّل المرحلة")}
            </Button>
          )}

          {repair.status === "ready" && (
            <>
              <Button
                type="button"
                onClick={() => onNotify(repair)}
                className="h-10 flex-1 gap-1.5 rounded-xl bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 sm:flex-none"
              >
                <MessageSquare className="h-4 w-4" />
                {t("Prévenir le client", "عيّط للكليان")}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => onDeliver(repair)}
                className="h-10 flex-1 gap-1.5 rounded-xl border-teal-300 text-sm font-semibold text-teal-700 hover:bg-teal-50 sm:flex-none"
              >
                <Truck className="h-4 w-4" />
                {t("Remettre au client", "عطيه الجهاز")}
              </Button>
            </>
          )}

          <Button
            asChild
            variant="outline"
            className="h-10 w-10 shrink-0 rounded-xl p-0"
            title={t("Imprimer le bon de dépôt", "طبع التشيكي")}
          >
            <Link
              href={`/repairs/${repair.id}/receipt`}
              aria-label={t("Imprimer le bon de dépôt", "طبع التشيكي")}
            >
              <Printer className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
