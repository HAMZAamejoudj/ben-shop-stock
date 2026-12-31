import { create } from "zustand";
import type {
  StockMovement,
  SerialUnit,
  InventoryCountSession,
} from "@/types/inventory";
import { useProductsStore } from "./products-store";
import * as db from "@/lib/data/inventory";
import { reportSaveFailure } from "@/lib/data/save-failure";
import {
  type RecordMovementInput,
  type RecordReceptionInput,
  type RecordManualExitInput,
  type RecordAdjustmentInput,
  buildMovementFromInput,
  validateReceptionLines,
  processReceptionLines,
  buildCountSession,
  applyCountItemUpdate,
  applyCountSessionApproval,
} from "./inventory-store-helpers";

/**
 * كيصيفط حركة للباز.
 *
 * الكمية ديال السلعة كتتبدّل غير ف apply_stock_movement()، ماشي ف
 * products.quantity نيشان — كاين trigger ف الباز كيرفض ذاك. فإلا
 * طاحت هاد الكتابة، الشاشة كتبقى كتبان أن الستوك تبدّل وهو ما تبدّلش.
 * حيت هاكا كنرجعو كلشي لور وكنقولو بصوت عالي.
 */
function pushMovement(
  movement: StockMovement,
  rollback: () => void,
  subject: string
) {
  db.applyMovement({
    productId: movement.productId,
    type: movement.type,
    delta: movement.quantityDelta,
    reason: movement.reason,
    reference: movement.reference,
    unitCost: movement.unitCost,
    serials: movement.serials,
    location: movement.location,
    notes: movement.notes,
  }).catch((e) => {
    rollback();
    reportSaveFailure("ما تسجلاتش حركة الستوك", subject, e);
  });
}

interface InventoryState {
  movements: StockMovement[];
  serialUnits: SerialUnit[];
  countSessions: InventoryCountSession[];

  // Global scanner modal state
  scannerOpen: boolean;
  setScannerOpen: (open: boolean) => void;

  // Selected movement for inspection drawer
  selectedMovement: StockMovement | null;
  setSelectedMovement: (mov: StockMovement | null) => void;

  // Core Stock Actions
  recordMovement: (input: RecordMovementInput) => { success: boolean; error?: string; movement?: StockMovement };
  recordReception: (input: RecordReceptionInput) => { success: boolean; error?: string };
  recordManualExit: (input: RecordManualExitInput) => { success: boolean; error?: string; movement?: StockMovement };
  recordAdjustment: (input: RecordAdjustmentInput) => { success: boolean; error?: string; movement?: StockMovement };

  // Physical Inventory Sessions
  createCountSession: (title: string, category: string, location: string, notes?: string) => string;
  updateCountItem: (sessionId: string, productId: string, countedQuantity: number, notes?: string) => void;
  approveAndApplyCountSession: (sessionId: string, user?: string) => { success: boolean; error?: string };
  deleteCountSession: (sessionId: string) => void;

  // Serial Unit Actions
  addSerialUnits: (units: SerialUnit[]) => void;
  updateSerialStatus: (serialNumber: string, status: SerialUnit["status"]) => void;

  // Reset
  resetInventory: () => void;

  /** كيجيب الحركات ولارقام السيري من الباز */
  loadFromDb: () => Promise<void>;
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  movements: [],
  serialUnits: [],
  countSessions: [],
  scannerOpen: false,
  selectedMovement: null,

  loadFromDb: async () => {
    const [movements, serialUnits] = await Promise.all([
      db.fetchMovements(),
      db.fetchSerialUnits(),
    ]);
    set({ movements, serialUnits });
  },

  setScannerOpen: (open) => set({ scannerOpen: open }),
  setSelectedMovement: (mov) => set({ selectedMovement: mov }),

  recordMovement: (input) => {
    const productsStore = useProductsStore.getState();
    const product = productsStore.getProduct(input.productId);

    if (!product) {
      return { success: false, error: "Produit introuvable dans le catalogue." };
    }

    const previousQuantity = product.quantity;
    if (previousQuantity + input.quantityDelta < 0) {
      return {
        success: false,
        error: `Opération impossible : le stock disponible (${previousQuantity}) est inférieur à la quantité demandée (${Math.abs(input.quantityDelta)}). Le stock ne peut pas être négatif.`,
      };
    }

    const { movement, newQuantity, updatedPurchasePrice } = buildMovementFromInput(product, input);

    productsStore.updateProduct(
      product.id,
      {
        quantity: newQuantity,
        purchasePrice: updatedPurchasePrice,
        location: input.location || product.location,
      },
      { fromMovement: true }
    );

    set((state) => ({
      movements: [movement, ...state.movements],
    }));

    pushMovement(
      movement,
      () => {
        productsStore.updateProduct(
          product.id,
          {
            quantity: previousQuantity,
            purchasePrice: product.purchasePrice,
          },
          { fromMovement: true }
        );
        set((state) => ({
          movements: state.movements.filter((m) => m.id !== movement.id),
        }));
      },
      product.name
    );

    return { success: true, movement };
  },

