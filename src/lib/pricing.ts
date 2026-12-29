import type { CartItem, CartDiscount } from "@/types/sales";

/**
 * Rounds a monetary amount to 2 decimal places to avoid floating-point inaccuracies.
 */
export function roundCurrency(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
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

/**
 * Calculates complete cart totals with item discounts and global cart discount.
 */
export function calculateCartTotals(
  items: CartItem[],
  cartDiscount?: CartDiscount
): {
  totalQuantity: number;
  linesSubtotalTTC: number;
  linesDiscountTotal: number;
  cartDiscountAmount: number;
  totalDiscountAmount: number;
  subtotalHT: number;
  totalVAT: number;
  totalTTC: number;
} {
  let totalQuantity = 0;
  let linesSubtotalTTC = 0;
  let linesDiscountTotal = 0;
  let sumAfterLineDiscountsTTC = 0;

  for (const item of items) {
    totalQuantity += item.quantity;
    const baseLine = item.unitPrice * item.quantity;
    linesSubtotalTTC += baseLine;

    const lineCalc = calculateLineTotals(item);
    linesDiscountTotal += lineCalc.discountAmount;
    sumAfterLineDiscountsTTC += lineCalc.totalTTC;
  }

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

  const finalTotalTTC = roundCurrency(
    Math.max(0, sumAfterLineDiscountsTTC - cartDiscountAmount)
  );
  const totalDiscountAmount = roundCurrency(
    linesDiscountTotal + cartDiscountAmount
  );

  // Compute total HT and VAT proportionally
  // Default to 20% VAT if no items, otherwise average VAT rate
  const avgVatRate =
    items.length > 0
      ? items.reduce((acc, it) => acc + it.vatRate * it.quantity, 0) /
        totalQuantity
      : 20;

  const subtotalHT = calculatePriceHT(finalTotalTTC, avgVatRate);
  const totalVAT = roundCurrency(finalTotalTTC - subtotalHT);

  return {
    totalQuantity,
    linesSubtotalTTC: roundCurrency(linesSubtotalTTC),
    linesDiscountTotal: roundCurrency(linesDiscountTotal),
    cartDiscountAmount: roundCurrency(cartDiscountAmount),
    totalDiscountAmount,
    subtotalHT,
    totalVAT,
    totalTTC: finalTotalTTC,
  };
}

/**
 * Calculates change to give to customer for cash payments.
 */
export function calculateChangeDue(totalTTC: number, cashReceived: number): number {
  if (cashReceived < totalTTC) return 0;
  return roundCurrency(cashReceived - totalTTC);
}
