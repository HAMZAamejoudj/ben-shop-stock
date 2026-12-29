import { create } from "zustand";
import type {
  StockMovement,
  SerialUnit,
  InventoryCountSession,
  StockReceptionLine,
  ExitReason,
} from "@/types/inventory";
import {
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_SERIAL_UNITS,
  INITIAL_COUNT_SESSIONS,
} from "@/data/mock/inventory-data";
import { useProductsStore } from "./products-store";

interface RecordMovementInput {
  productId: string;
  type: StockMovement["type"];
  typeLabel: string;
  quantityDelta: number;
  reason: string;
  reference: string;
  location?: string;
  notes?: string;
  serials?: string[];
  user?: string;
}

interface RecordReceptionInput {
  reference: string;
  orderReference?: string;
  supplier: string;
  date: string;
  location: string;
  notes?: string;
  lines: StockReceptionLine[];
  user?: string;
}

interface RecordManualExitInput {
  productId: string;
  quantity: number;
  reason: ExitReason;
  location: string;
  reference?: string;
  notes?: string;
  user?: string;
}

interface RecordAdjustmentInput {
  productId: string;
  newQuantity: number;
  reason: string;
  reference?: string;
  notes?: string;
  user?: string;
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
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  movements: INITIAL_STOCK_MOVEMENTS,
  serialUnits: INITIAL_SERIAL_UNITS,
  countSessions: INITIAL_COUNT_SESSIONS,
  scannerOpen: false,
  selectedMovement: null,

  setScannerOpen: (open) => set({ scannerOpen: open }),
  setSelectedMovement: (mov) => set({ selectedMovement: mov }),

  recordMovement: (input) => {
    const productsStore = useProductsStore.getState();
    const product = productsStore.getProduct(input.productId);

    if (!product) {
      return { success: false, error: "Produit introuvable dans le catalogue." };
    }

    const previousQuantity = product.quantity;
    const newQuantity = previousQuantity + input.quantityDelta;

    if (newQuantity < 0) {
      return {
        success: false,
        error: `Opération impossible : le stock disponible (${previousQuantity}) est inférieur à la quantité demandée (${Math.abs(input.quantityDelta)}). Le stock ne peut pas être négatif.`,
      };
    }

    const now = new Date().toISOString();
    const movId = `mov-${Date.now().toString().slice(-6)}`;
    const unitCost = product.purchasePrice || 0;
    const totalCostDelta = input.quantityDelta * unitCost;

    const newMovement: StockMovement = {
      id: movId,
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      barcode: product.barcode,
      type: input.type,
      typeLabel: input.typeLabel,
      quantityDelta: input.quantityDelta,
      previousQuantity,
      newQuantity,
      unitCost,
      totalCostDelta,
      reason: input.reason,
      reference: input.reference || `MVT-${Date.now().toString().slice(-4)}`,
      createdAt: now,
      user: input.user || "Yassine B.",
      location: input.location || product.location || "Magasin Principal",
      notes: input.notes,
      serials: input.serials,
    };

    // Update product quantity in products store
    productsStore.updateProduct(product.id, {
      quantity: newQuantity,
      location: input.location || product.location,
    });

    // Prepend to movements
    set((state) => ({
      movements: [newMovement, ...state.movements],
    }));

    return { success: true, movement: newMovement };
  },

