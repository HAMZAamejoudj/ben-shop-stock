import { create } from "zustand";
import type {
  RepairRecord,
  RepairStatus,
  RepairQuote,
  RepairActivity,
  RepairsKPIs,
  CreateRepairFormData,
} from "@/types/repairs";
import { DEMO_TECHNICIANS } from "@/data/mock/repairs-data";
import * as db from "@/lib/data/repairs";
import { reportSaveFailure } from "@/lib/data/save-failure";
import {
  computeRepairsKPIs,
  computeNextRepairNumber,
  buildNewRepairRecord,
} from "./repairs-store-helpers";
import {
  applyStatusChange,
  applyQuoteRevision,
  applyRecordPayment,
  applyConfirmDelivery,
} from "./repairs-store-mutations";
import {
  applyAddPart,
  applyConsumePart,
  applyRemovePart,
} from "./repairs-store-parts-mutations";

interface RepairsState {
  repairs: RepairRecord[];
  technicians: string[];

  getRepair: (id: string) => RepairRecord | undefined;
  getKPIs: () => RepairsKPIs;
  getNextRepairNumber: () => string;

  createRepair: (data: CreateRepairFormData) => Promise<{ success: boolean; error?: string; repair?: RepairRecord }>;
  changeStatus: (
    id: string,
    newStatus: RepairStatus,
    reason?: string,
    actor?: string,
    force?: boolean
  ) => { success: boolean; error?: string };

  updateChecklistItem: (repairId: string, itemId: string, checked: boolean, actor?: string) => void;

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
  deleteRepair: (repairId: string) => { success: boolean; error?: string };

  addTimelineNote: (repairId: string, note: string, actor?: string) => void;
  resetRepairs: () => void;
}

