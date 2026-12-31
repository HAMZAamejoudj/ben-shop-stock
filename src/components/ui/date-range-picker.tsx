"use client";

import * as React from "react";
import {
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  isWithinInterval,
  format,
  parseISO,
  subDays,
} from "date-fns";
import { fr } from "date-fns/locale";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export interface DateRangeValue {
  from: string; // YYYY-MM-DD
  to: string;   // YYYY-MM-DD
}

interface DateRangePickerProps {
  value: DateRangeValue | null;
  onChange: (value: DateRangeValue | null) => void;
  allLabel?: string;
  className?: string;
  align?: "start" | "center" | "end";
}

const WEEKDAYS_FR = ["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"];
const WEEKDAYS_AR = ["ن", "ث", "ر", "خ", "ج", "س", "ح"];

export function DateRangePicker({
  value,
  onChange,
  allLabel,
  className,
  align = "end",
}: DateRangePickerProps) {
  const { t, isDarija } = useLocale();
  const [open, setOpen] = React.useState(false);

  const initialMonth = React.useMemo(() => {
    if (value?.from) return parseISO(value.from);
    return new Date();
  }, [value?.from]);

  const [viewMonth, setViewMonth] = React.useState<Date>(initialMonth);
  const [draftFrom, setDraftFrom] = React.useState<string | null>(value?.from ?? null);
  const [draftTo, setDraftTo] = React.useState<string | null>(value?.to ?? null);

  React.useEffect(() => {
    if (open) {
      setDraftFrom(value?.from ?? null);
      setDraftTo(value?.to ?? null);
      if (value?.from) setViewMonth(parseISO(value.from));
    }
  }, [open, value?.from, value?.to]);

  const days = React.useMemo(() => {
    const start = startOfWeek(startOfMonth(viewMonth), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(viewMonth), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [viewMonth]);

  const handleDayClick = (day: Date) => {
    const iso = format(day, "yyyy-MM-dd");
    if (!draftFrom || (draftFrom && draftTo)) {
      // First click starts a new selection (also immediately applies single-day filter)
      setDraftFrom(iso);
      setDraftTo(null);
      onChange({ from: iso, to: iso });
    } else {
      // Second click completes the range
      const from = iso < draftFrom ? iso : draftFrom;
      const to = iso < draftFrom ? draftFrom : iso;
      setDraftFrom(from);
      setDraftTo(to);
      onChange({ from, to });
      setOpen(false);
    }
  };

  const applyPreset = (fromDate: Date, toDate: Date) => {
    const from = format(fromDate, "yyyy-MM-dd");
    const to = format(toDate, "yyyy-MM-dd");
    setDraftFrom(from);
    setDraftTo(to);
    setViewMonth(fromDate);
    onChange({ from, to });
    setOpen(false);
  };

  const clearRange = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setDraftFrom(null);
    setDraftTo(null);
    onChange(null);
    setOpen(false);
  };

  const formatDisplay = () => {
    if (!value) return allLabel ?? t("Toutes les dates", "كل التواريخ");
    const f = parseISO(value.from);
    const tDate = parseISO(value.to);
    if (value.from === value.to) {
      return format(f, "dd MMM yyyy", { locale: fr });
    }
    return `${format(f, "dd/MM")} → ${format(tDate, "dd/MM/yyyy")}`;
  };

  const today = new Date();
  const weekdays = isDarija ? WEEKDAYS_AR : WEEKDAYS_FR;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex h-9 items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#111B35] shadow-2xs transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0B1528] dark:text-slate-100",
            value && "border-[#155DFC]/50 bg-blue-50/40 text-[#155DFC]",
            className
          )}
        >
          <span className="flex items-center gap-2 truncate">
            <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-[#155DFC]" />
            <span className="truncate">{formatDisplay()}</span>
          </span>
          {value && (
            <span
              role="button"
              tabIndex={0}
              onClick={clearRange}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") clearRange();
              }}
              aria-label={t("Effacer", "مسح")}
              className="rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
            >
              <X className="h-3 w-3" />
            </span>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent
        align={align}
        dir="ltr"
        className="w-[min(21rem,calc(100vw-1.5rem))] rounded-2xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-800 dark:bg-[#0B1528]"
      >
        {/* Quick presets */}
        <div className="mb-3 flex flex-wrap gap-1.5 border-b border-slate-100 pb-2.5 dark:border-slate-800">
          <PresetChip
            active={!value}
            onClick={() => clearRange()}
            label={allLabel ?? t("Tout", "الكل")}
          />
          <PresetChip
            active={
              value?.from === format(today, "yyyy-MM-dd") &&
              value?.to === format(today, "yyyy-MM-dd")
            }
            onClick={() => applyPreset(today, today)}
            label={t("Aujourd'hui", "اليوم")}
          />
          <PresetChip
            active={
              value?.from === format(subDays(today, 1), "yyyy-MM-dd") &&
              value?.to === format(subDays(today, 1), "yyyy-MM-dd")
            }
            onClick={() => applyPreset(subDays(today, 1), subDays(today, 1))}
            label={t("Hier", "البارح")}
          />
          <PresetChip
            active={
              value?.from === format(subDays(today, 6), "yyyy-MM-dd") &&
              value?.to === format(today, "yyyy-MM-dd")
            }
            onClick={() => applyPreset(subDays(today, 6), today)}
            label={t("7 jours", "7 أيام")}
          />
          <PresetChip
            active={
              value?.from === format(startOfMonth(today), "yyyy-MM-dd") &&
              value?.to === format(today, "yyyy-MM-dd")
            }
            onClick={() => applyPreset(startOfMonth(today), today)}
            label={t("Ce mois", "هاد الشهر")}
          />
        </div>

        {/* Month header */}
        <div className="mb-2 flex items-center justify-between px-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-lg"
            onClick={() => setViewMonth((m) => subMonths(m, 1))}
            aria-label="Mois précédent"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-xs font-bold capitalize text-[#111B35] dark:text-white">
            {format(viewMonth, "MMMM yyyy", { locale: fr })}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-lg"
            onClick={() => setViewMonth((m) => addMonths(m, 1))}
            aria-label="Mois suivant"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-slate-400 mb-1">
          {weekdays.map((wd) => (
            <span key={wd} className="py-1">
              {wd}
            </span>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const inMonth = isSameMonth(day, viewMonth);
            const activeFrom = draftFrom ?? value?.from ?? null;
            const activeTo = draftTo ?? (draftFrom ? null : value?.to ?? null);

            const fromDate = activeFrom ? parseISO(activeFrom) : null;
            const toDate = activeTo ? parseISO(activeTo) : null;

            const isStart = fromDate ? isSameDay(day, fromDate) : false;
            const isEnd = toDate ? isSameDay(day, toDate) : false;
            const isInRange =
              fromDate && toDate
                ? isWithinInterval(day, { start: fromDate, end: toDate })
                : false;
            const isToday = isSameDay(day, today);

            return (
              <button
                key={day.toISOString()}
                type="button"
                onClick={() => handleDayClick(day)}
                className={cn(
                  "flex h-8 w-full items-center justify-center rounded-lg text-xs font-medium transition-colors cursor-pointer tabular-nums",
                  !inMonth && "text-slate-300 dark:text-slate-600",
                  inMonth && "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800",
                  isInRange && !isStart && !isEnd && "bg-blue-50 text-[#155DFC] rounded-none",
                  (isStart || isEnd) &&
                    "bg-[#155DFC] text-white font-bold hover:bg-blue-700",
                  isToday && !isStart && !isEnd && "ring-1 ring-[#155DFC]/50 font-bold"
                )}
              >
                {format(day, "d")}
              </button>
            );
          })}
        </div>

        <p className="mt-2.5 text-center text-[10px] text-slate-400">
          {t(
            "Cliquez un jour, ou deux jours pour une période.",
            "كليكي على نهار واحد، ولا جوج نهارات باش تحدد مدة."
          )}
        </p>
      </PopoverContent>
    </Popover>
  );
}

function PresetChip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer",
        active
          ? "bg-[#155DFC] text-white"
          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
      )}
    >
      {label}
    </button>
  );
}
