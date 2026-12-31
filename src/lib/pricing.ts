import type { CartItem, CartDiscount } from "@/types/sales";

/**
 * Rounds a monetary amount to 2 decimal places to avoid floating-point inaccuracies.
 */
export function roundCurrency(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export type CostUpdateStrategy = "cump" | "replace" | "keep";

/**
 * Weighted Average Cost (CUMP — Coût Unitaire Moyen Pondéré).
 * Blends remaining stock at the old purchase price with the newly received batch.
 */
export function computeWeightedAverageCost(
  oldQty: number,
  oldUnitCost: number,
  addedQty: number,
  newUnitCost: number
): number {
  const safeOldQty = Math.max(0, oldQty);
  const safeAddedQty = Math.max(0, addedQty);
  const totalQty = safeOldQty + safeAddedQty;
  if (totalQty <= 0) return roundCurrency(newUnitCost);
  return roundCurrency((safeOldQty * oldUnitCost + safeAddedQty * newUnitCost) / totalQty);
}

export function resolveUpdatedPurchasePrice(
  oldQty: number,
  oldUnitCost: number,
  addedQty: number,
  newUnitCost: number,
  strategy: CostUpdateStrategy = "cump"
): number {
  if (strategy === "keep") return roundCurrency(oldUnitCost);
  if (strategy === "replace") return roundCurrency(newUnitCost);
  return computeWeightedAverageCost(oldQty, oldUnitCost, addedQty, newUnitCost);
}

/**
 * Computes price HT from price TTC.
 * Example: 120 DH TTC with 20% VAT -> 100 DH HT
 */
export function calculatePriceHT(priceTTC: number, vatRate = 20): number {
  if (vatRate <= 0) return roundCurrency(priceTTC);
  return roundCurrency(priceTTC / (1 + vatRate / 100));
}

/**
 * Computes the VAT amount from price TTC.
 * Example: 120 DH TTC with 20% VAT -> 20 DH VAT
 */
export function calculateVATAmount(priceTTC: number, vatRate = 20): number {
  const priceHT = calculatePriceHT(priceTTC, vatRate);
  return roundCurrency(priceTTC - priceHT);
}

/**
 * Calculates line totals including item-level discounts.
 */
export function calculateLineTotals(item: {
  unitPrice: number; // TTC
  quantity: number;
  vatRate: number;
  discount?: {
    type: "percentage" | "fixed";
    value: number;
  };
}): {
  discountAmount: number;
  totalHT: number;
  totalVAT: number;
  totalTTC: number;
} {
  const baseTTC = item.unitPrice * item.quantity;
  let discountAmount = 0;

  if (item.discount) {
    if (item.discount.type === "percentage") {
      const pct = Math.min(100, Math.max(0, item.discount.value));
      discountAmount = roundCurrency((baseTTC * pct) / 100);
    } else {
      // Fixed DH
      discountAmount = Math.min(baseTTC, Math.max(0, item.discount.value));
    }
  }

  const finalTTC = roundCurrency(Math.max(0, baseTTC - discountAmount));
  const finalHT = calculatePriceHT(finalTTC, item.vatRate);
  const finalVAT = roundCurrency(finalTTC - finalHT);

  return {
    discountAmount,
    totalHT: finalHT,
    totalVAT: finalVAT,
    totalTTC: finalTTC,
  };
}

/** What one cart line is worth once every discount has been applied to it. */
export interface CartLineBreakdown {
  /** Index of the line in the cart array it came from. */
  index: number;
  /** Discount set on the line itself. */
  lineDiscountAmount: number;
  /** This line's share of the whole-cart discount. */
  cartDiscountShare: number;
  /** lineDiscountAmount + cartDiscountShare */
  totalDiscountAmount: number;
  totalTTC: number;
  totalHT: number;
  totalVAT: number;
  vatRate: number;
}

export interface CartBreakdown {
  totalQuantity: number;
  linesSubtotalTTC: number;
  linesDiscountTotal: number;
  cartDiscountAmount: number;
  totalDiscountAmount: number;
  subtotalHT: number;
  totalVAT: number;
  totalTTC: number;
  /** Per-line figures, in cart order. Use these on the receipt. */
  lines: CartLineBreakdown[];
}

/**
 * Full cart arithmetic, VAT computed per line.
 *
 * Each line is converted from TTC to HT at **its own** VAT rate and the
 * results are summed. Averaging the rates across the cart — which this used
 * to do — gives the wrong HT and the wrong VAT as soon as a cart mixes
 * rates, which in Morocco happens whenever a 20% item meets a 10% or 7% one.
 *
 * A whole-cart discount is spread over the lines in proportion to what each
 * line is worth, so every line keeps its own rate and the parts still add
 * up to the total.
 */
export function calculateCartBreakdown(
  items: CartItem[],
  cartDiscount?: CartDiscount
): CartBreakdown {
  let totalQuantity = 0;
  let linesSubtotalTTC = 0;
  let linesDiscountTotal = 0;
  let sumAfterLineDiscountsTTC = 0;

  // Pass 1 — line discounts.
  const afterLineDiscount = items.map((item, index) => {
    const baseLine = item.unitPrice * item.quantity;
    const lineCalc = calculateLineTotals(item);

    totalQuantity += item.quantity;
    linesSubtotalTTC += baseLine;
    linesDiscountTotal += lineCalc.discountAmount;
    sumAfterLineDiscountsTTC += lineCalc.totalTTC;

    return {
      index,
      vatRate: item.vatRate,
      lineDiscountAmount: lineCalc.discountAmount,
      ttcBeforeCartDiscount: lineCalc.totalTTC,
    };
  });

  // Pass 2 — the whole-cart discount.
  let cartDiscountAmount = 0;
  if (cartDiscount && sumAfterLineDiscountsTTC > 0) {
    if (cartDiscount.type === "percentage") {
      const pct = Math.min(100, Math.max(0, cartDiscount.value));
      cartDiscountAmount = roundCurrency((sumAfterLineDiscountsTTC * pct) / 100);
    } else {
      cartDiscountAmount = Math.min(
        sumAfterLineDiscountsTTC,
        Math.max(0, cartDiscount.value)
      );
    }
  }

  // Pass 3 — spread it, then convert each line at its own rate.
  // The last line absorbs the rounding residue so the shares sum exactly.
  let allocated = 0;
  const lines: CartLineBreakdown[] = afterLineDiscount.map((line, i) => {
    const isLast = i === afterLineDiscount.length - 1;

    let share: number;
    if (cartDiscountAmount === 0 || sumAfterLineDiscountsTTC <= 0) {
      share = 0;
    } else if (isLast) {
      share = roundCurrency(cartDiscountAmount - allocated);
    } else {
      share = roundCurrency(
        (cartDiscountAmount * line.ttcBeforeCartDiscount) / sumAfterLineDiscountsTTC
      );
      allocated = roundCurrency(allocated + share);
    }

    const totalTTC = roundCurrency(Math.max(0, line.ttcBeforeCartDiscount - share));
    const totalHT = calculatePriceHT(totalTTC, line.vatRate);
    const totalVAT = roundCurrency(totalTTC - totalHT);

    return {
      index: line.index,
      lineDiscountAmount: line.lineDiscountAmount,
      cartDiscountShare: share,
      totalDiscountAmount: roundCurrency(line.lineDiscountAmount + share),
      totalTTC,
      totalHT,
      totalVAT,
      vatRate: line.vatRate,
    };
  });

  const totalTTC = roundCurrency(lines.reduce((sum, l) => sum + l.totalTTC, 0));
  const subtotalHT = roundCurrency(lines.reduce((sum, l) => sum + l.totalHT, 0));
  // Derived, not summed, so HT + VAT always equals TTC to the centime.
  const totalVAT = roundCurrency(totalTTC - subtotalHT);

  return {
    totalQuantity,
    linesSubtotalTTC: roundCurrency(linesSubtotalTTC),
    linesDiscountTotal: roundCurrency(linesDiscountTotal),
    cartDiscountAmount: roundCurrency(cartDiscountAmount),
    totalDiscountAmount: roundCurrency(linesDiscountTotal + cartDiscountAmount),
    subtotalHT,
    totalVAT,
    totalTTC,
    lines,
  };
}

/**
 * Cart totals only. Thin wrapper over calculateCartBreakdown, kept for
 * callers that do not need the per-line figures.
 */
export function calculateCartTotals(
  items: CartItem[],
  cartDiscount?: CartDiscount
): Omit<CartBreakdown, "lines"> {
  const { lines, ...totals } = calculateCartBreakdown(items, cartDiscount);
  void lines;
  return totals;
}

/* -------------------------------------------------------------------------- */
/*  Repair quotes                                                              */
/* -------------------------------------------------------------------------- */

export interface QuoteInputAmounts {
  diagnosticFee: number;
  estimatedParts: number;
  estimatedLabor: number;
  otherFees: number;
  discount: number;
  vatRate?: number;
}

export interface QuoteTotals {
  discount: number;
  vatRate: number;
  subtotalHT: number;
  totalVAT: number;
  totalTTC: number;
}

/**
 * Quote arithmetic, in one place.
 *
 * createRepair, createQuoteRevision and the parts sync all have to agree on
 * these numbers; three inline copies is how they drift apart.
 */
export function calculateQuoteTotals(input: QuoteInputAmounts): QuoteTotals {
  const vatRate = input.vatRate || 20;
  const subtotalBrut =
    input.diagnosticFee + input.estimatedParts + input.estimatedLabor + input.otherFees;
  const discount = Math.min(subtotalBrut, Math.max(0, input.discount));
  const totalTTC = roundCurrency(Math.max(0, subtotalBrut - discount));
  const subtotalHT = calculatePriceHT(totalTTC, vatRate);
  const totalVAT = roundCurrency(totalTTC - subtotalHT);

  return { discount, vatRate, subtotalHT, totalVAT, totalTTC };
}

/**
 * Calculates change to give to customer for cash payments.
 */
export function calculateChangeDue(totalTTC: number, cashReceived: number): number {
  if (cashReceived < totalTTC) return 0;
  return roundCurrency(cashReceived - totalTTC);
}
