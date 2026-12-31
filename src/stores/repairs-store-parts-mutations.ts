import type {
  RepairRecord,
  RepairPart,
  RepairActivity,
} from "@/types/repairs";
import { useProductsStore } from "./products-store";
import { useInventoryStore } from "./inventory-store";
import { repriceQuoteFromParts } from "./repairs-store-helpers";

type MutationResult = { success: boolean; error?: string };

export function applyAddPart(
  repairs: RepairRecord[],
  repair: RepairRecord,
  { productId, quantity, unitPrice }: { productId: string; quantity: number; unitPrice?: number }
): { repairs?: RepairRecord[]; result: MutationResult } {
  const product = useProductsStore.getState().getProduct(productId);
  if (!product) {
    return { result: { success: false, error: "Pièce / Produit introuvable dans le catalogue." } };
  }
  if (quantity <= 0) {
    return { result: { success: false, error: "La quantité doit être supérieure à zéro." } };
  }
  if (quantity > product.quantity) {
    return {
      result: {
        success: false,
        error: `Stock insuffisant : ${product.quantity} unité(s) disponibles en magasin pour "${product.name}".`,
      },
    };
  }

  const priceTTC = unitPrice !== undefined ? unitPrice : (product.promotionalPrice || product.salePrice);
  const newPart: RepairPart = {
    id: `part-${Date.now().toString().slice(-4)}`,
    repairId: repair.id,
    productId: product.id,
    productName: product.name,
    sku: product.sku,
    quantity,
    unitCost: product.purchasePrice || 0,
    unitPrice: priceTTC,
    status: "planned",
    isConsumed: false,
  };

  const nowISO = new Date().toISOString();
  const activity: RepairActivity = {
    id: `act-${Date.now()}`,
    repairId: repair.id,
    action: "PART_PLANNED",
    description: `Pièce prévue ajoutée au dossier : ${quantity}x "${product.name}" (Stock actuel : ${product.quantity}).`,
    timestamp: nowISO,
    actor: "Technicien Atelier",
  };

  const nextParts = [...repair.parts, newPart];
  const reprice = repriceQuoteFromParts(repair, nextParts, nowISO);

  return {
    repairs: repairs.map((r) =>
      r.id === repair.id
        ? {
            ...r,
            ...reprice,
            parts: nextParts,
            updatedAt: nowISO,
            timeline: [...(reprice?.timeline ?? []), activity, ...r.timeline],
          }
        : r
    ),
    result: { success: true },
  };
}

export function applyConsumePart(
  repairs: RepairRecord[],
  repair: RepairRecord,
  partId: string,
  actor = "Youssef (Atelier)"
): { repairs?: RepairRecord[]; result: MutationResult } {
  const targetPart = repair.parts.find((p) => p.id === partId);
  if (!targetPart) return { result: { success: false, error: "Pièce introuvable dans ce dossier." } };
  if (targetPart.isConsumed) {
    return {
      result: {
        success: false,
        error: `Cette pièce (${targetPart.productName}) a déjà été installée et sortie de stock.`,
      },
    };
  }

  const product = useProductsStore.getState().getProduct(targetPart.productId);
  if (!product) return { result: { success: false, error: "Le produit n'existe plus dans le catalogue." } };
  if (product.quantity < targetPart.quantity) {
    return {
      result: {
        success: false,
        error: `Impossible de valider la sortie : stock disponible de "${product.name}" (${product.quantity}) insuffisant pour la quantité requise (${targetPart.quantity}).`,
      },
    };
  }

  const movResult = useInventoryStore.getState().recordMovement({
    productId: product.id,
    type: "REPAIR_PART",
    typeLabel: "Pièce atelier réparation",
    quantityDelta: -targetPart.quantity,
    reason: `Consommation pièce sur ordre de réparation ${repair.repairNumber}`,
    reference: repair.repairNumber,
    user: actor,
  });

  if (!movResult.success) {
    return {
      result: {
        success: false,
        error: movResult.error || "Échec lors de la déduction du stock d'inventaire.",
      },
    };
  }

  const nowISO = new Date().toISOString();
  const activity: RepairActivity = {
    id: `act-${Date.now()}`,
    repairId: repair.id,
    action: "PART_CONSUMED",
    description: `Pièce consommée et sortie de stock : ${targetPart.quantity}x "${product.name}" (Réf mouvement : ${movResult.movement?.reference || repair.repairNumber}). Nouveau stock disponible : ${product.quantity - targetPart.quantity}.`,
    timestamp: nowISO,
    actor,
  };

  return {
    repairs: repairs.map((r) =>
      r.id === repair.id
        ? {
            ...r,
            parts: r.parts.map((p) =>
              p.id === partId
                ? {
                    ...p,
                    status: "used",
                    isConsumed: true,
                    consumedAt: nowISO,
                    inventoryMovementId: movResult.movement?.id,
                  }
                : p
            ),
            updatedAt: nowISO,
            timeline: [activity, ...r.timeline],
          }
        : r
    ),
    result: { success: true },
  };
}

export function applyRemovePart(
  repairs: RepairRecord[],
  repair: RepairRecord,
  partId: string
): { repairs?: RepairRecord[]; result: MutationResult } {
  const targetPart = repair.parts.find((p) => p.id === partId);
  if (!targetPart) return { result: { success: false, error: "Pièce introuvable." } };

  if (targetPart.isConsumed) {
    useInventoryStore.getState().recordMovement({
      productId: targetPart.productId,
      type: "RETURN_IN",
      typeLabel: "Retour pièce atelier",
      quantityDelta: targetPart.quantity,
      reason: `Annulation pièce sur ordre de réparation ${repair.repairNumber}`,
      reference: repair.repairNumber,
      user: "Yassine B.",
    });
  }

  const nowISO = new Date().toISOString();
  const nextParts = repair.parts.filter((p) => p.id !== partId);
  const reprice = repriceQuoteFromParts(repair, nextParts, nowISO);

  return {
    repairs: repairs.map((r) =>
      r.id === repair.id
        ? {
            ...r,
            ...reprice,
            parts: nextParts,
            updatedAt: nowISO,
            timeline: [
              ...(reprice?.timeline ?? []),
              {
                id: `act-${Date.now()}`,
                repairId: repair.id,
                action: "PART_REMOVED",
                description: `Pièce retirée du dossier : ${targetPart.productName}${targetPart.isConsumed ? " (Stock réintégré)" : ""}.`,
                timestamp: nowISO,
                actor: "Yassine B.",
              },
              ...r.timeline,
            ],
          }
        : r
    ),
    result: { success: true },
  };
}
