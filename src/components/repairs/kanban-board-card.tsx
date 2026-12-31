"use client";

import Link from "next/link";
import {
  ArrowRightLeft,
  Phone,
  AlertTriangle,
  Truck,
  GripVertical,
  MoreVertical,
  Eye,
  Printer,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatCurrency } from "@/lib/formatters";
import { type RepairRecord } from "@/types/repairs";
import {
  STATUS_PRESENTATION,
  DEVICE_ICON,
  getDeadlineInfo,
} from "@/lib/repair-display";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  A card on the board — compact, but every word readable.           */
/* ------------------------------------------------------------------ */

export function BoardCard({
  repair,
  today,
  isDragging,
  onDragStart,
  onDragEnd,
  onChangeStatus,
  onDeliver,
  onDelete,
}: {
  repair: RepairRecord;
  today: string;
  isDragging: boolean;
  onDragStart: (e: React.DragEvent<HTMLElement>, repairId: string) => void;
  onDragEnd: () => void;
  onChangeStatus: (r: RepairRecord) => void;
  onDeliver: (r: RepairRecord) => void;
  onDelete: (r: RepairRecord) => void;
}) {
  const { t, locale } = useLocale();
  const presentation = STATUS_PRESENTATION[repair.status];
  const DeviceIcon = DEVICE_ICON[repair.device.type] ?? DEVICE_ICON.other;
  const deadline = getDeadlineInfo(repair, today, locale);
  const isUrgent = repair.priority === "urgent";

  return (
    <article
      draggable
      onDragStart={(e) => onDragStart(e, repair.id)}
      onDragEnd={onDragEnd}
      className={cn(
        "relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs transition-all cursor-grab active:cursor-grabbing hover:border-[#155DFC]/50 hover:shadow-md select-none",
        isDragging && "opacity-50 scale-[0.98] ring-2 ring-[#155DFC]/50 border-[#155DFC]"
      )}
    >
      <span
        aria-hidden="true"
        className={cn("absolute inset-y-0 left-0 w-1", presentation.accentClass)}
      />

      <div className="space-y-2.5 p-3.5 pl-4">
        {/* Ticket + flags + drag handle */}
        <div className="flex items-start justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <Link
              href={`/repairs/${repair.id}`}
              draggable={false}
              className="font-mono text-sm font-bold text-[#155DFC] hover:underline"
            >
              {repair.repairNumber}
            </Link>
            {isUrgent && (
              <span className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-1.5 py-0.5 text-[11px] font-bold text-rose-700">
                <AlertTriangle className="h-3 w-3" />
                {t("Urgent", "مستعجل")}
              </span>
            )}
            {deadline.tone === "overdue" && (
              <span className="rounded-md border border-rose-300 bg-rose-100 px-1.5 py-0.5 text-[11px] font-bold text-rose-800">
                {t("En retard", "فاتو الوقت")}
              </span>
            )}
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  draggable={false}
                  onClick={(e) => e.stopPropagation()}
                  aria-label={t(`Actions pour ${repair.repairNumber}`, `خدمات ${repair.repairNumber}`)}
                  className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  <MoreVertical className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="text-xs">
                <DropdownMenuItem asChild>
                  <Link href={`/repairs/${repair.id}`} className="gap-2">
                    <Eye className="h-3.5 w-3.5 text-blue-600" />
                    <span>{t("Ouvrir / Modifier", "حلّ الدوسي / بدّل")}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onChangeStatus(repair)}
                  className="gap-2 cursor-pointer"
                >
                  <ArrowRightLeft className="h-3.5 w-3.5 text-slate-600" />
                  <span>{t("Changer le statut", "بدّل المرحلة")}</span>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/repairs/${repair.id}/receipt`} className="gap-2">
                    <Printer className="h-3.5 w-3.5 text-emerald-600" />
                    <span>{t("Imprimer le reçu", "طبع الورقة")}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onDelete(repair)}
                  className="gap-2 cursor-pointer text-rose-600 focus:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{t("Supprimer", "مسح")}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <GripVertical
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-slate-300"
            />
          </div>
        </div>

        {/* Device */}
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <DeviceIcon className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0">
            <Link
              href={`/repairs/${repair.id}`}
              draggable={false}
              className="block text-sm font-bold leading-snug text-[#111B35] hover:text-[#155DFC]"
            >
              {repair.device.brand} {repair.device.model}
            </Link>
            <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-slate-500">
              {repair.issue.reportedIssue}
            </p>
          </div>
        </div>

        {/* Customer */}
        <div className="space-y-0.5 border-t border-slate-100 pt-2.5">
          <p className="truncate text-sm font-semibold text-slate-800">
            {repair.customer.name}
          </p>
          <a
            href={`tel:${repair.customer.phone.replace(/\s/g, "")}`}
            draggable={false}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#155DFC]"
          >
            <Phone className="h-3 w-3" />
            {repair.customer.phone}
          </a>
        </div>

        {/* Money + deadline */}
        <div className="flex items-end justify-between gap-2 border-t border-slate-100 pt-2.5">
          <span className={cn("text-xs", deadline.className)}>{deadline.label}</span>
          <span
            className={cn(
              "shrink-0 text-sm font-bold tabular-nums",
              repair.remainingBalance > 0 ? "text-rose-700" : "text-emerald-700"
            )}
          >
            {repair.remainingBalance > 0
              ? formatCurrency(repair.remainingBalance, { showDecimals: false })
              : t("Soldé", "خلّص")}
          </span>
        </div>

        {/* Actions */}
        <div className="flex gap-1.5 pt-0.5">
          {repair.status === "ready" ? (
            <Button
              type="button"
              onClick={() => onDeliver(repair)}
              className="h-9 flex-1 gap-1.5 rounded-lg bg-teal-600 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Truck className="h-3.5 w-3.5" />
              {t("Remettre", "عطيه ليه")}
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={() => onChangeStatus(repair)}
              className="h-9 flex-1 gap-1.5 rounded-lg text-xs font-semibold"
            >
              <ArrowRightLeft className="h-3.5 w-3.5" />
              {t("Étape suivante", "المرحلة الجاية")}
            </Button>
          )}
          <Button asChild variant="outline" className="h-9 rounded-lg px-2.5 text-xs font-semibold">
            <Link href={`/repairs/${repair.id}`} draggable={false}>
              {t("Ouvrir", "حلّو")}
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
