/**
 * قراية وكتابة الريباراسيون ف Supabase.
 *
 * الدوسي ديال ريباراسيون وحدة مفرّق على 7 طابلات: الدوسي راسو،
 * الشيكليست، القطع، الدوفي، الخلاص، النشاط، والتصاور. التطبيق
 * كيبغي أوبجي واحد فيه كلشي. الترجمة بجوج الجهات كاملة هنا، باش
 * حتى كومبوزان ما يعرف شكل الباز.
 *
 * الفلوس ف بوسطݣري `numeric`، وكتوصل نص ماشي رقم — كل حقل ديال
 * الفلوس كيدوز على num().
 */

import { createClient } from "@/lib/supabase/client";
import type {
  RepairRecord,
  RepairStatus,
  RepairPriority,
  DeviceType,
  DeviceCondition,
  ChecklistItem,
  RepairPart,
  RepairQuote,
  RepairPayment,
  RepairActivity,
  PartUsageStatus,
  QuoteStatus,
} from "@/types/repairs";
import { DEVICE_TYPE_LABELS } from "@/types/repairs";

function num(v: unknown): number {
  const n = typeof v === "string" ? parseFloat(v) : (v as number);
  return Number.isFinite(n) ? n : 0;
}

const METHOD_LABEL: Record<string, string> = {
  cash: "كاش",
  card: "كارط",
  transfer: "فيغمو",
};

/** الحالة الفارغة، باش الواجهة ما تطيحش على دوسي قديم بلا تفاصيل. */
const EMPTY_CONDITION: DeviceCondition = {
  screenCondition: "",
  chassisCondition: "",
  buttonsCondition: "",
  batteryCondition: "",
  chargingCondition: "",
  poweredOnAtIntake: false,
  visibleDamage: "",
  photos: [],
};

const SELECT = `
  id, repair_number, customer_id, customer_name, customer_phone,
  customer_whatsapp, customer_email, customer_address,
  device_type, device_brand, device_model, device_serial, device_imei,
  device_color, device_under_warranty, device_specs, original_sale_id,
  intake_condition, accessories, accessories_notes,
  reported_issue, detailed_description, symptoms, requested_repair,
  technician_diagnosis, diagnosed_at, technician_recommendations,
  priority, status, status_reason, technician_id, technician_name,
  received_at, expected_diagnosis_date, estimated_delivery_date,
  internal_notes, delivered_at, delivered_by, accessories_returned,
  delivery_notes, created_at, updated_at,
  checklist:repair_checklist_items(id, label, checked, checked_at, checked_by, sort_order),
  parts:repair_parts(id, product_id, product_name, sku, quantity, unit_cost, unit_price, status, consumed_at, movement_id),
  quotes:repair_quotes(id, revision_number, diagnostic_fee, estimated_parts, estimated_labor, other_fees, discount, vat_rate, status, approved_at, customer_feedback_notes, created_at),
  payments:repair_payments(id, amount, method, kind, reference, paid_at, recorded_by),
  activities:repair_activities(id, action, description, details, actor_name, created_at)
`;

/* ------------------------------------------------------------------ */
/* من الباز للتطبيق                                                    */
/* ------------------------------------------------------------------ */

interface QuoteRow {
  id: string;
  revision_number: number;
  diagnostic_fee: unknown;
  estimated_parts: unknown;
  estimated_labor: unknown;
  other_fees: unknown;
  discount: unknown;
  vat_rate: unknown;
  status: QuoteStatus;
  approved_at: string | null;
  customer_feedback_notes: string | null;
  created_at: string;
}

/**
 * الدوفي: الباز كتسجل غير المكوّنات، والمجاميع كيتحسبو هنا.
 * بهاد الطريقة ما يمكنش يكون مجموع مسجّل ما كيوافقش المكوّنات
 * ديالو — وهادي كتوقع ملي كتسجل الجوج.
 */
