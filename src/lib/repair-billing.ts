import type { RepairRecord } from "@/types/repairs";
import { roundCurrency } from "@/lib/pricing";

/**
 * What the parts fitted to this repair are actually worth, at selling price.
 *
 * This is the number the customer should be billed for. The quote carries a
 * separate `estimatedParts` figure, typed in by hand when the file was
 * opened, and the two drift apart as soon as the real fault turns out to
 * differ from the guess — a 250 DH battery quoted, an 800 DH screen fitted.
 */
export function getPartsTotal(repair: Pick<RepairRecord, "parts">): number {
  return roundCurrency(
    repair.parts.reduce((sum, part) => sum + part.unitPrice * part.quantity, 0)
  );
}

/**
 * A quote the customer has not agreed to yet can be kept in step with the
 * parts automatically. One they already approved cannot: they agreed to a
 * figure, and changing it behind them is how a shop ends up arguing at the
 * counter. That case needs a new revision they approve in turn.
 */
export function canSyncQuoteToParts(repair: RepairRecord): boolean {
  const status = repair.currentQuote.status;
  return status === "draft" || status === "pending_approval";
}

export interface PartsGap {
  /** Selling value of the parts on the file. */
  partsTotal: number;
  /** What the current quote bills for parts. */
  quotedParts: number;
  /** partsTotal - quotedParts. Positive means money is being lost. */
  difference: number;
  /** True when the gap is worth showing (more than one dirham). */
  hasGap: boolean;
  /** True when the gap can only be closed by issuing a new revision. */
  needsRevision: boolean;
}

/** Compares the parts actually on the file with what the quote bills. */
export function getPartsGap(repair: RepairRecord): PartsGap {
  const partsTotal = getPartsTotal(repair);
  const quotedParts = repair.currentQuote.estimatedParts;
  const difference = roundCurrency(partsTotal - quotedParts);

  return {
    partsTotal,
    quotedParts,
    difference,
    hasGap: Math.abs(difference) >= 1,
    needsRevision: Math.abs(difference) >= 1 && !canSyncQuoteToParts(repair),
  };
}
