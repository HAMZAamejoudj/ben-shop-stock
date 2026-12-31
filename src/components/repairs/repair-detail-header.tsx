"use client";

import Link from "next/link";
import {
  ArrowLeft,
  AlertTriangle,
  Printer,
  SlidersHorizontal,
  Coins,
  MessageSquare,
  Truck,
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
import { RepairProgressSteps } from "./repair-progress-steps";
import { cn } from "@/lib/utils";

interface RepairDetailHeaderProps {
  repair: RepairRecord;
  today: string;
  onOpenStatus: () => void;
  onOpenNotify: () => void;
  onOpenPayment: () => void;
  onOpenDeliver: () => void;
}

export function RepairDetailHeader({
  repair,
  today,
  onOpenStatus,
  onOpenNotify,
  onOpenPayment,
  onOpenDeliver,
}: RepairDetailHeaderProps) {
  const { t, locale } = useLocale();
  const priorityConf = PRIORITY_CONFIG[repair.priority];
  const statusPresentation = STATUS_PRESENTATION[repair.status];
  const StatusIcon = statusPresentation.icon;
  const DeviceIcon = DEVICE_ICON[repair.device.type] ?? DEVICE_ICON.other;
  const deadline = getDeadlineInfo(repair, today, locale);

  return (
    <>
      {/* 1. Identity, status and what to do next */}
      <div className="space-y-4">
        <Link
          href="/repairs"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-[#155DFC]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t("Retour aux réparations", "رجع للريباراسيون")}</span>
        </Link>

        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0 space-y-2.5">
            <div className="flex items-start gap-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <DeviceIcon className="h-6 w-6" />
              </span>
              <div className="min-w-0">
                <h1 className="text-2xl font-bold leading-tight tracking-tight text-[#111B35] sm:text-3xl">
                  {repair.device.brand} {repair.device.model}
                </h1>
                <p className="mt-1 text-base text-slate-600">
                  {repair.customer.name} ·{" "}
                  <a
                    href={`tel:${repair.customer.phone.replace(/\s/g, "")}`}
                    className="font-medium text-[#155DFC] hover:underline"
                  >
                    {repair.customer.phone}
                  </a>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-bold",
                  statusPresentation.chipClass
                )}
              >
                <StatusIcon className="h-4 w-4" />
                {getStatusLabel(repair.status, locale)}
              </span>

              <span className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-mono text-sm font-bold text-[#155DFC]">
                {repair.repairNumber}
              </span>

              {repair.priority === "urgent" && (
                <span className={cn("rounded-xl border px-3 py-1.5 text-sm", priorityConf.badgeClass)}>
                  {t("Urgent", "مستعجل")}
                </span>
              )}

              <span className="text-sm text-slate-500">
                {t("Déposé le", "وصل نهار")} {formatDate(repair.receptionDate, "short")}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap xl:justify-end">
            {repair.status !== "delivered" && repair.status !== "cancelled" && (
              <Button
                onClick={onOpenStatus}
                variant="outline"
                className="h-11 gap-2 rounded-xl text-sm font-semibold"
              >
                <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
                {t("Changer l'étape", "بدّل المرحلة")}
              </Button>
            )}

            <Button asChild variant="outline" className="h-11 gap-2 rounded-xl text-sm font-semibold">
              <Link href={`/repairs/${repair.id}/receipt`}>
                <Printer className="h-4 w-4 text-slate-600" />
                {t("Imprimer le bon", "طبع التشيكي")}
              </Link>
            </Button>

            <Button
              onClick={onOpenNotify}
              variant="outline"
              className="h-11 gap-2 rounded-xl text-sm font-semibold"
            >
              <MessageSquare className="h-4 w-4 text-emerald-600" />
              WhatsApp
            </Button>

            {repair.remainingBalance > 0 && (
              <Button
                onClick={onOpenPayment}
                className="h-11 gap-2 rounded-xl bg-emerald-600 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700"
              >
                <Coins className="h-4 w-4" />
                {t("Encaisser", "خلّص")}
              </Button>
            )}

            {repair.status !== "delivered" && repair.status !== "cancelled" && (
              <Button
                onClick={onOpenDeliver}
                className="col-span-2 h-11 gap-2 rounded-xl bg-teal-600 text-sm font-semibold text-white shadow-xs hover:bg-teal-700 sm:col-span-1"
              >
                <Truck className="h-4 w-4" />
                {t("Remettre au client", "عطيه الجهاز")}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Alerts that must not be missed */}
      {(deadline.tone === "overdue" || deadline.tone === "today") && (
        <div
          className={cn(
            "flex items-start gap-3 rounded-2xl border px-4 py-3.5",
            deadline.tone === "overdue"
              ? "border-rose-300 bg-rose-50"
              : "border-amber-300 bg-amber-50"
          )}
        >
          <AlertTriangle
            className={cn(
              "mt-0.5 h-5 w-5 shrink-0",
              deadline.tone === "overdue" ? "text-rose-700" : "text-amber-700"
            )}
          />
          <div>
            <p
              className={cn(
                "text-base font-bold",
                deadline.tone === "overdue" ? "text-rose-900" : "text-amber-900"
              )}
            >
              {deadline.label}
            </p>
            <p
              className={cn(
                "text-sm",
                deadline.tone === "overdue" ? "text-rose-700" : "text-amber-700"
              )}
            >
              {t("Date promise au client :", "وعدتي الكليان نهار:")}{" "}
              {repair.estimatedDeliveryDate
                ? formatDate(repair.estimatedDeliveryDate, "short")
                : t("non définie", "ما حددتيش")}
              {t(
                ". Si le délai glisse, prévenez le client avant qu'il ne vous appelle.",
                ". إلا غادي يتأخر كثر، عيّط للكليان وقول ليه."
              )}
            </p>
          </div>
        </div>
      )}

      {/* 3. Where the device is in the workshop flow */}
      <RepairProgressSteps status={repair.status} />

      {/* 4. The next thing to do, spelled out */}
      {repair.status !== "delivered" && repair.status !== "cancelled" && (
        <div className="flex items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3.5">
          <span
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1",
              statusPresentation.iconClass
            )}
          >
            <StatusIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              {t("Prochaine action", "المرحلة الجاية")}
            </p>
            <p className="text-base font-bold text-[#111B35]">
              {getStatusNextAction(repair.status, locale)}
            </p>
          </div>
        </div>
      )}

      {/* 5. The four numbers that matter */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <span className="text-sm font-semibold text-slate-600">
            {t("Réparateur", "شكون كيصاوبو")}
          </span>
          <p className="mt-2 truncate text-xl font-bold text-[#111B35]">
            {repair.technician}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <span className="text-sm font-semibold text-slate-600">
            {t("Livraison promise", "خاصو يخرج نهار")}
          </span>
          <p className="mt-2 text-xl font-bold text-[#111B35]">
            {repair.estimatedDeliveryDate
              ? formatDate(repair.estimatedDeliveryDate, "short")
              : t("Non définie", "ما حددتيش")}
          </p>
          {deadline.label && (
            <p className={cn("mt-0.5 text-sm", deadline.className)}>{deadline.label}</p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <span className="text-sm font-semibold text-slate-600">
            {t("Montant du devis", "الثمن كامل")}
          </span>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#111B35]">
            {formatCurrency(repair.currentQuote.totalTTC, { showDecimals: false })}
          </p>
          <p className="mt-0.5 text-sm text-slate-500">
            {t("Déjà encaissé", "خلّص")}{" "}
            {formatCurrency(repair.totalPaid, { showDecimals: false })}
          </p>
        </div>

        <div
          className={cn(
            "rounded-2xl border p-5 shadow-xs",
            repair.remainingBalance > 0
              ? "border-rose-300 bg-rose-50/70"
              : "border-emerald-300 bg-emerald-50/70"
          )}
        >
          <span className="text-sm font-semibold text-slate-600">
            {t("Reste à payer", "باقي عليه")}
          </span>
          <p
            className={cn(
              "mt-2 text-2xl font-extrabold tabular-nums",
              repair.remainingBalance > 0 ? "text-rose-900" : "text-emerald-900"
            )}
          >
            {repair.remainingBalance > 0
              ? formatCurrency(repair.remainingBalance, { showDecimals: false })
              : t("Soldé", "خلّص كلشي")}
          </p>
          <p className="mt-0.5 text-sm text-slate-500">
            {repair.remainingBalance > 0
              ? t("À encaisser à la remise", "خاصك تاخدها قبل ما تعطيه الجهاز")
              : t("Tout est réglé", "ما بقا ليه والو")}
          </p>
        </div>
      </div>
    </>
  );
}