  recordReception: (input) => {
    const productsStore = useProductsStore.getState();
    const now = new Date().toISOString();
    const user = input.user || "Yassine B.";
    const createdMovements: StockMovement[] = [];
    const newSerials: SerialUnit[] = [];

    // First validate all lines
    for (const line of input.lines) {
      const product = productsStore.getProduct(line.productId);
      if (!product) {
        return { success: false, error: `Produit introuvable: ${line.productName}` };
      }

      if (line.quantity <= 0) {
        return { success: false, error: `La quantité reçue pour ${line.productName} doit être supérieure à 0.` };
      }

      if (line.trackingMode === "serial") {
        if (!line.serials || line.serials.length !== line.quantity) {
          return {
            success: false,
            error: `Le nombre de numéros de série renseigné (${line.serials?.length || 0}) ne correspond pas à la quantité reçue (${line.quantity}) pour ${line.productName}.`,
          };
        }

        // Check for duplicate serials within the batch
        const uniqueSerials = new Set(line.serials);
        if (uniqueSerials.size !== line.serials.length) {
          return {
            success: false,
            error: `Des doublons ont été détectés dans les numéros de série de ${line.productName}.`,
          };
        }

        // Check for duplicate serials with existing in_stock serials
        const existingSerials = get().serialUnits.filter((u) => u.status === "in_stock").map((u) => u.serialNumber.toLowerCase());
        for (const sn of line.serials) {
          if (existingSerials.includes(sn.toLowerCase())) {
            return {
              success: false,
              error: `Le numéro de série / IMEI "${sn}" existe déjà en stock dans le système.`,
            };
          }
        }
      }
    }

    // Process all lines
    for (const line of input.lines) {
      const product = productsStore.getProduct(line.productId)!;
      const previousQuantity = product.quantity;
      const newQuantity = previousQuantity + line.quantity;
      const unitCost = line.unitCost || product.purchasePrice || 0;
      const totalCostDelta = line.quantity * unitCost;
      const movId = `mov-rec-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 900 + 100)}`;

      const movement: StockMovement = {
        id: movId,
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        barcode: product.barcode,
        type: "PURCHASE_RECEIPT",
        typeLabel: "Réception fournisseur",
        quantityDelta: line.quantity,
        previousQuantity,
        newQuantity,
        unitCost,
        totalCostDelta,
        reason: `Réception bon de livraison ${input.reference} - Fournisseur ${input.supplier}`,
        reference: input.reference,
        createdAt: now,
        user,
        location: input.location,
        notes: input.notes,
        serials: line.serials,
      };

      createdMovements.push(movement);

      // Create serial units if applicable
      if (line.trackingMode === "serial" && line.serials) {
        line.serials.forEach((sn, idx) => {
          newSerials.push({
            id: `sn-${Date.now().toString().slice(-6)}-${idx}`,
            productId: product.id,
            serialNumber: sn,
            status: "in_stock",
            location: input.location,
            receiptReference: input.reference,
            createdAt: now,
          });
        });
      }

      // Update product quantity and purchase price in products store
      productsStore.updateProduct(product.id, {
        quantity: newQuantity,
        purchasePrice: unitCost,
        location: input.location,
      });
    }

    set((state) => ({
      movements: [...createdMovements, ...state.movements],
      serialUnits: [...newSerials, ...state.serialUnits],
    }));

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
    const allProducts = productsStore.products;

    const filtered =
      category && category !== "all"
        ? allProducts.filter((p) => p.category === category)
        : allProducts;

    const id = `cnt-${Date.now().toString().slice(-4)}`;
    const sessionCount = get().countSessions.length + 1;
    const ref = `INV-PHY-${new Date().getFullYear()}-${sessionCount.toString().padStart(2, "0")}`;
    const now = new Date().toISOString();

    const items = filtered.map((p) => ({
      productId: p.id,
      productName: p.name,
      sku: p.sku,
      barcode: p.barcode,
      category: p.category,
      location: p.location || location || "Magasin Principal",
      expectedQuantity: p.quantity,
      countedQuantity: p.quantity, // initially matches expected
      difference: 0,
      unitCost: p.purchasePrice || 0,
      financialDifference: 0,
    }));

    const totalExpected = items.reduce((sum, item) => sum + item.expectedQuantity, 0);

    const newSession: InventoryCountSession = {
      id,
      reference: ref,
      title,
      status: "in_progress",
      category: category === "all" ? "Tous les produits" : category,
      location: location || "Magasin Principal",
      createdAt: now,
      user: "Yassine B.",
      totalExpected,
      totalCounted: totalExpected,
      totalDiscrepancyQuantity: 0,
      totalDiscrepancyValueHT: 0,
      notes,
      items,
    };

    set((state) => ({
      countSessions: [newSession, ...state.countSessions],
    }));

    return id;
  },

  updateCountItem: (sessionId, productId, countedQuantity, notes) => {
    set((state) => {
      const updatedSessions = state.countSessions.map((session) => {
        if (session.id !== sessionId) return session;

        const updatedItems = session.items.map((item) => {
          if (item.productId !== productId) return item;

          const diff = countedQuantity - item.expectedQuantity;
          const finDiff = diff * item.unitCost;

          return {
            ...item,
            countedQuantity,
            difference: diff,
            financialDifference: finDiff,
            notes: notes !== undefined ? notes : item.notes,
          };
        });

        const totalCounted = updatedItems.reduce((acc, it) => acc + it.countedQuantity, 0);
        const totalDiscrepancyQuantity = updatedItems.reduce((acc, it) => acc + it.difference, 0);
        const totalDiscrepancyValueHT = updatedItems.reduce(
          (acc, it) => acc + it.financialDifference,
          0
        );

        return {
          ...session,
          items: updatedItems,
          totalCounted,
          totalDiscrepancyQuantity,
          totalDiscrepancyValueHT,
        };
      });

      return { countSessions: updatedSessions };
    });
  },

  approveAndApplyCountSession: (sessionId, user = "Yassine B.") => {
    const session = get().countSessions.find((s) => s.id === sessionId);
    if (!session) {
      return { success: false, error: "Session d'inventaire introuvable." };
    }

    if (session.status === "completed") {
      return { success: false, error: "Cette session d'inventaire a déjà été clôturée et appliquée." };
    }

    const now = new Date().toISOString();
    const createdMovements: StockMovement[] = [];
    const productsStore = useProductsStore.getState();

    for (const item of session.items) {
      if (item.difference !== 0) {
        const product = productsStore.getProduct(item.productId);
        if (product) {
          const previousQuantity = product.quantity;
          const newQuantity = item.countedQuantity;
          const movId = `mov-adj-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 900 + 100)}`;

          const movement: StockMovement = {
            id: movId,
            productId: product.id,
            productName: product.name,
            sku: product.sku,
            barcode: product.barcode,
            type: "ADJUSTMENT",
            typeLabel: "Ajustement d'inventaire",
            quantityDelta: item.difference,
            previousQuantity,
            newQuantity,
            unitCost: item.unitCost,
            totalCostDelta: item.financialDifference,
            reason: `Inventaire physique clôturé: ${session.reference} (${session.title})`,
            reference: session.reference,
            createdAt: now,
            user,
            location: item.location,
            notes: item.notes || `Régularisation écart ${item.difference > 0 ? "+" : ""}${item.difference} unités`,
          };

          createdMovements.push(movement);

          // Update product quantity in products store
          productsStore.updateProduct(product.id, {
            quantity: newQuantity,
          });
        }
      }
    }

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

  resetInventory: () => {
    set({
      movements: INITIAL_STOCK_MOVEMENTS,
      serialUnits: INITIAL_SERIAL_UNITS,
      countSessions: INITIAL_COUNT_SESSIONS,
      selectedMovement: null,
    });
  },
}));
