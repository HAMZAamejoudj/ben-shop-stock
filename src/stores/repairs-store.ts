import { create } from "zustand";
import type {
  RepairRecord,
  RepairStatus,
  RepairPart,
  RepairQuote,
  RepairPayment,
  RepairDelivery,
  RepairActivity,
  RepairsKPIs,
  CreateRepairFormData,
} from "@/types/repairs";
import {
  ALLOWED_STATUS_TRANSITIONS,
  REPAIR_STATUS_CONFIG,
  DEVICE_TYPE_LABELS,
} from "@/types/repairs";
import {
  INITIAL_REPAIRS,
  DEMO_TECHNICIANS,
  getChecklistTemplateForDevice,
} from "@/data/mock/repairs-data";
import { useProductsStore } from "./products-store";
import { useInventoryStore } from "./inventory-store";
import {
  calculatePriceHT,
  roundCurrency,
  calculateQuoteTotals,
} from "@/lib/pricing";
import { getPartsTotal, canSyncQuoteToParts } from "@/lib/repair-billing";

interface RepairsState {
  repairs: RepairRecord[];
  technicians: string[];

  // Selectors & Lookups
  getRepair: (id: string) => RepairRecord | undefined;
  getKPIs: () => RepairsKPIs;
  getNextRepairNumber: () => string;

  // Lifecycle & Mutations
  createRepair: (data: CreateRepairFormData) => { success: boolean; error?: string; repair?: RepairRecord };
  changeStatus: (
    id: string,
    newStatus: RepairStatus,
    reason?: string,
    actor?: string
  ) => { success: boolean; error?: string };

  // Checklist
  updateChecklistItem: (repairId: string, itemId: string, checked: boolean, actor?: string) => void;

  // Spare Parts Integration
  addPart: (
    repairId: string,
    partInput: { productId: string; quantity: number; unitPrice?: number }
  ) => { success: boolean; error?: string };
  consumePart: (
    repairId: string,
    partId: string,
    actor?: string
  ) => { success: boolean; error?: string };
  removePart: (repairId: string, partId: string) => { success: boolean; error?: string };

  // Quotes & Estimates
  createQuoteRevision: (
    repairId: string,
    quoteInput: {
      diagnosticFee: number;
      estimatedParts: number;
      estimatedLabor: number;
      otherFees: number;
      discount: number;
      vatRate?: number;
      notes?: string;
    },
    actor?: string
  ) => { success: boolean; error?: string };
  updateQuoteStatus: (
    repairId: string,
    quoteId: string,
    status: "approved" | "rejected",
    notes?: string,
    actor?: string
  ) => { success: boolean; error?: string };

  // Payments & Handover
  recordPayment: (
    repairId: string,
    payment: {
      amount: number;
      method: "cash" | "card" | "transfer";
      reference?: string;
      actor?: string;
      type?: "deposit" | "partial" | "final";
    }
  ) => { success: boolean; error?: string };
  confirmDelivery: (
    repairId: string,
    deliveryInput: {
      actor: string;
      customerSignatureAcknowledged: boolean;
      accessoriesReturned: boolean;
      notes?: string;
    }
  ) => { success: boolean; error?: string };

  // Notes & History
  addTimelineNote: (repairId: string, note: string, actor?: string) => void;
  resetRepairs: () => void;
}

/**
 * Keeps the quote's parts line in step with the parts actually on the file.
 *
 * Fitting a part used to change nothing on the bill: the invoice kept
 * charging the `estimatedParts` figure typed when the file was opened, so a
 * 250 DH battery quoted and an 800 DH screen fitted meant 550 DH walking
 * out of the shop. Now every change to the parts list re-prices the quote.
 *
 * Only while the customer has not approved it. Once they have agreed to a
 * figure, the quote is frozen and the gap is surfaced in the file instead,
 * for the counter to issue a revision the customer approves in turn.
 *
 * Returns the fields to merge into the repair, or null when nothing moves.
 */
