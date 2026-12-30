import { roundCurrency } from "@/lib/pricing";
import type { PurchaseOrder, PurchaseLine } from "@/types/purchases";

export interface PurchaseTotals {
  /** Goods only, before shipping. */
  goodsHT: number;
  shippingCost: number;
  subtotalHT: number;
  totalVAT: number;
  totalTTC: number;
  totalPaid: number;
  remaining: number;
  quantityOrdered: number;
  quantityReceived: number;
  /** 0–100, by quantity, not by line. */
  receivedPercent: number;
}

/** One order's arithmetic, in one place. */
export function getPurchaseTotals(order: PurchaseOrder): PurchaseTotals {
  let goodsHT = 0;
  let quantityOrdered = 0;
  let quantityReceived = 0;

  for (const line of order.lines) {
    goodsHT += line.unitCost * line.quantityOrdered;
    quantityOrdered += line.quantityOrdered;
    quantityReceived += line.quantityReceived;
  }

  goodsHT = roundCurrency(goodsHT);
  const subtotalHT = roundCurrency(goodsHT + order.shippingCost);
  const totalVAT = roundCurrency((subtotalHT * order.vatRate) / 100);
  const totalTTC = roundCurrency(subtotalHT + totalVAT);
  const totalPaid = roundCurrency(
    order.payments.reduce((sum, p) => sum + p.amount, 0)
  );

  return {
    goodsHT,
    shippingCost: order.shippingCost,
    subtotalHT,
    totalVAT,
    totalTTC,
    totalPaid,
    remaining: roundCurrency(Math.max(0, totalTTC - totalPaid)),
    quantityOrdered,
    quantityReceived,
    receivedPercent:
      quantityOrdered > 0
        ? Math.round((quantityReceived / quantityOrdered) * 100)
        : 0,
  };
}

/**
 * What one unit really costs once shipping is counted in.
 *
 * Buy 10 screens at 400 DH with 600 DH of transport and the screens cost
 * 460 DH each, not 400. Selling off the 400 is how a shop works all month
 * for nothing, so the receipt writes this figure to the article's
 * purchase price, never the raw line cost.
 */
export function getLandedUnitCost(
  order: PurchaseOrder,
  line: PurchaseLine
): number {
  const goodsHT = order.lines.reduce(
    (sum, l) => sum + l.unitCost * l.quantityOrdered,
    0
  );
  if (goodsHT <= 0 || order.shippingCost <= 0 || line.quantityOrdered <= 0) {
    return roundCurrency(line.unitCost);
  }

  // Shipping is split by what each line is worth, not by how many pieces:
  // a carton of cables does not carry the freight of a laptop.
  const lineValue = line.unitCost * line.quantityOrdered;
  const share = (order.shippingCost * lineValue) / goodsHT;
  return roundCurrency(line.unitCost + share / line.quantityOrdered);
}

/** Status after a delivery, derived from the quantities rather than typed. */
export function deriveStatus(order: PurchaseOrder): PurchaseOrder["status"] {
  if (order.status === "cancelled" || order.status === "draft") return order.status;

  const ordered = order.lines.reduce((n, l) => n + l.quantityOrdered, 0);
  const received = order.lines.reduce((n, l) => n + l.quantityReceived, 0);

  if (received <= 0) return "ordered";
  if (received >= ordered) return "received";
  return "partial";
}