  recordReception: (input) => {
    const productsStore = useProductsStore.getState();
    const validationError = validateReceptionLines(input.lines, productsStore, get().serialUnits);
    if (validationError) {
      return { success: false, error: validationError };
    }

    const { createdMovements, newSerials } = processReceptionLines(input, productsStore);

    set((state) => ({
      movements: [...createdMovements, ...state.movements],
      serialUnits: [...newSerials, ...state.serialUnits],
    }));

    for (const movement of createdMovements) {
      pushMovement(
        movement,
        () => {
          productsStore.updateProduct(
            movement.productId,
            {
              quantity: movement.previousQuantity,
            },
            { fromMovement: true }
          );
          set((state) => ({
            movements: state.movements.filter((m) => m.id !== movement.id),
            serialUnits: state.serialUnits.filter(
              (u) => !(movement.serials ?? []).includes(u.serialNumber)
            ),
          }));
        },
        movement.productName
      );
    }

    return { success: true };
  },

  recordManualExit: (input) => {
    const productsStore = useProductsStore.getState();
    const product = productsStore.getProduct(input.productId);

    if (!product) {
      return { success: false, error: "Produit introuvable dans le catalogue." };
    }

    if (input.quantity <= 0) {
      return { success: false, error: "La quantité sortie doit être supérieure à zéro." };
    }

    if (product.quantity < input.quantity) {
      return {
        success: false,
        error: `Stock insuffisant : vous tentez de sortir ${input.quantity} unité(s), mais seulement ${product.quantity} unité(s) sont disponibles.`,
      };
    }

    const type: StockMovement["type"] =
      input.reason === "Produit endommagé" ? "DAMAGE_OUT" : "MANUAL_OUT";
    const typeLabel =
      input.reason === "Produit endommagé" ? "Sortie dommage / SAV" : "Sortie manuelle";

    const ref = input.reference || `SRT-${Date.now().toString().slice(-4)}`;

    return get().recordMovement({
      productId: product.id,
      type,
      typeLabel,
      quantityDelta: -input.quantity,
      reason: input.reason,
      reference: ref,
      location: input.location || product.location,
      notes: input.notes,
      user: input.user || "Yassine B.",
    });
  },

  recordAdjustment: (input) => {
    const productsStore = useProductsStore.getState();
    const product = productsStore.getProduct(input.productId);

    if (!product) {
      return { success: false, error: "Produit introuvable." };
    }

    if (input.newQuantity < 0) {
      return { success: false, error: "Le stock ajusté ne peut pas être négatif." };
    }

    const delta = input.newQuantity - product.quantity;

    if (delta === 0) {
      return { success: true };
    }

    const ref = input.reference || `AJU-${Date.now().toString().slice(-4)}`;

    return get().recordMovement({
      productId: product.id,
      type: "ADJUSTMENT",
      typeLabel: "Ajustement d'inventaire",
      quantityDelta: delta,
      reason: input.reason || "Régularisation manuelle de stock",
      reference: ref,
      notes: input.notes,
      user: input.user || "Yassine B.",
    });
  },

  createCountSession: (title, category, location, notes) => {
    const productsStore = useProductsStore.getState();
    const newSession = buildCountSession(
      title,
      category,
      location,
      notes,
      productsStore.products,
      get().countSessions.length
    );

    set((state) => ({
      countSessions: [newSession, ...state.countSessions],
    }));

    return newSession.id;
  },

  updateCountItem: (sessionId, productId, countedQuantity, notes) => {
    set((state) => ({
      countSessions: applyCountItemUpdate(
        state.countSessions,
        sessionId,
        productId,
        countedQuantity,
        notes
      ),
    }));
  },

  approveAndApplyCountSession: (sessionId, user = "Yassine B.") => {
    const session = get().countSessions.find((s) => s.id === sessionId);
    if (!session) {
      return { success: false, error: "Session d'inventaire introuvable." };
    }

    if (session.status === "completed") {
      return { success: false, error: "Cette session d'inventaire a déjà été clôturée et appliquée." };
    }

    const productsStore = useProductsStore.getState();
    const { createdMovements, now } = applyCountSessionApproval(session, productsStore, user);

    set((state) => ({
      movements: [...createdMovements, ...state.movements],
      countSessions: state.countSessions.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              status: "completed",
              completedAt: now,
            }
          : s
      ),
    }));

    return { success: true };
  },

  deleteCountSession: (sessionId) => {
    set((state) => ({
      countSessions: state.countSessions.filter((s) => s.id !== sessionId),
    }));
  },

  addSerialUnits: (units) => {
    set((state) => ({
      serialUnits: [...units, ...state.serialUnits],
    }));
  },

  updateSerialStatus: (serialNumber, status) => {
    set((state) => ({
      serialUnits: state.serialUnits.map((u) =>
        u.serialNumber.toLowerCase() === serialNumber.toLowerCase()
          ? { ...u, status }
          : u
      ),
    }));
  },

  /**
   * كيعاود يجيب الحركات من الباز. ماشي "مسح" — جورنال الستوك ما
   * كيتمسحش، حيت هو اللي كيوري من فين جا كل تبديل.
   */
  resetInventory: () => {
    set({ countSessions: [], selectedMovement: null });
    void get().loadFromDb();
  },
}));