function repriceQuoteFromParts(
  repair: RepairRecord,
  parts: RepairPart[],
  nowISO: string
): Partial<RepairRecord> | null {
  if (!canSyncQuoteToParts(repair)) return null;

  const partsTotal = getPartsTotal({ parts });
  const quote = repair.currentQuote;
  if (Math.abs(partsTotal - quote.estimatedParts) < 0.01) return null;

  const totals = calculateQuoteTotals({
    diagnosticFee: quote.diagnosticFee,
    estimatedParts: partsTotal,
    estimatedLabor: quote.estimatedLabor,
    otherFees: quote.otherFees,
    discount: quote.discount,
    vatRate: quote.vatRate,
  });

  const updatedQuote: RepairQuote = {
    ...quote,
    estimatedParts: partsTotal,
    discount: totals.discount,
    subtotalHT: totals.subtotalHT,
    totalVAT: totals.totalVAT,
    totalTTC: totals.totalTTC,
  };

  const activity: RepairActivity = {
    id: `act-${Date.now()}-reprice`,
    repairId: repair.id,
    action: "QUOTE_REVISED",
    description:
      `Devis recalculé d'après les pièces du dossier : pièces ` +
      `${quote.estimatedParts} DH → ${partsTotal} DH, total ` +
      `${quote.totalTTC} DH → ${totals.totalTTC} DH TTC.`,
    timestamp: nowISO,
    actor: "Système",
  };

  return {
    currentQuote: updatedQuote,
    quotes: repair.quotes.map((q) => (q.id === quote.id ? updatedQuote : q)),
    remainingBalance: Math.max(0, totals.totalTTC - repair.totalPaid),
    timeline: [activity],
  };
}