function toQuote(row: QuoteRow): RepairQuote {
  const diagnosticFee = num(row.diagnostic_fee);
  const estimatedParts = num(row.estimated_parts);
  const estimatedLabor = num(row.estimated_labor);
  const otherFees = num(row.other_fees);
  const discount = num(row.discount);
  const vatRate = num(row.vat_rate);

  const subtotalHT =
    diagnosticFee + estimatedParts + estimatedLabor + otherFees - discount;
  const totalVAT = Math.round(subtotalHT * (vatRate / 100) * 100) / 100;
  const totalTTC = Math.round((subtotalHT + totalVAT) * 100) / 100;

  return {
    id: row.id,
    revisionNumber: row.revision_number,
    createdAt: row.created_at,
    diagnosticFee,
    estimatedParts,
    estimatedLabor,
    otherFees,
    discount,
    vatRate,
    subtotalHT,
    totalVAT,
    totalTTC,
    status: row.status,
    approvedAt: row.approved_at ?? undefined,
    customerFeedbackNotes: row.customer_feedback_notes ?? undefined,
  };
}

const EMPTY_QUOTE: RepairQuote = {
  id: "",
  revisionNumber: 0,
  createdAt: new Date(0).toISOString(),
  diagnosticFee: 0,
  estimatedParts: 0,
  estimatedLabor: 0,
  otherFees: 0,
  discount: 0,
  vatRate: 20,
  subtotalHT: 0,
  totalVAT: 0,
  totalTTC: 0,
  status: "draft",
};

