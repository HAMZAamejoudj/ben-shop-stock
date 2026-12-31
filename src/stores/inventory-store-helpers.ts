import type {
  StockMovement,
  SerialUnit,
  InventoryCountSession,
  StockReceptionLine,
  ExitReason,
} from "@/types/inventory";
import type { Product } from "@/types/product";
import { resolveUpdatedPurchasePrice, type CostUpdateStrategy } from "@/lib/pricing";

export interface RecordMovementInput {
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
  unitCost?: number;
  costStrategy?: CostUpdateStrategy;
}

export interface RecordReceptionInput {
  reference: string;
  orderReference?: string;
  supplier: string;
  date: string;
  location: string;
  notes?: string;
  lines: StockReceptionLine[];
  user?: string;
  costStrategy?: CostUpdateStrategy;
}

export interface RecordManualExitInput {
  productId: string;
  quantity: number;
  reason: ExitReason;
  location: string;
  reference?: string;
  notes?: string;
  user?: string;
}

export interface RecordAdjustmentInput {
  productId: string;
  newQuantity: number;
  reason: string;
  reference?: string;
  notes?: string;
  user?: string;
}

interface ProductsStoreLike {
  products: Product[];
  getProduct: (id: string) => Product | undefined;
  updateProduct: (id: string, updates: Partial<Product>) => void;
}

export function buildMovementFromInput(
  product: Product,
  input: RecordMovementInput
): { movement: StockMovement; newQuantity: number; updatedPurchasePrice: number } {
  const previousQuantity = product.quantity;
  const newQuantity = previousQuantity + input.quantityDelta;
  const now = new Date().toISOString();
  const movId = `mov-${Date.now().toString().slice(-6)}`;
  const unitCost =
    input.unitCost !== undefined && input.unitCost >= 0
      ? input.unitCost
      : product.purchasePrice || 0;
  const totalCostDelta = input.quantityDelta * unitCost;

  const updatedPurchasePrice =
    input.quantityDelta > 0 && input.unitCost !== undefined && input.unitCost >= 0
      ? resolveUpdatedPurchasePrice(
          previousQuantity,
          product.purchasePrice || 0,
          input.quantityDelta,
          input.unitCost,
          input.costStrategy ?? "cump"
        )
      : product.purchasePrice;

  const movement: StockMovement = {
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
    location: input.location || product.location || "المحل الكبير",
    notes: input.notes,
    serials: input.serials,
  };

  return { movement, newQuantity, updatedPurchasePrice };
}

export function validateReceptionLines(
  lines: StockReceptionLine[],
  productsStore: ProductsStoreLike,
  existingSerialUnits: SerialUnit[]
): string | null {
  const existingSerials = existingSerialUnits
    .filter((u) => u.status === "in_stock")
    .map((u) => u.serialNumber.toLowerCase());

  for (const line of lines) {
    const product = productsStore.getProduct(line.productId);
    if (!product) {
      return `Produit introuvable: ${line.productName}`;
    }

    if (line.quantity <= 0) {
      return `La quantité reçue pour ${line.productName} doit être supérieure à 0.`;
    }

    if (line.trackingMode === "serial") {
      if (!line.serials || line.serials.length !== line.quantity) {
        return `Le nombre de numéros de série renseigné (${line.serials?.length || 0}) ne correspond pas à la quantité reçue (${line.quantity}) pour ${line.productName}.`;
      }

      const uniqueSerials = new Set(line.serials);
      if (uniqueSerials.size !== line.serials.length) {
        return `Des doublons ont été détectés dans les numéros de série de ${line.productName}.`;
      }

      for (const sn of line.serials) {
        if (existingSerials.includes(sn.toLowerCase())) {
          return `Le numéro de série / IMEI "${sn}" existe déjà en stock dans le système.`;
        }
      }
    }
  }

  return null;
}

export function processReceptionLines(
  input: RecordReceptionInput,
  productsStore: ProductsStoreLike
): { createdMovements: StockMovement[]; newSerials: SerialUnit[] } {
  const now = new Date().toISOString();
  const user = input.user || "Yassine B.";
  const createdMovements: StockMovement[] = [];
  const newSerials: SerialUnit[] = [];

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

    const updatedPurchasePrice = resolveUpdatedPurchasePrice(
      previousQuantity,
      product.purchasePrice || 0,
      line.quantity,
      unitCost,
      input.costStrategy ?? "cump"
    );

    productsStore.updateProduct(product.id, {
      quantity: newQuantity,
      purchasePrice: updatedPurchasePrice,
      location: input.location,
    });
  }

  return { createdMovements, newSerials };
}

export function buildCountSession(
  title: string,
  category: string,
  location: string,
  notes: string | undefined,
  allProducts: Product[],
  existingSessionCount: number
): InventoryCountSession {
  const filtered =
    category && category !== "all"
      ? allProducts.filter((p) => p.category === category)
      : allProducts;

  const id = `cnt-${Date.now().toString().slice(-4)}`;
  const sessionCount = existingSessionCount + 1;
  const ref = `INV-PHY-${new Date().getFullYear()}-${sessionCount.toString().padStart(2, "0")}`;
  const now = new Date().toISOString();

  const items = filtered.map((p) => ({
    productId: p.id,
    productName: p.name,
    sku: p.sku,
    barcode: p.barcode,
    category: p.category,
    location: p.location || location || "المحل الكبير",
    expectedQuantity: p.quantity,
    countedQuantity: p.quantity,
    difference: 0,
    unitCost: p.purchasePrice || 0,
    financialDifference: 0,
  }));

  const totalExpected = items.reduce((sum, item) => sum + item.expectedQuantity, 0);

  return {
    id,
    reference: ref,
    title,
    status: "in_progress",
    category: category === "all" ? "Tous les produits" : category,
    location: location || "المحل الكبير",
    createdAt: now,
    user: "Yassine B.",
    totalExpected,
    totalCounted: totalExpected,
    totalDiscrepancyQuantity: 0,
    totalDiscrepancyValueHT: 0,
    notes,
    items,
  };
}

export function applyCountItemUpdate(
  sessions: InventoryCountSession[],
  sessionId: string,
  productId: string,
  countedQuantity: number,
  notes?: string
): InventoryCountSession[] {
  return sessions.map((session) => {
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
}

export function applyCountSessionApproval(
  session: InventoryCountSession,
  productsStore: ProductsStoreLike,
  user: string
): { createdMovements: StockMovement[]; now: string } {
  const now = new Date().toISOString();
  const createdMovements: StockMovement[] = [];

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
        productsStore.updateProduct(product.id, { quantity: newQuantity });
      }
    }
  }

  return { createdMovements, now };
}
