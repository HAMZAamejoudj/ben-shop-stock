import type {
  RepairRecord,
  RepairStatus,
  RepairQuote,
  RepairPayment,
  RepairActivity,
} from "@/types/repairs";
import {
  ALLOWED_STATUS_TRANSITIONS,
  REPAIR_STATUS_CONFIG,
} from "@/types/repairs";
import { calculateQuoteTotals } from "@/lib/pricing";
import {
  PAYMENT_METHOD_LABELS,
  buildDeliveryRecord,
} from "./repairs-store-helpers";

type MutationResult = { success: boolean; error?: string };

export function applyStatusChange(
  repairs: RepairRecord[],
  repair: RepairRecord,
  newStatus: RepairStatus,
  reason?: string,
  actor = "Yassine B.",
  force = false
): { repairs?: RepairRecord[]; result: MutationResult } {
  const currentStatus = repair.status;
  if (currentStatus === newStatus) return { result: { success: true } };

  const allowed = ALLOWED_STATUS_TRANSITIONS[currentStatus];
  if (!force && !allowed.includes(newStatus)) {
    const currentLabel = REPAIR_STATUS_CONFIG[currentStatus].label;
    const targetLabel = REPAIR_STATUS_CONFIG[newStatus].label;
    return {
      result: {
        success: false,
        error: `Transition non autorisée : impossible de passer directement du statut "${currentLabel}" à "${targetLabel}".`,
      },
    };
  }

  if (newStatus === "cancelled" && (!reason || reason.trim().length === 0)) {
    return {
      result: {
        success: false,
        error: "Un motif obligatoire doit être renseigné pour annuler une réparation.",
      },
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

  return {
    repairs: repairs.map((r) =>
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
    result: { success: true },
  };
}

export function applyQuoteRevision(
  repairs: RepairRecord[],
  repair: RepairRecord,
  quoteInput: {
    diagnosticFee: number;
    estimatedParts: number;
    estimatedLabor: number;
    otherFees: number;
    discount: number;
    vatRate?: number;
    notes?: string;
  },
  actor = "Yassine B."
): { repairs: RepairRecord[]; result: MutationResult } {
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

  return {
    repairs: repairs.map((r) =>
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
    result: { success: true },
  };
}

export function applyRecordPayment(
  repairs: RepairRecord[],
  repair: RepairRecord,
  payment: {
    amount: number;
    method: "cash" | "card" | "transfer";
    reference?: string;
    actor?: string;
    type?: "deposit" | "partial" | "final";
  }
): { repairs?: RepairRecord[]; result: MutationResult } {
  if (payment.amount <= 0) {
    return { result: { success: false, error: "Le montant du paiement doit être supérieur à zéro." } };
  }
  const currentRemaining = repair.remainingBalance;
  if (payment.amount > currentRemaining) {
    return {
      result: {
        success: false,
        error: `Le montant saisi (${payment.amount} DH) excède le reste dû (${currentRemaining} DH).`,
      },
    };
  }

  const nowISO = new Date().toISOString();
  const newPayment: RepairPayment = {
    id: `pay-${Date.now().toString().slice(-4)}`,
    repairId: repair.id,
    amount: payment.amount,
    method: payment.method,
    methodLabel: PAYMENT_METHOD_LABELS[payment.method] || "Paiement comptoir",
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
    description: `Paiement enregistré de ${payment.amount} DH (${PAYMENT_METHOD_LABELS[payment.method]}). Reste à régler : ${newRemaining} DH.`,
    timestamp: nowISO,
    actor: payment.actor || "Yassine B.",
  };

  return {
    repairs: repairs.map((r) =>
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
    result: { success: true },
  };
}

export function applyConfirmDelivery(
  repairs: RepairRecord[],
  repair: RepairRecord,
  deliveryInput: {
    actor: string;
    customerSignatureAcknowledged: boolean;
    accessoriesReturned: boolean;
    notes?: string;
  }
): { repairs?: RepairRecord[]; result: MutationResult } {
  if (repair.status === "delivered") {
    return { result: { success: false, error: "Cet appareil a déjà été marqué comme livré." } };
  }
  if (!deliveryInput.customerSignatureAcknowledged) {
    return {
      result: {
        success: false,
        error: "Veuillez certifier l'émargement et la vérification conjointe avec le client.",
      },
    };
  }

  const nowISO = new Date().toISOString();
  const delivery = buildDeliveryRecord(deliveryInput, nowISO);
  const activity: RepairActivity = {
    id: `act-${Date.now()}`,
    repairId: repair.id,
    action: "DEVICE_DELIVERED",
    description: `Appareil restitué en main propre au client par ${deliveryInput.actor}. Restitution des accessoires confirmée.`,
    timestamp: nowISO,
    actor: deliveryInput.actor,
  };

  return {
    repairs: repairs.map((r) =>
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
    result: { success: true },
  };
}
