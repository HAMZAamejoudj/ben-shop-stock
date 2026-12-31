import { create } from "zustand";
import type {
  PurchaseOrder,
  PurchaseLine,
  PurchasePayment,
} from "@/types/purchases";
import { INITIAL_PURCHASE_ORDERS } from "@/data/mock/purchases-data";
import * as db from "@/lib/data/purchases";
import { reportSaveFailure } from "@/lib/data/save-failure";
import { useProductsStore } from "./products-store";
import { useInventoryStore } from "./inventory-store";
import { getLandedUnitCost, deriveStatus, getPurchaseTotals } from "@/lib/purchase-totals";

type Result = { success: boolean; error?: string };

export interface NewOrderLine {
  productId: string;
  quantityOrdered: number;
  unitCost: number;
}

export interface NewOrderInput {
  supplierName: string;
  expectedDate?: string;
  shippingCost: number;
  vatRate: number;
  notes?: string;
  lines: NewOrderLine[];
}

/** What of one line is being booked in now. */
export interface ReceiveLineInput {
  lineId: string;
  quantity: number;
}

interface PurchasesState {
  orders: PurchaseOrder[];

  /** كيجيب الكوموندات من الباز. كيتنادى مرة ملي كتحل لابليكاسيون. */
  loadPurchases: () => Promise<void>;

  getOrder: (id: string) => PurchaseOrder | undefined;
  createOrder: (input: NewOrderInput) => Promise<{ success: boolean; error?: string; order?: PurchaseOrder }>;
  updateOrder: (orderId: string, input: NewOrderInput) => Result;
  deleteOrder: (orderId: string) => Result;
  receiveDelivery: (
    orderId: string,
    received: ReceiveLineInput[],
    user?: string
  ) => Result;
  recordPayment: (
    orderId: string,
    payment: Omit<PurchasePayment, "id" | "date"> & { date?: string }
  ) => Result;
  setInvoiceNumber: (orderId: string, invoiceNumber: string) => Result;
  cancelOrder: (orderId: string) => Result;
  resetPurchases: () => void;
}


