import { parseISO, startOfDay, endOfDay, subDays } from "date-fns";
import type { DateRangeValue } from "@/components/ui/date-range-picker";
import type { Sale } from "@/types/sales";

export interface PeriodComparison {
  revenue: number;
  prevRevenue: number;
  revenueDeltaPct: number | null;
  count: number;
  prevCount: number;
  countDelta: number;
}

/**
 * Computes sales revenue and transaction count for the active date range
 * (defaulting to Today when `range` is null) and compares against the
 * equivalent preceding period. Excludes cancelled and refunded sales.
 */
export function computePeriodSalesStats(
  sales: Sale[],
  range: DateRangeValue | null
): PeriodComparison {
  const now = new Date();
  const from = range?.from ? startOfDay(parseISO(range.from)) : startOfDay(now);
  const to = range?.to ? endOfDay(parseISO(range.to)) : endOfDay(now);

  const durationMs = Math.max(24 * 60 * 60 * 1000, to.getTime() - from.getTime() + 1);
  const prevTo = new Date(from.getTime() - 1);
  const prevFrom = new Date(prevTo.getTime() - durationMs + 1);

  const validSales = sales.filter(
    (s) => s.status !== "cancelled" && s.status !== "refunded"
  );

  let revenue = 0;
  let count = 0;
  let prevRevenue = 0;
  let prevCount = 0;

  for (const s of validSales) {
    const ts = new Date(s.createdAt).getTime();
    if (ts >= from.getTime() && ts <= to.getTime()) {
      revenue += s.totalTTC;
      count += 1;
    } else if (ts >= prevFrom.getTime() && ts <= prevTo.getTime()) {
      prevRevenue += s.totalTTC;
      prevCount += 1;
    }
  }

  const revenueDeltaPct =
    prevRevenue > 0
      ? Math.round(((revenue - prevRevenue) / prevRevenue) * 1000) / 10
      : null;

  return {
    revenue,
    prevRevenue,
    revenueDeltaPct,
    count,
    prevCount,
    countDelta: count - prevCount,
  };
}

export function getPeriodLabel(
  range: DateRangeValue | null,
  t: <T>(fr: T, darija: T) => T
): string {
  if (!range) return t("Aujourd'hui", "اليوم");
  const todayIso = startOfDay(new Date()).toISOString().slice(0, 10);
  const yesterdayIso = subDays(startOfDay(new Date()), 1).toISOString().slice(0, 10);
  if (range.from === todayIso && range.to === todayIso) {
    return t("Aujourd'hui", "اليوم");
  }
  if (range.from === yesterdayIso && range.to === yesterdayIso) {
    return t("Hier", "البارح");
  }
  return `${range.from} → ${range.to}`;
}