export const useRepairsStore = create<RepairsState>((set, get) => ({
  repairs: [],
  technicians: DEMO_TECHNICIANS,

  getRepair: (id) =>
    get().repairs.find(
      (r) => r.id === id || r.repairNumber.toLowerCase() === id.toLowerCase()
    ),

  getKPIs: () => computeRepairsKPIs(get().repairs),

  getNextRepairNumber: () => computeNextRepairNumber(get().repairs),

  createRepair: async (data) => {
    // الرقم من الباز، ماشي محسوب من اللي عندنا ف الشاشة: جوز
    // ريباراتورة كيفتحو دوسي ف نفس الوقت كيعطيو نفس الرقم إلا
    // حسبناه محلياً.
    let repairNumber: string;
    try {
      repairNumber = await db.nextRepairNumber();
    } catch {
      return {
        success: false,
        error: "ما قدرناش نجيبو رقم الدوسي من الباز. تشيك الكونيكسيون وعاود جرّب.",
      };
    }

    const newRepair = buildNewRepairRecord(data, repairNumber);
    const before = get().repairs;
    set((state) => ({ repairs: [newRepair, ...state.repairs] }));

    try {
      await db.insertRepair(newRepair);
    } catch (e) {
      // الدوسي ما تسجلش: كنرجعو الشاشة لور بدل ما نخليو الكليان
      // يمشي وهو حاسب أن الجهاز ديالو مسجّل.
      set({ repairs: before });
      reportSaveFailure("ما تسجلش الدوسي", repairNumber, e);
      return { success: false, error: "ما تسجلش الدوسي. عاود جرّب." };
    }

    return { success: true, repair: newRepair };
  },

  changeStatus: (id, newStatus, reason, actor, force) => {
    const repair = get().getRepair(id);
    if (!repair) return { success: false, error: "Dossier de réparation introuvable." };
    const before = get().repairs;
    const { repairs, result } = applyStatusChange(get().repairs, repair, newStatus, reason, actor, force);
    if (repairs) {
      set({ repairs });
      db.updateRepairStatus(id, newStatus, reason).catch((e) => {
        set({ repairs: before });
        reportSaveFailure("ما تبدلاتش الحالة", repair.repairNumber, e);
      });
    }
    return result;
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
        return { ...r, checklist: updatedChecklist, updatedAt: nowISO };
      }),
    }));

    db.setChecklistItem(itemId, checked).catch((e) => {
      reportSaveFailure("ما تسجلش التشيك", itemId, e);
    });
  },

  addPart: (repairId, partInput) => {
    const repair = get().getRepair(repairId);
    if (!repair) return { success: false, error: "Dossier introuvable." };
    const before = get().repairs;
    const { repairs, result } = applyAddPart(get().repairs, repair, partInput);
    if (repairs) {
      set({ repairs });
      const added = repairs
        .find((r) => r.id === repairId)
        ?.parts.find((x) => !repair.parts.some((o) => o.id === x.id));
      if (added) {
        // الـ id المحلي مؤقت. كنبدلوه بديال الباز باش consumePart
        // من بعد تلقى القطعة الصحيحة.
        db.addPart(repairId, added)
          .then((realId) => {
            set((st) => ({
              repairs: st.repairs.map((r) =>
                r.id !== repairId
                  ? r
                  : {
                      ...r,
                      parts: r.parts.map((x) =>
                        x.id === added.id ? { ...x, id: realId } : x
                      ),
                    }
              ),
            }));
          })
          .catch((e) => {
            set({ repairs: before });
            reportSaveFailure("ما تزاداتش القطعة", added.productName, e);
          });
      }
    }
    return result;
  },

  consumePart: (repairId, partId, actor) => {
    const repair = get().getRepair(repairId);
    if (!repair) return { success: false, error: "Dossier introuvable." };
    const before = get().repairs;
    const { repairs, result } = applyConsumePart(get().repairs, repair, partId, actor);
    if (repairs) {
      set({ repairs });
      // الباز كتنقص الستوك وكتكتب الحركة ف نفس العملية.
      db.consumePart(partId).catch((e) => {
        set({ repairs: before });
        reportSaveFailure("ما تحسباتش القطعة", partId, e);
      });
    }
    return result;
  },

  removePart: (repairId, partId) => {
    const repair = get().getRepair(repairId);
    if (!repair) return { success: false, error: "Dossier introuvable." };
    const before = get().repairs;
    const { repairs, result } = applyRemovePart(get().repairs, repair, partId);
    if (repairs) {
      set({ repairs });
      db.removePart(partId).catch((e) => {
        set({ repairs: before });
        reportSaveFailure("ما تحيداتش القطعة", partId, e);
      });
    }
    return result;
  },

  createQuoteRevision: (repairId, quoteInput, actor) => {
    const repair = get().getRepair(repairId);
    if (!repair) return { success: false, error: "Dossier introuvable." };
    const before = get().repairs;
    const { repairs, result } = applyQuoteRevision(get().repairs, repair, quoteInput, actor);
    set({ repairs });
    const fresh = repairs.find((r) => r.id === repairId)?.currentQuote;
    if (fresh) {
      db.insertQuoteRevision(repairId, fresh).catch((e) => {
        set({ repairs: before });
        reportSaveFailure("ما تسجلش الدوفي", repair.repairNumber, e);
      });
    }
    return result;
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
        const nextRepairStatus =
          status === "approved" && r.status === "pending_quote" ? "in_progress" : r.status;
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

    const nextRepairStatus =
      status === "approved" && repair.status === "pending_quote"
        ? "in_progress"
        : null;

    db.updateQuoteStatus(quoteId, status, notes)
      .then(async () => {
        // موافقة الكليان على الدوفي كتحرّك الدوسي للخدمة —
        // خاص الحالة تمشي للباز حتى هي، ماشي غير الدوفي.
        if (nextRepairStatus) {
          await db.updateRepairStatus(repairId, nextRepairStatus);
        }
        await db.insertActivity(repairId, {
          action: activity.action,
          description: activity.description,
          actor: activity.actor,
          details: activity.details,
        });
      })
      .catch((e) => {
        reportSaveFailure("ما تسجلش جواب الكليان على الدوفي", repair.repairNumber, e);
      });

    return { success: true };
  },

  recordPayment: (repairId, payment) => {
    const repair = get().getRepair(repairId);
    if (!repair) return { success: false, error: "Dossier introuvable." };
    const before = get().repairs;
    const { repairs, result } = applyRecordPayment(get().repairs, repair, payment);
    if (repairs) {
      set({ repairs });
      const added = repairs
        .find((r) => r.id === repairId)
        ?.payments.find((x) => !repair.payments.some((o) => o.id === x.id));
      if (added) {
        db.insertPayment(repairId, added).catch((e) => {
          // فلوس تخلصات وما تسجلاتش: هادي خاصها تبان بوضوح.
          set({ repairs: before });
          reportSaveFailure("ما تسجلش الخلاص", `${added.amount} DH`, e);
        });
      }
    }
    return result;
  },

  confirmDelivery: (repairId, deliveryInput) => {
    const repair = get().getRepair(repairId);
    if (!repair) return { success: false, error: "Dossier introuvable." };
    const before = get().repairs;
    const { repairs, result } = applyConfirmDelivery(get().repairs, repair, deliveryInput);
    if (repairs) {
      set({ repairs });
      const d = repairs.find((r) => r.id === repairId)?.delivery;
      db.markDelivered(repairId, {
        accessoriesReturned: d?.accessoriesReturned ?? false,
        notes: d?.notes,
      }).catch((e) => {
        set({ repairs: before });
        reportSaveFailure("ما تسجلش التسليم", repair.repairNumber, e);
      });
    }
    return result;
  },

  deleteRepair: (repairId) => {
    const repair = get().getRepair(repairId);
    if (!repair) return { success: false, error: "Dossier introuvable." };
    const before = get().repairs;
    set((state) => ({
      repairs: state.repairs.filter((r) => r.id !== repair.id),
    }));
    db.deleteRepair(repair.id).catch((e) => {
      set({ repairs: before });
      reportSaveFailure("ما تمسحش الدوسي", repair.repairNumber, e);
    });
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
        r.id === repair.id ? { ...r, updatedAt: nowISO, timeline: [activity, ...r.timeline] } : r
      ),
    }));

    db.insertActivity(repair.id, {
      action: activity.action,
      description: activity.description,
      actor: activity.actor,
      details: activity.details,
    }).catch((e) => {
      reportSaveFailure("ما تسجلاتش الملاحظة", repair.repairNumber, e);
    });
  },

  resetRepairs: () => {
    // من الباز، ماشي من الموك: الموك كان كيمحي الدواسي الحقيقية
    // من الشاشة.
    set({ technicians: DEMO_TECHNICIANS });
    db.fetchRepairs()
      .then((repairs) => set({ repairs }))
      .catch((e) => reportSaveFailure("ما قدرناش نعاودو نجيبو الدواسي", "", e));
  },
}));
