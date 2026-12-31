import type {
  RepairRecord,
  RepairPart,
  RepairQuote,
  RepairPayment,
  RepairDelivery,
  RepairActivity,
  RepairsKPIs,
  CreateRepairFormData,
} from "@/types/repairs";
import { DEVICE_TYPE_LABELS } from "@/types/repairs";
import { getChecklistTemplateForDevice } from "@/data/mock/repairs-data";
import {
  calculatePriceHT,
  roundCurrency,
  calculateQuoteTotals,
} from "@/lib/pricing";
import { getPartsTotal, canSyncQuoteToParts } from "@/lib/repair-billing";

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
export function repriceQuoteFromParts(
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

export function computeRepairsKPIs(repairs: RepairRecord[]): RepairsKPIs {
  const now = new Date().toISOString().slice(0, 10);

  const inProgressCount = repairs.filter((r) =>
    ["in_progress", "diagnosis", "waiting_parts", "pending_quote"].includes(r.status)
  ).length;

  const waitingDiagnosisCount = repairs.filter((r) => r.status === "diagnosis").length;
  const waitingPartsCount = repairs.filter((r) => r.status === "waiting_parts").length;
  const readyCount = repairs.filter((r) => r.status === "ready").length;

  const overdueCount = repairs.filter((r) => {
    if (r.status === "delivered" || r.status === "cancelled") return false;
    if (!r.estimatedDeliveryDate) return false;
    return r.estimatedDeliveryDate < now;
  }).length;

  const estimatedRevenue = repairs
    .filter((r) => r.status !== "cancelled")
    .reduce((sum, r) => sum + r.currentQuote.totalTTC, 0);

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
}

export function computeNextRepairNumber(repairs: RepairRecord[]): string {
  const maxNum = repairs.reduce((max, r) => {
    const match = r.repairNumber.match(/OR-(\d+)/);
    if (match) {
      const val = parseInt(match[1], 10);
      return val > max ? val : max;
    }
    return max;
  }, 4587);
  return `OR-${maxNum + 1}`;
}

export function buildNewRepairRecord(
  data: CreateRepairFormData,
  repairNumber: string
): RepairRecord {
  const nowISO = new Date().toISOString();
  const repairId = `rep-${Date.now().toString().slice(-4)}`;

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

  return {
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
}

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash: "كاش",
  card: "كارط بانكير (CMI)",
  transfer: "فيرمون بانكير",
};

export function buildDeliveryRecord(
  deliveryInput: {
    actor: string;
    customerSignatureAcknowledged: boolean;
    accessoriesReturned: boolean;
    notes?: string;
  },
  nowISO: string
): RepairDelivery {
  return {
    deliveredAt: nowISO,
    deliveredBy: deliveryInput.actor,
    customerSignatureAcknowledged: deliveryInput.customerSignatureAcknowledged,
    accessoriesReturned: deliveryInput.accessoriesReturned,
    notes: deliveryInput.notes,
  };
}
