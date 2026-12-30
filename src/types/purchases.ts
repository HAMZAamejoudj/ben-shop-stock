/** Buying stock in: what was ordered, what actually turned up, what is owed. */

export type PurchaseStatus =
  | "draft"
  | "ordered"
  | "partial"
  | "received"
  | "cancelled";

export type PurchasePaymentStatus = "unpaid" | "partial" | "paid";

export interface PurchaseLine {
  id: string;
  productId: string;
  /** Kept on the line so the order still reads right if the article changes. */
  productName: string;
  sku: string;
  quantityOrdered: number;
  /** Rises as deliveries come in; never above quantityOrdered. */
  quantityReceived: number;
  /** HT, in DH, as invoiced by the supplier. */
  unitCost: number;
}

export interface PurchasePayment {
  id: string;
  date: string;
  amount: number;
  method: "cash" | "virement" | "cheque" | "traite";
  reference?: string;
}

export interface PurchaseOrder {
  id: string;
  /** BC-2026-0001 — sequential, shown to the supplier. */
  reference: string;
  supplierName: string;
  status: PurchaseStatus;
  orderDate: string;
  /** What the supplier promised. */
  expectedDate?: string;
  /** Set when the last line is fully received. */
  receivedDate?: string;
  lines: PurchaseLine[];
  /** Transport, customs, handling — spread over the lines as landed cost. */
  shippingCost: number;
  vatRate: number;
  /** Supplier's own invoice number, once it arrives. */
  invoiceNumber?: string;
  payments: PurchasePayment[];
  notes?: string;
  createdBy: string;
}

export const PURCHASE_STATUS_LABEL: Record<PurchaseStatus, string> = {
  draft: "مازال مسوّدة",
  ordered: "تكوماندات",
  partial: "وصلات شي منها",
  received: "وصلات كاملة",
  cancelled: "تلغات",
};

export const PAYMENT_METHOD_LABEL: Record<PurchasePayment["method"], string> = {
  cash: "كاش",
  virement: "فيرمون بانكير",
  cheque: "شيك",
  traite: "ترات",
};
