/**
 * كيصيفط الداطا ديال التجربة اللي كاينة ف src/data/mock ل Supabase.
 *
 * كيخدم بالمفتاح السري، يعني كيتجاوز RLS — خاصو يتشغّل غير من هنا،
 * عمرو ما يمشي للبراوزر.
 *
 *   node --env-file=.env.local scripts/seed-supabase.mjs
 */
// jiti مركّب عن طريق pnpm، فما كاينش ف الجذر ديال node_modules
const { createJiti } = await import(
  new URL("../node_modules/.pnpm/jiti@2.7.0/node_modules/jiti/lib/jiti.mjs", import.meta.url)
);
import crypto from "node:crypto";

const jiti = createJiti(import.meta.url, {
  alias: { "@": new URL("../src", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1") },
});

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.SUPABASE_SECRET_KEY;
if (!URL_ || !KEY) throw new Error("ناقص NEXT_PUBLIC_SUPABASE_URL ولا SUPABASE_SECRET_KEY");

const { PRODUCT_CATEGORIES, PRODUCT_BRANDS, INITIAL_PRODUCTS } =
  await jiti.import("../src/data/mock/products-data.ts");
const { INITIAL_SUPPLIERS } = await jiti.import("../src/data/mock/partners-data.ts");
const { INITIAL_CUSTOMERS, INITIAL_SALES } = await jiti.import("../src/data/mock/sales-data.ts");
const { INITIAL_STOCK_MOVEMENTS, INITIAL_SERIAL_UNITS } =
  await jiti.import("../src/data/mock/inventory-data.ts");
const { INITIAL_PURCHASE_ORDERS } = await jiti.import("../src/data/mock/purchases-data.ts");
const { INITIAL_REPAIRS } = await jiti.import("../src/data/mock/repairs-data.ts");

const uuid = () => crypto.randomUUID();

async function insert(table, rows) {
  if (!rows.length) return;
  for (let i = 0; i < rows.length; i += 200) {
    const chunk = rows.slice(i, i + 200);
    const r = await fetch(`${URL_}/rest/v1/${table}`, {
      method: "POST",
      headers: {
        apikey: KEY,
        authorization: `Bearer ${KEY}`,
        "content-type": "application/json",
        prefer: "return=minimal",
      },
      body: JSON.stringify(chunk),
    });
    if (!r.ok) throw new Error(`${table}: ${r.status} ${(await r.text()).slice(0, 400)}`);
  }
  console.log(`  ${String(rows.length).padStart(4)}  ${table}`);
}

// ---- التصاور: الملف القديم → الرابط ديال Storage ----
const PUBLIC = `${URL_}/storage/v1/object/public/products`;
function imageUrl(p) {
  const base = p?.split("/").pop()?.replace(/\.[^.]+$/, "");
  if (!base || base === "placeholder") return null;
  return `${PUBLIC}/${base}.webp`;
}

// ================= 1. البلايص =================
const locationNames = [
  ...new Set([
    ...INITIAL_PRODUCTS.map((p) => p.location),
    ...INITIAL_SERIAL_UNITS.map((s) => s.location),
    ...INITIAL_STOCK_MOVEMENTS.map((m) => m.location),
  ].filter(Boolean)),
];
const locId = Object.fromEntries(locationNames.map((n) => [n, uuid()]));
await insert(
  "locations",
  locationNames.map((n, i) => ({ id: locId[n], name: n, is_default: i === 0 }))
);

// ================= 2. الكاطالوݣ =================
const catId = Object.fromEntries(PRODUCT_CATEGORIES.map((c) => [c.name, uuid()]));
await insert(
  "categories",
  PRODUCT_CATEGORIES.map((c, i) => ({ id: catId[c.name], name: c.name, sort_order: i }))
);

const shelfId = {};
const shelves = [];
for (const c of PRODUCT_CATEGORIES) {
  c.subCategories.forEach((s, i) => {
    const id = uuid();
    shelfId[`${c.name}|${s}`] = id;
    shelves.push({ id, category_id: catId[c.name], name: s, sort_order: i });
  });
}
await insert("category_shelves", shelves);

const brandId = Object.fromEntries(PRODUCT_BRANDS.map((b) => [b.name, uuid()]));
await insert(
  "brands",
  PRODUCT_BRANDS.map((b) => ({
    id: brandId[b.name],
    name: b.name,
    category_id: catId[b.category] ?? null,
  }))
);

// ================= 3. الفورنيسورات والكليان =================
const supId = Object.fromEntries(INITIAL_SUPPLIERS.map((s) => [s.name, uuid()]));
await insert(
  "suppliers",
  INITIAL_SUPPLIERS.map((s) => ({
    id: supId[s.name],
    name: s.name,
    kind: s.kind,
    contact_name: s.contactName || null,
    phone: s.phone,
    email: s.email ?? null,
    city: s.city ?? null,
    address: s.address ?? null,
    ice: s.ice ?? null,
    payment_terms: s.paymentTerms,
    notes: s.notes ?? null,
    is_active: s.isActive,
    created_at: s.createdAt,
  }))
);

const custId = {};
const customers = [];
for (const c of INITIAL_CUSTOMERS) {
  if (customers.some((x) => x.phone === c.phone)) continue; // النمرة unique
  const id = uuid();
  custId[c.id] = id;
  customers.push({
    id,
    name: c.name,
    phone: c.phone,
    email: c.email ?? null,
    kind: c.kind ?? "particulier",
    city: c.city ?? null,
    address: c.address ?? null,
    ice: c.ice ?? null,
    notes: c.notes ?? null,
    created_at: c.createdAt,
  });
}
await insert("customers", customers);

// ================= 4. السلعة =================
const prodId = Object.fromEntries(INITIAL_PRODUCTS.map((p) => [p.id, uuid()]));
await insert(
  "products",
  INITIAL_PRODUCTS.map((p) => ({
    id: prodId[p.id],
    name: p.name,
    type: p.type,
    internal_reference: p.internalReference,
    sku: p.sku,
    barcode: p.barcode || null,
    brand_id: brandId[p.brand] ?? null,
    category_id: catId[p.category] ?? null,
    shelf_id: shelfId[`${p.category}|${p.subCategory}`] ?? null,
    supplier_id: supId[p.supplier] ?? null,
    location_id: locId[p.location] ?? null,
    short_description: p.shortDescription ?? "",
    description: p.description ?? "",
    status: p.status,
    is_featured: p.isFeatured,
    purchase_price: p.purchasePrice,
    sale_price: p.salePrice,
    promotional_price: p.promotionalPrice ?? null,
    vat_rate: p.vatRate,
    availability: p.availability,
    warranty: p.warranty,
    quantity: p.quantity,
    alert_threshold: p.alertThreshold,
    tracking_mode: p.trackingMode,
    specs: p.specs ?? {},
    created_at: p.createdAt,
    updated_at: p.updatedAt,
  }))
);

const images = [];
for (const p of INITIAL_PRODUCTS) {
  p.images.forEach((src, i) => {
    const url = imageUrl(src);
    if (!url) return;
    images.push({
      product_id: prodId[p.id],
      url,
      sort_order: i,
      is_main: i === (p.mainImageIndex ?? 0),
    });
  });
}
await insert("product_images", images);

await insert(
  "serial_units",
  INITIAL_SERIAL_UNITS.filter((s) => prodId[s.productId]).map((s) => ({
    product_id: prodId[s.productId],
    serial_number: s.serialNumber,
    status: s.status,
    location_id: locId[s.location] ?? null,
    receipt_reference: s.receiptReference ?? null,
    notes: s.notes ?? null,
    created_at: s.createdAt,
  }))
);

// ================= 5. حركات الستوك =================
await insert(
  "stock_movements",
  INITIAL_STOCK_MOVEMENTS.filter((m) => prodId[m.productId]).map((m) => ({
    product_id: prodId[m.productId],
    type: m.type,
    quantity_delta: m.quantityDelta,
    previous_quantity: m.previousQuantity,
    new_quantity: m.newQuantity,
    unit_cost: m.unitCost,
    total_cost_delta: m.totalCostDelta,
    reason: m.reason ?? "",
    reference: m.reference ?? null,
    location_id: locId[m.location] ?? null,
    serials: m.serials ?? [],
    notes: m.notes ?? null,
    created_at: m.createdAt,
  }))
);

// ================= 6. الشريان =================
const orders = [];
const lines = [];
const opays = [];
for (const o of INITIAL_PURCHASE_ORDERS) {
  const id = uuid();
  orders.push({
    id,
    reference: o.reference,
    supplier_id: supId[o.supplierName],
    status: o.status,
    order_date: o.orderDate,
    expected_date: o.expectedDate ?? null,
    received_date: o.receivedDate ?? null,
    shipping_cost: o.shippingCost,
    vat_rate: o.vatRate,
    invoice_number: o.invoiceNumber ?? null,
    notes: o.notes ?? null,
  });
  for (const l of o.lines) {
    if (!prodId[l.productId]) continue;
    lines.push({
      order_id: id,
      product_id: prodId[l.productId],
      product_name: l.productName,
      sku: l.sku,
      quantity_ordered: l.quantityOrdered,
      quantity_received: l.quantityReceived,
      unit_cost: l.unitCost,
    });
  }
  for (const p of o.payments ?? []) {
    opays.push({
      order_id: id,
      amount: p.amount,
      method: p.method,
      reference: p.reference ?? null,
      paid_at: p.date,
    });
  }
}
await insert("purchase_orders", orders.filter((o) => o.supplier_id));
await insert("purchase_lines", lines);
await insert("purchase_payments", opays);

// ================= 7. البيعات =================
const sales = [];
const saleItems = [];
for (const s of INITIAL_SALES) {
  const id = uuid();
  sales.push({
    id,
    reference: s.id,
    receipt_number: s.receiptNumber,
    customer_id: custId[s.customer.id] ?? null,
    customer_name: s.customer.name,
    customer_phone: s.customer.phone ?? null,
    cashier_name: s.cashier,
    location_id: locId[s.store] ?? null,
    subtotal_ht: s.subtotalHT,
    total_vat: s.totalVAT,
    discount_amount: s.discountAmount,
    total_ttc: s.totalTTC,
    total_quantity: s.totalQuantity,
    payment_method: s.payment.method,
    cash_received: s.payment.cashReceived ?? null,
    change_given: s.payment.changeGiven ?? null,
    payment_reference: s.payment.reference ?? null,
    status: s.status,
    notes: s.notes ?? null,
    created_at: s.createdAt,
  });
  for (const it of s.items) {
    saleItems.push({
      sale_id: id,
      product_id: prodId[it.productId] ?? null,
      name: it.name,
      sku: it.sku,
      barcode: it.barcode ?? null,
      category_name: it.category ?? null,
      quantity: it.quantity,
      unit_price_ttc: it.unitPriceTTC,
      unit_price_ht: it.unitPriceHT,
      vat_rate: it.vatRate,
      discount_amount: it.discountAmount,
      total_ht: it.totalHT,
      total_vat: it.totalVAT,
      total_ttc: it.totalTTC,
      serial_number: it.serialNumber ?? null,
      warranty: it.warranty ?? null,
    });
  }
}
await insert("sales", sales);
await insert("sale_items", saleItems);

// ================= 8. الريباراسيون =================
const repairs = [];
const photos = [];
const checks = [];
const parts = [];
const quotes = [];
const rpays = [];
const acts = [];
for (const r of INITIAL_REPAIRS) {
  const id = uuid();
  const d = r.device;
  repairs.push({
    id,
    repair_number: r.repairNumber,
    customer_id: custId[r.customer.id] ?? null,
    customer_name: r.customer.name,
    customer_phone: r.customer.phone,
    customer_whatsapp: r.customer.whatsapp ?? null,
    customer_email: r.customer.email ?? null,
    customer_address: r.customer.address ?? null,
    device_type: d.type,
    device_brand: d.brand,
    device_model: d.model,
    device_serial: d.serialNumber ?? null,
    device_imei: d.imei ?? null,
    device_color: d.color ?? null,
    device_under_warranty: d.warranty,
    device_specs: d.specs ?? {},
    intake_condition: d.condition ?? {},
    accessories: r.accessories?.items ?? [],
    accessories_notes: r.accessories?.notes ?? null,
    reported_issue: r.issue.reportedIssue,
    detailed_description: r.issue.detailedDescription ?? "",
    symptoms: r.issue.symptoms ?? [],
    requested_repair: r.issue.requestedRepair ?? null,
    technician_diagnosis: r.issue.technicianDiagnosis ?? null,
    diagnosed_at: r.issue.diagnosticDate ?? null,
    technician_recommendations: r.issue.technicianRecommendations ?? null,
    priority: r.priority,
    status: r.status,
    status_reason: r.statusReason ?? null,
    technician_name: r.technician ?? null,
    received_at: r.receptionDate,
    expected_diagnosis_date: r.expectedDiagnosisDate ?? null,
    estimated_delivery_date: r.estimatedDeliveryDate ?? null,
    internal_notes: r.internalNotes ?? null,
    delivered_at: r.delivery?.deliveredAt ?? null,
    accessories_returned: r.delivery?.accessoriesReturned ?? null,
    delivery_notes: r.delivery?.notes ?? null,
    created_at: r.createdAt,
    updated_at: r.updatedAt,
  });

  for (const p of d.condition?.photos ?? []) {
    if (p.includes("placeholder")) continue;
    photos.push({ repair_id: id, url: p });
  }
  (r.checklist ?? []).forEach((c, i) =>
    checks.push({
      repair_id: id,
      label: c.label,
      checked: c.checked,
      checked_at: c.checkedAt ?? null,
      sort_order: i,
    })
  );
  for (const p of r.parts ?? []) {
    if (!prodId[p.productId]) continue;
    parts.push({
      repair_id: id,
      product_id: prodId[p.productId],
      product_name: p.productName,
      sku: p.sku,
      quantity: p.quantity,
      unit_cost: p.unitCost,
      unit_price: p.unitPrice,
      status: p.status,
      consumed_at: p.consumedAt ?? null,
    });
  }
  for (const q of r.quotes ?? []) {
    quotes.push({
      repair_id: id,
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
      created_at: q.createdAt,
    });
  }
  for (const p of r.payments ?? []) {
    rpays.push({
      repair_id: id,
      amount: p.amount,
      method: p.method,
      kind: p.type,
      reference: p.reference ?? null,
      paid_at: p.date,
    });
  }
  for (const a of r.timeline ?? []) {
    acts.push({
      repair_id: id,
      action: a.action,
      description: a.description,
      details: a.details ?? {},
      actor_name: a.actor ?? null,
      created_at: a.timestamp,
    });
  }
}
await insert("repairs", repairs);
await insert("repair_photos", photos);
await insert("repair_checklist_items", checks);
await insert("repair_parts", parts);
await insert("repair_quotes", quotes);
await insert("repair_payments", rpays);
await insert("repair_activities", acts);

// ================= 9. العدّادات =================
// باش الفاكتورة الجاية تكمل من فين وقفات الداطا ديال التجربة
const maxOf = (list, re) =>
  Math.max(0, ...list.map((v) => Number(String(v).match(re)?.[1] ?? 0)));
const year = new Date().getFullYear();
await insert("document_counters", [
  { prefix: "VTE", year, last_value: maxOf(INITIAL_SALES.map((s) => s.id), /(\d+)$/) },
  { prefix: "TCK", year, last_value: maxOf(INITIAL_SALES.map((s) => s.receiptNumber), /(\d+)$/) },
  { prefix: "BC", year, last_value: maxOf(INITIAL_PURCHASE_ORDERS.map((o) => o.reference), /(\d+)$/) },
]);

console.log("\nصافي — الداطا ديال التجربة واجدة ف Supabase.");
