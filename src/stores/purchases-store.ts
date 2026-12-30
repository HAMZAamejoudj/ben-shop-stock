import { create } from "zustand";
import type {
  PurchaseOrder,
  PurchaseLine,
  PurchasePayment,
} from "@/types/purchases";
import { INITIAL_PURCHASE_ORDERS } from "@/data/mock/purchases-data";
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

  getOrder: (id: string) => PurchaseOrder | undefined;
  createOrder: (input: NewOrderInput) => { success: boolean; error?: string; order?: PurchaseOrder };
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

/**
 * Next sequential reference.
 *
 * Purchase orders are internal paperwork, so a simple per-year counter is
 * enough — unlike the sale receipts, which the tax office cares about and
 * which still need the database to be numbered safely.
 */
function nextReference(orders: PurchaseOrder[]): string {
  const year = new Date().getFullYear();
  const prefix = `BC-${year}-`;
  const highest = orders
    .filter((o) => o.reference.startsWith(prefix))
    .reduce((max, o) => {
      const n = parseInt(o.reference.slice(prefix.length), 10);
      return Number.isFinite(n) && n > max ? n : max;
    }, 0);

  return `${prefix}${String(highest + 1).padStart(4, "0")}`;
}

export const usePurchasesStore = create<PurchasesState>((set, get) => ({
  orders: INITIAL_PURCHASE_ORDERS,

  getOrder: (id) => get().orders.find((o) => o.id === id || o.reference === id),

  createOrder: (input) => {
    if (!input.supplierName.trim()) {
      return { success: false, error: "Choisissez un fournisseur." };
    }
    if (input.lines.length === 0) {
      return { success: false, error: "Ajoutez au moins un article à la commande." };
    }

    const productsStore = useProductsStore.getState();
    const lines: PurchaseLine[] = [];

    for (const [index, line] of input.lines.entries()) {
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
        id: `pol-${Date.now()}-${index}`,
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        quantityOrdered: line.quantityOrdered,
        quantityReceived: 0,
        unitCost: Math.max(0, line.unitCost),
      });
    }

    const order: PurchaseOrder = {
      id: `po-${Date.now().toString().slice(-6)}`,
      reference: nextReference(get().orders),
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

    set((state) => ({ orders: [order, ...state.orders] }));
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

    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId
          ? {
              ...updatedOrder,
              status,
              receivedDate: status === "received" ? nowISO : o.receivedDate,
            }
          : o
      ),
    }));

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
      id: `pp-${Date.now().toString().slice(-6)}`,
      date: payment.date ?? new Date().toISOString(),
    };

    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, payments: [...o.payments, entry] } : o
      ),
    }));

    return { success: true };
  },

  setInvoiceNumber: (orderId, invoiceNumber) => {
    const order = get().orders.find((o) => o.id === orderId);
    if (!order) return { success: false, error: "Commande introuvable." };

    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId
          ? { ...o, invoiceNumber: invoiceNumber.trim() || undefined }
          : o
      ),
    }));
    return { success: true };
  },

  cancelOrder: (orderId) => {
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

  resetPurchases: () => set({ orders: INITIAL_PURCHASE_ORDERS }),
}));