export const usePurchasesStore = create<PurchasesState>((set, get) => ({
  orders: INITIAL_PURCHASE_ORDERS,

  loadPurchases: async () => {
    set({ orders: await db.fetchPurchaseOrders() });
  },

  getOrder: (id) => get().orders.find((o) => o.id === id || o.reference === id),

  createOrder: async (input) => {
    if (!input.supplierName.trim()) {
      return { success: false, error: "Choisissez un fournisseur." };
    }
    if (input.lines.length === 0) {
      return { success: false, error: "Ajoutez au moins un article à la commande." };
    }

    const productsStore = useProductsStore.getState();
    const lines: PurchaseLine[] = [];

    for (const line of input.lines) {
      const product = productsStore.getProduct(line.productId);
      if (!product) {
        return { success: false, error: "Un des articles n'existe plus au catalogue." };
      }
      if (line.quantityOrdered <= 0) {
        return {
          success: false,
          error: `Quantité invalide pour "${product.name}".`,
        };
      }

      lines.push({
        id: crypto.randomUUID(),
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        quantityOrdered: line.quantityOrdered,
        quantityReceived: 0,
        unitCost: Math.max(0, line.unitCost),
      });
    }

    // الرقم من الباز: بون دو كوموند كيمشي للفورنيسور، وجوج
    // كوموندات بنفس الرقم كيخربقو الكونتابيليتي ديال جوج الجيهات.
    let reference: string;
    try {
      reference = await db.nextPurchaseReference();
    } catch {
      return {
        success: false,
        error: "ما قدرناش نجيبو رقم البون من الباز. تشيك الكونيكسيون وعاود جرّب.",
      };
    }

    const order: PurchaseOrder = {
      id: crypto.randomUUID(),
      reference,
      supplierName: input.supplierName.trim(),
      status: "ordered",
      orderDate: new Date().toISOString(),
      expectedDate: input.expectedDate,
      lines,
      shippingCost: Math.max(0, input.shippingCost),
      vatRate: input.vatRate || 20,
      payments: [],
      notes: input.notes?.trim() || undefined,
      createdBy: "Yassine B.",
    };

    const before = get().orders;
    set((state) => ({ orders: [order, ...state.orders] }));

    try {
      await db.insertPurchaseOrder(order);
    } catch (e) {
      set({ orders: before });
      reportSaveFailure("ما تسجلش البون", reference, e);
      return {
        success: false,
        error: e instanceof Error ? e.message : "ما تسجلش البون.",
      };
    }

    return { success: true, order };
  },

  /**
   * Books a delivery in: stock goes up, and each article's purchase price
   * is rewritten to what the goods actually landed at, shipping included.
   *
   * Every line is checked before anything moves. A delivery that is half
   * applied leaves the stock wrong in a way nobody notices until the next
   * count, so a bad quantity rejects the whole receipt.
   */
  receiveDelivery: (orderId, received, user = "Yassine B.") => {
    const order = get().orders.find((o) => o.id === orderId);
    if (!order) return { success: false, error: "Commande introuvable." };
    if (order.status === "cancelled") {
      return { success: false, error: "Cette commande est annulée." };
    }

    const toApply = received.filter((r) => r.quantity > 0);
    if (toApply.length === 0) {
      return { success: false, error: "Indiquez les quantités reçues." };
    }

    for (const entry of toApply) {
      const line = order.lines.find((l) => l.id === entry.lineId);
      if (!line) return { success: false, error: "Ligne de commande introuvable." };

      const outstanding = line.quantityOrdered - line.quantityReceived;
      if (entry.quantity > outstanding) {
        return {
          success: false,
          error: `"${line.productName}" : il ne reste que ${outstanding} unité(s) à recevoir sur cette commande.`,
        };
      }
    }

    const inventory = useInventoryStore.getState();
    const products = useProductsStore.getState();
    const nowISO = new Date().toISOString();

    const updatedLines = order.lines.map((line) => {
      const entry = toApply.find((r) => r.lineId === line.id);
      if (!entry) return line;

      inventory.recordMovement({
        productId: line.productId,
        type: "PURCHASE_RECEIPT",
        typeLabel: "Marchandise reçue",
        quantityDelta: entry.quantity,
        reason: `Réception sur commande ${order.reference} (${order.supplierName})`,
        reference: order.reference,
        user,
      });

      // Landed cost, not the raw line price: see getLandedUnitCost.
      products.updateProduct(line.productId, {
        purchasePrice: getLandedUnitCost(order, line),
        supplier: order.supplierName,
      });

      return { ...line, quantityReceived: line.quantityReceived + entry.quantity };
    });

    const updatedOrder: PurchaseOrder = { ...order, lines: updatedLines };
    const status = deriveStatus(updatedOrder);
    const receivedDate =
      status === "received" ? nowISO : updatedOrder.receivedDate;

    const before = get().orders;
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...updatedOrder, status, receivedDate } : o
      ),
    }));

    // الستوك ديجا تبدل عبر recordMovement فوق. اللي باقي هو الورقة:
    // شحال وصل من كل خط، وواش الكوموند كملات.
    Promise.all([
      ...updatedLines.map((l) => db.updateLineReceived(l.id, l.quantityReceived)),
      db.updateOrderStatus(orderId, status, receivedDate),
    ]).catch((e) => {
      set({ orders: before });
      reportSaveFailure("ما تسجلاتش الليفريزون", order.reference, e);
    });

    return { success: true };
  },

  recordPayment: (orderId, payment) => {
    const order = get().orders.find((o) => o.id === orderId);
    if (!order) return { success: false, error: "Commande introuvable." };
    if (payment.amount <= 0) {
      return { success: false, error: "Le montant doit être supérieur à zéro." };
    }

    // Paying more than the invoice is a typo, not a gift to the supplier.
    const { remaining } = getPurchaseTotals(order);
    if (payment.amount > remaining + 0.01) {
      return {
        success: false,
        error: `Il ne reste que ${remaining.toFixed(2)} DH à régler sur cette commande.`,
      };
    }

    const entry: PurchasePayment = {
      ...payment,
      id: crypto.randomUUID(),
      date: payment.date ?? new Date().toISOString(),
    };

    const before = get().orders;
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, payments: [...o.payments, entry] } : o
      ),
    }));

    db.insertPurchasePayment(orderId, entry).catch((e) => {
      // فلوس تخلصات للفورنيسور وما تسجلاتش: خاصها تبان.
      set({ orders: before });
      reportSaveFailure("ما تسجلش الخلاص", `${entry.amount} DH`, e);
    });

    return { success: true };
  },

  setInvoiceNumber: (orderId, invoiceNumber) => {
    const order = get().orders.find((o) => o.id === orderId);
    if (!order) return { success: false, error: "Commande introuvable." };

    const clean = invoiceNumber.trim();
    const before = get().orders;
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, invoiceNumber: clean || undefined } : o
      ),
    }));

    db.setInvoiceNumber(orderId, clean).catch((e) => {
      set({ orders: before });
      reportSaveFailure("ما تسجلش رقم الفاكتورة", order.reference, e);
    });
    return { success: true };
  },

  cancelOrder: (orderId: string) => {
    const order = get().orders.find((o) => o.id === orderId);
    if (!order) return { success: false, error: "Commande introuvable." };

    // Cancelling after a delivery would leave the received stock unexplained.
    const received = order.lines.reduce((n, l) => n + l.quantityReceived, 0);
    if (received > 0) {
      return {
        success: false,
        error: `Impossible d'annuler : ${received} article(s) de cette commande sont déjà entrés en stock.`,
      };
    }

    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, status: "cancelled" as const } : o
      ),
    }));
    return { success: true };
  },

  updateOrder: (orderId, input) => {
    const existing = get().orders.find((o) => o.id === orderId);
    if (!existing) return { success: false, error: "Commande introuvable." };
    if (!input.supplierName.trim()) {
      return { success: false, error: "Choisissez un fournisseur." };
    }
    if (input.lines.length === 0) {
      return { success: false, error: "Ajoutez au moins un article à la commande." };
    }

    const productsStore = useProductsStore.getState();
    const lines: PurchaseLine[] = [];

    for (const line of input.lines) {
      const product = productsStore.getProduct(line.productId);
      if (!product) {
        return { success: false, error: "Un des articles n'existe plus au catalogue." };
      }
      const prevLine = existing.lines.find((l) => l.productId === line.productId);
      const alreadyReceived = prevLine?.quantityReceived ?? 0;
      if (line.quantityOrdered <= 0 || line.quantityOrdered < alreadyReceived) {
        return {
          success: false,
          error: `Quantité invalide pour "${product.name}".`,
        };
      }

      lines.push({
        id: prevLine?.id ?? crypto.randomUUID(),
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        quantityOrdered: line.quantityOrdered,
        quantityReceived: alreadyReceived,
        unitCost: Math.max(0, line.unitCost),
      });
    }

    const updated: PurchaseOrder = {
      ...existing,
      supplierName: input.supplierName.trim(),
      expectedDate: input.expectedDate,
      shippingCost: Math.max(0, input.shippingCost),
      vatRate: input.vatRate || 20,
      notes: input.notes?.trim() || undefined,
      lines,
    };
    updated.status =
      existing.status === "cancelled" ? "cancelled" : deriveStatus(updated);

    const before = get().orders;
    set((state) => ({
      orders: state.orders.map((o) => (o.id === orderId ? updated : o)),
    }));

    db.updatePurchaseOrder(updated).catch((e) => {
      set({ orders: before });
      reportSaveFailure("ما تبدلش البون", updated.reference, e);
    });
    return { success: true };
  },

  deleteOrder: (orderId) => {
    const existing = get().orders.find((o) => o.id === orderId);
    if (!existing) return { success: false, error: "Commande introuvable." };

    const before = get().orders;
    set((state) => ({
      orders: state.orders.filter((o) => o.id !== orderId),
    }));

    db.deletePurchaseOrder(orderId).catch((e) => {
      set({ orders: before });
      reportSaveFailure("ما تمسحش البون", existing.reference, e);
    });
    return { success: true };
  },

  resetPurchases: () => {
    // من الباز، ماشي من الموك.
    db.fetchPurchaseOrders()
      .then((orders) => set({ orders }))
      .catch((e) => reportSaveFailure("ما قدرناش نعاودو نجيبو البونات", "", e));
  },
}));