export const useRepairsStore = create<RepairsState>((set, get) => ({
  repairs: INITIAL_REPAIRS,
  technicians: DEMO_TECHNICIANS,

  getRepair: (id) => {
    return get().repairs.find(
      (r) => r.id === id || r.repairNumber.toLowerCase() === id.toLowerCase()
    );
  },

  getKPIs: () => {
    const repairs = get().repairs;
    const now = new Date().toISOString().slice(0, 10);

    const inProgressCount = repairs.filter((r) =>
      ["in_progress", "diagnosis", "waiting_parts", "pending_quote"].includes(r.status)
    ).length;

    const waitingDiagnosisCount = repairs.filter((r) => r.status === "diagnosis").length;
    const waitingPartsCount = repairs.filter((r) => r.status === "waiting_parts").length;
    const readyCount = repairs.filter((r) => r.status === "ready").length;

    // Overdue: expected delivery before today and not delivered/cancelled
    const overdueCount = repairs.filter((r) => {
      if (r.status === "delivered" || r.status === "cancelled") return false;
      if (!r.estimatedDeliveryDate) return false;
      return r.estimatedDeliveryDate < now;
    }).length;

    // Financial distinction:
    // Estimated Revenue = Sum of all active quotes TTC for non-cancelled repairs
    const estimatedRevenue = repairs
      .filter((r) => r.status !== "cancelled")
      .reduce((sum, r) => sum + r.currentQuote.totalTTC, 0);

    // Actually Collected Revenue = Sum of all recorded payments in the store
    const collectedRevenue = repairs.reduce((sum, r) => sum + r.totalPaid, 0);

    return {
      inProgressCount,
      waitingDiagnosisCount,
      waitingPartsCount,
      readyCount,
      overdueCount,
      estimatedRevenue,
      collectedRevenue,
    };
  },

  getNextRepairNumber: () => {
    const repairs = get().repairs;
    const maxNum = repairs.reduce((max, r) => {
      const match = r.repairNumber.match(/OR-(\d+)/);
      if (match) {
        const val = parseInt(match[1], 10);
        return val > max ? val : max;
      }
      return max;
    }, 4587);
    return `OR-${maxNum + 1}`;
  },

  createRepair: (data) => {
    const now = new Date();
    const nowISO = now.toISOString();
    const repairId = `rep-${Date.now().toString().slice(-4)}`;
    const repairNumber = get().getNextRepairNumber();

    // Calculate initial quote
    const vatRate = data.vatRate || 20;
    const subtotalBrut =
      data.diagnosticFee +
      data.estimatedPartsCost +
      data.estimatedLaborCost +
      data.otherFees;
    const discount = Math.min(subtotalBrut, Math.max(0, data.discountAmount));
    const totalTTC = roundCurrency(Math.max(0, subtotalBrut - discount));
    const subtotalHT = calculatePriceHT(totalTTC, vatRate);
    const totalVAT = roundCurrency(totalTTC - subtotalHT);

    const initialQuote: RepairQuote = {
      id: `qte-${Date.now().toString().slice(-4)}`,
      revisionNumber: 1,
      createdAt: nowISO,
      diagnosticFee: data.diagnosticFee,
      estimatedParts: data.estimatedPartsCost,
      estimatedLabor: data.estimatedLaborCost,
      otherFees: data.otherFees,
      discount: data.discountAmount,
      vatRate,
      subtotalHT,
      totalVAT,
      totalTTC,
      status: "pending_approval",
    };

    // Initial deposit payment if provided
    const initialPayments: RepairPayment[] = [];
    let deposit = 0;
    if (data.depositReceived > 0) {
      deposit = Math.min(totalTTC, data.depositReceived);
      initialPayments.push({
        id: `pay-${Date.now().toString().slice(-4)}`,
        repairId,
        amount: deposit,
        method: "cash",
        methodLabel: "Espèces (Acompte)",
        date: nowISO,
        reference: `REC-ACOMPTE-${repairNumber}`,
        recordedBy: "Yassine B.",
        type: "deposit",
      });
    }

    const initialTimeline: RepairActivity[] = [
      {
        id: `act-${Date.now()}-1`,
        repairId,
        action: "REPAIR_CREATED",
        description: `Dossier de réparation ${repairNumber} créé pour le client ${data.customerName}.`,
        timestamp: nowISO,
        actor: "Yassine B.",
      },
    ];

    if (deposit > 0) {
      initialTimeline.push({
        id: `act-${Date.now()}-2`,
        repairId,
        action: "PAYMENT_RECORDED",
        description: `Acompte initial de ${deposit} DH encaissé en espèces.`,
        timestamp: nowISO,
        actor: "Yassine B.",
      });
    }

    const newRepair: RepairRecord = {
      id: repairId,
      repairNumber,
      createdAt: nowISO,
      updatedAt: nowISO,
      customer: {
        id: data.customerId,
        name: data.customerName,
        phone: data.customerPhone,
        whatsapp: data.customerWhatsapp || data.customerPhone,
        email: data.customerEmail,
        address: data.customerAddress,
      },
      device: {
        type: data.deviceType,
        typeLabel: DEVICE_TYPE_LABELS[data.deviceType] || data.deviceType,
        brand: data.deviceBrand,
        model: data.deviceModel,
        serialNumber: data.deviceSerialNumber,
        imei: data.deviceImei,
        color: data.deviceColor,
        warranty: data.deviceWarranty,
        condition: {
          screenCondition: data.screenCondition,
          chassisCondition: data.chassisCondition,
          buttonsCondition: data.buttonsCondition,
          batteryCondition: data.batteryCondition,
          chargingCondition: data.chargingCondition,
          poweredOnAtIntake: data.poweredOnAtIntake,
          visibleDamage: data.visibleDamage,
          otherObservations: data.otherObservations,
          photos: ["/images/products/placeholder.svg"],
        },
        specs: {
          ram: data.ram,
          storage: data.storage,
          processor: data.processor,
          capacity: data.capacity,
        },
        originalSaleReference: data.originalSaleReference,
      },
      accessories: {
        items: data.accessoriesList,
        notes: data.accessoriesNotes,
      },
      issue: {
        reportedIssue: data.reportedIssue,
        detailedDescription: data.detailedDescription || "",
        symptoms: data.symptoms ? [data.symptoms] : [],
        requestedRepair: data.requestedRepair || "",
        technicianDiagnosis: data.initialDiagnosis,
      },
      priority: data.priority,
      status: "received",
      technician: data.technician,
      receptionDate: data.receptionDate,
      expectedDiagnosisDate: data.expectedDiagnosisDate,
      estimatedDeliveryDate: data.estimatedDeliveryDate,
      internalNotes: data.internalNotes,
      checklist: getChecklistTemplateForDevice(data.deviceType),
      parts: [],
      quotes: [initialQuote],
      currentQuote: initialQuote,
      payments: initialPayments,
      depositReceived: deposit,
      totalPaid: deposit,
      remainingBalance: totalTTC - deposit,
      timeline: initialTimeline,
    };

    set((state) => ({
      repairs: [newRepair, ...state.repairs],
    }));

    return { success: true, repair: newRepair };
  },

  changeStatus: (id, newStatus, reason, actor = "Yassine B.") => {
    const repair = get().getRepair(id);
    if (!repair) return { success: false, error: "Dossier de réparation introuvable." };

    // Validate Transition Matrix
    const currentStatus = repair.status;
    if (currentStatus === newStatus) return { success: true };

    const allowed = ALLOWED_STATUS_TRANSITIONS[currentStatus];
    if (!allowed.includes(newStatus)) {
      const currentLabel = REPAIR_STATUS_CONFIG[currentStatus].label;
      const targetLabel = REPAIR_STATUS_CONFIG[newStatus].label;
      return {
        success: false,
        error: `Transition non autorisée : impossible de passer directement du statut "${currentLabel}" à "${targetLabel}".`,
      };
    }

    if (newStatus === "cancelled" && (!reason || reason.trim().length === 0)) {
      return {
        success: false,
        error: "Un motif obligatoire doit être renseigné pour annuler une réparation.",
      };
    }

    const nowISO = new Date().toISOString();
    const oldLabel = REPAIR_STATUS_CONFIG[currentStatus].label;
    const newLabel = REPAIR_STATUS_CONFIG[newStatus].label;

    const activity: RepairActivity = {
      id: `act-${Date.now()}`,
      repairId: repair.id,
      action: "STATUS_CHANGED",
      description: `Statut modifié : ${oldLabel} → ${newLabel}${reason ? ` (${reason})` : ""}`,
      timestamp: nowISO,
      actor,
    };

    set((state) => ({
      repairs: state.repairs.map((r) =>
        r.id === repair.id
          ? {
              ...r,
              status: newStatus,
              statusReason: reason || r.statusReason,
              updatedAt: nowISO,
              timeline: [activity, ...r.timeline],
            }
          : r
      ),
    }));

    return { success: true };
  },

  updateChecklistItem: (repairId, itemId, checked, actor = "Technicien Atelier") => {
    const nowISO = new Date().toISOString();
    set((state) => ({
      repairs: state.repairs.map((r) => {
        if (r.id !== repairId) return r;

        const updatedChecklist = r.checklist.map((item) =>
          item.id === itemId
            ? {
                ...item,
                checked,
                checkedAt: checked ? nowISO : undefined,
                checkedBy: checked ? actor : undefined,
              }
            : item
        );

        return {
          ...r,
          checklist: updatedChecklist,
          updatedAt: nowISO,
        };
      }),
    }));
  },

  addPart: (repairId, { productId, quantity, unitPrice }) => {
    const repair = get().getRepair(repairId);
    if (!repair) return { success: false, error: "Dossier introuvable." };

    const productsStore = useProductsStore.getState();
    const product = productsStore.getProduct(productId);
    if (!product) return { success: false, error: "Pièce / Produit introuvable dans le catalogue." };

    if (quantity <= 0) return { success: false, error: "La quantité doit être supérieure à zéro." };
    if (quantity > product.quantity) {
      return {
        success: false,
        error: `Stock insuffisant : ${product.quantity} unité(s) disponibles en magasin pour "${product.name}".`,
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
      status: "planned", // "Pièce prévue" : Not consumed yet!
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

    set((state) => ({
      repairs: state.repairs.map((r) =>
        r.id === repair.id
          ? {
              ...r,
              ...reprice,
              parts: nextParts,
              updatedAt: nowISO,
              timeline: [
                ...(reprice?.timeline ?? []),
                activity,
                ...r.timeline,
              ],
            }
          : r
      ),
    }));

    return { success: true };
  },

  consumePart: (repairId, partId, actor = "Youssef (Atelier)") => {
    const repair = get().getRepair(repairId);
    if (!repair) return { success: false, error: "Dossier introuvable." };

    const targetPart = repair.parts.find((p) => p.id === partId);
    if (!targetPart) return { success: false, error: "Pièce introuvable dans ce dossier." };

    // Prevent duplicate consumption!
    if (targetPart.isConsumed) {
      return {
        success: false,
        error: `Cette pièce (${targetPart.productName}) a déjà été installée et sortie de stock.`,
      };
    }

    const productsStore = useProductsStore.getState();
    const inventoryStore = useInventoryStore.getState();
    const product = productsStore.getProduct(targetPart.productId);

    if (!product) return { success: false, error: "Le produit n'existe plus dans le catalogue." };
    if (product.quantity < targetPart.quantity) {
      return {
        success: false,
        error: `Impossible de valider la sortie : stock disponible de "${product.name}" (${product.quantity}) insuffisant pour la quantité requise (${targetPart.quantity}).`,
      };
    }

    // Record Stock Movement in Inventory Store
    const movResult = inventoryStore.recordMovement({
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
        success: false,
        error: movResult.error || "Échec lors de la déduction du stock d'inventaire.",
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

    set((state) => ({
      repairs: state.repairs.map((r) =>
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
    }));

    return { success: true };
  },

  removePart: (repairId, partId) => {
    const repair = get().getRepair(repairId);
    if (!repair) return { success: false, error: "Dossier introuvable." };

    const targetPart = repair.parts.find((p) => p.id === partId);
    if (!targetPart) return { success: false, error: "Pièce introuvable." };

    // If consumed, perform corrective inventory movement!
    if (targetPart.isConsumed) {
      const inventoryStore = useInventoryStore.getState();
      inventoryStore.recordMovement({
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

    set((state) => ({
      repairs: state.repairs.map((r) =>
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
    }));

    return { success: true };
  },

  createQuoteRevision: (repairId, quoteInput, actor = "Yassine B.") => {
    const repair = get().getRepair(repairId);
    if (!repair) return { success: false, error: "Dossier introuvable." };

    const { vatRate, discount, subtotalHT, totalVAT, totalTTC } =
      calculateQuoteTotals(quoteInput);

    const nowISO = new Date().toISOString();
    const nextRevision = repair.quotes.length + 1;

    const newQuote: RepairQuote = {
      id: `qte-${Date.now().toString().slice(-4)}`,
      revisionNumber: nextRevision,
      createdAt: nowISO,
      diagnosticFee: quoteInput.diagnosticFee,
      estimatedParts: quoteInput.estimatedParts,
      estimatedLabor: quoteInput.estimatedLabor,
      otherFees: quoteInput.otherFees,
      discount,
      vatRate,
      subtotalHT,
      totalVAT,
      totalTTC,
      status: "pending_approval",
      customerFeedbackNotes: quoteInput.notes,
    };

    const activity: RepairActivity = {
      id: `act-${Date.now()}`,
      repairId: repair.id,
      action: "QUOTE_REVISED",
      description: `Nouvelle révision de devis n°${nextRevision} émise : ${totalTTC} DH TTC.`,
      timestamp: nowISO,
      actor,
    };

    set((state) => ({
      repairs: state.repairs.map((r) =>
        r.id === repair.id
          ? {
              ...r,
              quotes: [
                newQuote,
                ...r.quotes.map((q) =>
                  q.status === "pending_approval" || q.status === "draft"
                    ? { ...q, status: "superseded" as const }
                    : q
                ),
              ],
              currentQuote: newQuote,
              remainingBalance: Math.max(0, totalTTC - r.totalPaid),
              updatedAt: nowISO,
              timeline: [activity, ...r.timeline],
            }
          : r
      ),
    }));

    return { success: true };
  },

  updateQuoteStatus: (repairId, quoteId, status, notes, actor = "Yassine B.") => {
    const repair = get().getRepair(repairId);
    if (!repair) return { success: false, error: "Dossier introuvable." };

    const nowISO = new Date().toISOString();
    const quote = repair.quotes.find((q) => q.id === quoteId);
    if (!quote) return { success: false, error: "Devis introuvable." };

    const updatedQuote: RepairQuote = {
      ...quote,
      status,
      approvedAt: status === "approved" ? nowISO : undefined,
      customerFeedbackNotes: notes || quote.customerFeedbackNotes,
    };

    const statusLabel = status === "approved" ? "Approuvé par le client" : "Refusé par le client";
    const activity: RepairActivity = {
      id: `act-${Date.now()}`,
      repairId: repair.id,
      action: status === "approved" ? "QUOTE_APPROVED" : "QUOTE_REJECTED",
      description: `Devis n°${quote.revisionNumber} (${quote.totalTTC} DH) : ${statusLabel}.`,
      timestamp: nowISO,
      actor,
    };

    set((state) => ({
      repairs: state.repairs.map((r) => {
        if (r.id !== repair.id) return r;

        const updatedQuotes = r.quotes.map((q) => (q.id === quoteId ? updatedQuote : q));
        const isCurrent = r.currentQuote.id === quoteId;

        // If approved and currently pending_quote, advance to in_progress
        let nextRepairStatus = r.status;
        if (status === "approved" && r.status === "pending_quote") {
          nextRepairStatus = "in_progress";
        }

        return {
          ...r,
          status: nextRepairStatus,
          quotes: updatedQuotes,
          currentQuote: isCurrent ? updatedQuote : r.currentQuote,
          updatedAt: nowISO,
          timeline: [activity, ...r.timeline],
        };
      }),
    }));

    return { success: true };
  },

  recordPayment: (repairId, payment) => {
    const repair = get().getRepair(repairId);
    if (!repair) return { success: false, error: "Dossier introuvable." };

    if (payment.amount <= 0) {
      return { success: false, error: "Le montant du paiement doit être supérieur à zéro." };
    }

    const currentRemaining = repair.remainingBalance;
    if (payment.amount > currentRemaining) {
      return {
        success: false,
        error: `Le montant saisi (${payment.amount} DH) excède le reste dû (${currentRemaining} DH).`,
      };
    }

    const nowISO = new Date().toISOString();
    const methodLabels: Record<string, string> = {
      cash: "Espèces",
      card: "Carte bancaire (CMI)",
      transfer: "Virement bancaire",
    };

    const newPayment: RepairPayment = {
      id: `pay-${Date.now().toString().slice(-4)}`,
      repairId: repair.id,
      amount: payment.amount,
      method: payment.method,
      methodLabel: methodLabels[payment.method] || "Paiement comptoir",
      date: nowISO,
      reference: payment.reference || `REC-${repair.repairNumber}-${Date.now().toString().slice(-3)}`,
      recordedBy: payment.actor || "Yassine B.",
      type: payment.type || (currentRemaining - payment.amount <= 0 ? "final" : "partial"),
    };

    const newTotalPaid = repair.totalPaid + payment.amount;
    const newRemaining = Math.max(0, repair.currentQuote.totalTTC - newTotalPaid);

    const activity: RepairActivity = {
      id: `act-${Date.now()}`,
      repairId: repair.id,
      action: "PAYMENT_RECORDED",
      description: `Paiement enregistré de ${payment.amount} DH (${methodLabels[payment.method]}). Reste à régler : ${newRemaining} DH.`,
      timestamp: nowISO,
      actor: payment.actor || "Yassine B.",
    };

    set((state) => ({
      repairs: state.repairs.map((r) =>
        r.id === repair.id
          ? {
              ...r,
              payments: [...r.payments, newPayment],
              totalPaid: newTotalPaid,
              remainingBalance: newRemaining,
              updatedAt: nowISO,
              timeline: [activity, ...r.timeline],
            }
          : r
      ),
    }));

    return { success: true };
  },

  confirmDelivery: (repairId, deliveryInput) => {
    const repair = get().getRepair(repairId);
    if (!repair) return { success: false, error: "Dossier introuvable." };

    if (repair.status === "delivered") {
      return { success: false, error: "Cet appareil a déjà été marqué comme livré." };
    }

    if (!deliveryInput.customerSignatureAcknowledged) {
      return {
        success: false,
        error: "Veuillez certifier l'émargement et la vérification conjointe avec le client.",
      };
    }

    const nowISO = new Date().toISOString();
    const delivery: RepairDelivery = {
      deliveredAt: nowISO,
      deliveredBy: deliveryInput.actor,
      customerSignatureAcknowledged: deliveryInput.customerSignatureAcknowledged,
      accessoriesReturned: deliveryInput.accessoriesReturned,
      notes: deliveryInput.notes,
    };

    const activity: RepairActivity = {
      id: `act-${Date.now()}`,
      repairId: repair.id,
      action: "DEVICE_DELIVERED",
      description: `Appareil restitué en main propre au client par ${deliveryInput.actor}. Restitution des accessoires confirmée.`,
      timestamp: nowISO,
      actor: deliveryInput.actor,
    };

    set((state) => ({
      repairs: state.repairs.map((r) =>
        r.id === repair.id
          ? {
              ...r,
              status: "delivered",
              delivery,
              updatedAt: nowISO,
              timeline: [activity, ...r.timeline],
            }
          : r
      ),
    }));

    return { success: true };
  },

  addTimelineNote: (repairId, note, actor = "Yassine B.") => {
    const repair = get().getRepair(repairId);
    if (!repair) return;

    const nowISO = new Date().toISOString();
    const activity: RepairActivity = {
      id: `act-${Date.now()}`,
      repairId: repair.id,
      action: "NOTE_ADDED",
      description: note,
      timestamp: nowISO,
      actor,
    };

    set((state) => ({
      repairs: state.repairs.map((r) =>
        r.id === repair.id
          ? {
              ...r,
              updatedAt: nowISO,
              timeline: [activity, ...r.timeline],
            }
          : r
      ),
    }));
  },

  resetRepairs: () => {
    set({
      repairs: INITIAL_REPAIRS,
      technicians: DEMO_TECHNICIANS,
    });
  },
}));