/* eslint-disable @typescript-eslint/no-explicit-any */
function toRepair(row: any): RepairRecord {
  const deviceType = row.device_type as DeviceType;

  const checklist: ChecklistItem[] = (row.checklist ?? [])
    .slice()
    .sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((c: any) => ({
      id: c.id,
      label: c.label,
      checked: c.checked,
      checkedAt: c.checked_at ?? undefined,
      checkedBy: c.checked_by ?? undefined,
    }));

  const parts: RepairPart[] = (row.parts ?? []).map((p: any) => ({
    id: p.id,
    repairId: row.id,
    productId: p.product_id ?? "",
    productName: p.product_name,
    sku: p.sku ?? "",
    quantity: p.quantity,
    unitCost: num(p.unit_cost),
    unitPrice: num(p.unit_price),
    status: p.status as PartUsageStatus,
    consumedAt: p.consumed_at ?? undefined,
    inventoryMovementId: p.movement_id ?? undefined,
    isConsumed: p.status === "used",
  }));

  const quotes: RepairQuote[] = (row.quotes ?? [])
    .map(toQuote)
    .sort((a: RepairQuote, b: RepairQuote) => a.revisionNumber - b.revisionNumber);

  // الدوفي الجاري هو آخر مراجعة. دوسي باقي ما تشافش عندو حتى
  // دوفي — كنعطيو واحد خاوي بدل undefined باش الواجهة ما تطيحش.
  const currentQuote = quotes.length > 0 ? quotes[quotes.length - 1] : EMPTY_QUOTE;

  const payments: RepairPayment[] = (row.payments ?? [])
    .map((p: any) => ({
      id: p.id,
      repairId: row.id,
      amount: num(p.amount),
      method: p.method as RepairPayment["method"],
      methodLabel: METHOD_LABEL[p.method] ?? p.method,
      date: p.paid_at,
      reference: p.reference ?? undefined,
      recordedBy: p.recorded_by ?? "",
      type: p.kind as RepairPayment["type"],
    }))
    .sort((a: RepairPayment, b: RepairPayment) => a.date.localeCompare(b.date));

  const totalPaid =
    Math.round(payments.reduce((s, p) => s + p.amount, 0) * 100) / 100;
  const depositReceived =
    Math.round(
      payments.filter((p) => p.type === "deposit").reduce((s, p) => s + p.amount, 0) * 100
    ) / 100;

  const activities: RepairActivity[] = (row.activities ?? [])
    .map((a: any) => ({
      id: a.id,
      repairId: row.id,
      action: a.action,
      description: a.description ?? "",
      timestamp: a.created_at,
      actor: a.actor_name ?? "",
      details: a.details ?? undefined,
    }))
    .sort((a: RepairActivity, b: RepairActivity) =>
      b.timestamp.localeCompare(a.timestamp)
    );

  return {
    id: row.id,
    repairNumber: row.repair_number,
    createdAt: row.created_at,
    updatedAt: row.updated_at,

    customer: {
      id: row.customer_id ?? undefined,
      name: row.customer_name,
      phone: row.customer_phone ?? "",
      whatsapp: row.customer_whatsapp ?? undefined,
      email: row.customer_email ?? undefined,
      address: row.customer_address ?? undefined,
    },

    device: {
      type: deviceType,
      typeLabel: DEVICE_TYPE_LABELS[deviceType] ?? deviceType,
      brand: row.device_brand ?? "",
      model: row.device_model ?? "",
      serialNumber: row.device_serial ?? undefined,
      imei: row.device_imei ?? undefined,
      color: row.device_color ?? undefined,
      warranty: Boolean(row.device_under_warranty),
      // التصاور ولاو ف طابلة بوحدها مع روابط موقّعة، فما كنعمروش
      // هاد الحقل. RepairPhotoGallery هي اللي كتجيبهم بالـ id.
      condition: { ...EMPTY_CONDITION, ...(row.intake_condition ?? {}), photos: [] },
      specs: row.device_specs ?? undefined,
      originalSaleReference: row.original_sale_id ?? undefined,
    },

    accessories: {
      items: row.accessories ?? [],
      notes: row.accessories_notes ?? undefined,
    },

    issue: {
      reportedIssue: row.reported_issue ?? "",
      detailedDescription: row.detailed_description ?? "",
      symptoms: row.symptoms ?? [],
      requestedRepair: row.requested_repair ?? "",
      technicianDiagnosis: row.technician_diagnosis ?? undefined,
      diagnosticDate: row.diagnosed_at ?? undefined,
      technicianRecommendations: row.technician_recommendations ?? undefined,
    },

    priority: row.priority as RepairPriority,
    status: row.status as RepairStatus,
    statusReason: row.status_reason ?? undefined,

    technician: row.technician_name ?? "",
    receptionDate: row.received_at,
    expectedDiagnosisDate: row.expected_diagnosis_date ?? undefined,
    estimatedDeliveryDate: row.estimated_delivery_date ?? undefined,
    internalNotes: row.internal_notes ?? undefined,

    checklist,
    parts,
    quotes,
    currentQuote,
    payments,
    depositReceived,
    totalPaid,
    remainingBalance:
      Math.round((currentQuote.totalTTC - totalPaid) * 100) / 100,

    delivery: row.delivered_at
      ? {
          deliveredAt: row.delivered_at,
          deliveredBy: row.delivered_by ?? "",
          customerSignatureAcknowledged: true,
          accessoriesReturned: Boolean(row.accessories_returned),
          notes: row.delivery_notes ?? undefined,
        }
      : undefined,

    timeline: activities,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/* ------------------------------------------------------------------ */
/* القراية                                                             */
/* ------------------------------------------------------------------ */

export async function fetchRepairs(limit = 500): Promise<RepairRecord[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("repairs")
    .select(SELECT)
    .order("received_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data ?? []).map(toRepair);
}

export async function fetchRepair(id: string): Promise<RepairRecord | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("repairs")
    .select(SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data ? toRepair(data) : null;
}

/* ------------------------------------------------------------------ */
/* الكتابة                                                             */
/* ------------------------------------------------------------------ */

/** رقم الدوسي من الباز، متسلسل ومضمون ما يتعاودش. */
export async function nextRepairNumber(): Promise<string> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("next_reference", {
    p_prefix: "OR",
  });
  if (error) throw new Error(error.message);
  return data as string;
}

/**
 * دوسي جديد: الصف الكبير ومعاه الشيكليست والدوفي اللول والنشاط.
 *
 * إلا طاح شي واحد من الولاد، كنمسحو الدوسي كامل. دوسي بلا شيكليست
 * ولا بلا دوفي كيبان خدام ف الليستة وكيخرّب ملي تحلو.
 */
export async function insertRepair(repair: RepairRecord): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase.from("repairs").insert({
    id: repair.id,
    repair_number: repair.repairNumber,
    customer_id: repair.customer.id ?? null,
    customer_name: repair.customer.name,
    customer_phone: repair.customer.phone,
    customer_whatsapp: repair.customer.whatsapp ?? null,
    customer_email: repair.customer.email ?? null,
    customer_address: repair.customer.address ?? null,
    device_type: repair.device.type,
    device_brand: repair.device.brand,
    device_model: repair.device.model,
    device_serial: repair.device.serialNumber ?? null,
    device_imei: repair.device.imei ?? null,
    device_color: repair.device.color ?? null,
    device_under_warranty: repair.device.warranty,
    device_specs: repair.device.specs ?? null,
    intake_condition: repair.device.condition,
    accessories: repair.accessories.items,
    accessories_notes: repair.accessories.notes ?? null,
    reported_issue: repair.issue.reportedIssue,
    detailed_description: repair.issue.detailedDescription,
    symptoms: repair.issue.symptoms,
    requested_repair: repair.issue.requestedRepair,
    priority: repair.priority,
    status: repair.status,
    technician_name: repair.technician || null,
    received_at: repair.receptionDate,
    expected_diagnosis_date: repair.expectedDiagnosisDate ?? null,
    estimated_delivery_date: repair.estimatedDeliveryDate ?? null,
    internal_notes: repair.internalNotes ?? null,
  });
  if (error) throw new Error(error.message);

  try {
    if (repair.checklist.length > 0) {
      const { error: e } = await supabase.from("repair_checklist_items").insert(
        repair.checklist.map((c, i) => ({
          repair_id: repair.id,
          label: c.label,
          checked: c.checked,
          sort_order: i,
        }))
      );
      if (e) throw new Error(e.message);
    }

    if (repair.currentQuote.id !== "") {
      const { error: e } = await supabase
        .from("repair_quotes")
        .insert(quoteRow(repair.id, repair.currentQuote));
      if (e) throw new Error(e.message);
    }

    if (repair.timeline.length > 0) {
      const { error: e } = await supabase.from("repair_activities").insert(
        repair.timeline.map((a) => ({
          repair_id: repair.id,
          action: a.action,
          description: a.description,
          details: a.details ?? null,
          actor_name: a.actor || null,
        }))
      );
      if (e) throw new Error(e.message);
    }
  } catch (childError) {
    await supabase.from("repairs").delete().eq("id", repair.id);
    throw childError;
  }
}

function quoteRow(repairId: string, q: RepairQuote) {
  return {
    repair_id: repairId,
    revision_number: q.revisionNumber,
    diagnostic_fee: q.diagnosticFee,
    estimated_parts: q.estimatedParts,
    estimated_labor: q.estimatedLabor,
    other_fees: q.otherFees,
    discount: q.discount,
    vat_rate: q.vatRate,
    status: q.status,
    approved_at: q.approvedAt ?? null,
    customer_feedback_notes: q.customerFeedbackNotes ?? null,
  };
}

/** تبديل الحالة، مع السبب ديالها. */
export async function updateRepairStatus(
  repairId: string,
  status: RepairStatus,
  reason?: string
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("repairs")
    .update({ status, status_reason: reason ?? null })
    .eq("id", repairId);
  if (error) throw new Error(error.message);
}

/** أي حقل آخر ف الدوسي راسو (التشخيص، التاريخ، النوط…). */
export async function updateRepairFields(
  repairId: string,
  fields: Record<string, unknown>
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("repairs")
    .update(fields)
    .eq("id", repairId);
  if (error) throw new Error(error.message);
}

export async function insertQuoteRevision(
  repairId: string,
  quote: RepairQuote
): Promise<string> {
  const supabase = createClient();

  // المراجعات القدام كيوليو superseded: الجاري هو آخر واحد برك.
  await supabase
    .from("repair_quotes")
    .update({ status: "superseded" })
    .eq("repair_id", repairId)
    .in("status", ["draft", "pending_approval"]);

  const { data, error } = await supabase
    .from("repair_quotes")
    .insert(quoteRow(repairId, quote))
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return (data as { id: string }).id;
}

export async function insertPayment(
  repairId: string,
  payment: RepairPayment
): Promise<string> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("repair_payments")
    .insert({
      repair_id: repairId,
      amount: payment.amount,
      method: payment.method,
      kind: payment.type,
      reference: payment.reference ?? null,
      paid_at: payment.date,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return (data as { id: string }).id;
}

/**
 * القطعة كتزاد للدوسي بجوج خطوات، وهادشي مقصود:
 *
 *  1. addPart()     — كتسجل السطر، والستوك ما زال ما تحرّكش.
 *  2. consumePart() — دابا القطعة تستعملات بصح: الباز كتنقص الستوك
 *                     وكتكتب الحركة ف نفس العملية، وكتعلّم السطر
 *                     'used'.
 *
 * علاش مفرّقين: الريباراتور كيخطط القطع اللي غيحتاج قبل ما
 * يستعملهم. الستوك خاصو ينقص ملي كتخرج القطعة من الرايون، ماشي
 * ملي كتكتبها ف الورقة.
 *
 * ما كنكتبوش ف products.quantity نيشان — كاين trigger ف الباز
 * كيرفضها، وبحق: كل نقصان خاصو تكون معاه حركة.
 */
export async function addPart(
  repairId: string,
  part: RepairPart
): Promise<string> {
  // الباز كتطلب product_id: القطعة خاصها تكون من الكاطالوݣ، وإلا
  // ما يمكنش ينقص الستوك ديالها. إلا كانت قطعة مشريّة ف اللحظة،
  // خاصها تدخل للكاطالوݣ اللول.
  if (!part.productId) {
    throw new Error("خاص تختار القطعة من الكاطالوݣ قبل ما تزيدها.");
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("repair_parts")
    .insert({
      repair_id: repairId,
      product_id: part.productId,
      product_name: part.productName,
      sku: part.sku ?? "",
      quantity: part.quantity,
      unit_cost: part.unitCost,
      unit_price: part.unitPrice,
      status: part.status,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return (data as { id: string }).id;
}

export async function consumePart(partId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.rpc("consume_repair_part", {
    p_part_id: partId,
  });
  if (error) throw new Error(error.message);
}

export async function setChecklistItem(
  itemId: string,
  checked: boolean
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("repair_checklist_items")
    .update({ checked, checked_at: checked ? new Date().toISOString() : null })
    .eq("id", itemId);
  if (error) throw new Error(error.message);
}

export async function insertActivity(
  repairId: string,
  activity: Pick<RepairActivity, "action" | "description" | "actor" | "details">
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("repair_activities").insert({
    repair_id: repairId,
    action: activity.action,
    description: activity.description,
    details: activity.details ?? null,
    actor_name: activity.actor || null,
  });
  if (error) throw new Error(error.message);
}

export async function markDelivered(
  repairId: string,
  opts: { accessoriesReturned: boolean; notes?: string }
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("repairs")
    .update({
      status: "delivered",
      delivered_at: new Date().toISOString(),
      accessories_returned: opts.accessoriesReturned,
      delivery_notes: opts.notes ?? null,
    })
    .eq("id", repairId);
  if (error) throw new Error(error.message);
}

export async function deleteRepair(repairId: string): Promise<void> {
  // الولاد كيمشيو معاه: المفاتيح كلهم ON DELETE CASCADE.
  const supabase = createClient();
  const { error } = await supabase.from("repairs").delete().eq("id", repairId);
  if (error) throw new Error(error.message);
}

export async function removePart(partId: string): Promise<void> {
  // غير القطعة اللي باقي ما تستعملاتش: اللي تحسبات عندها حركة
  // ستوك، ومسحها كيخلي نقصان بلا سبب مكتوب.
  const supabase = createClient();
  const { error } = await supabase
    .from("repair_parts")
    .delete()
    .eq("id", partId)
    .neq("status", "used");
  if (error) throw new Error(error.message);
}

export async function updateQuoteStatus(
  quoteId: string,
  status: QuoteStatus,
  notes?: string
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("repair_quotes")
    .update({
      status,
      approved_at: status === "approved" ? new Date().toISOString() : null,
      customer_feedback_notes: notes ?? null,
    })
    .eq("id", quoteId);
  if (error) throw new Error(error.message);
}
