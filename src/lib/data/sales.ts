import { createClient } from "@/lib/supabase/client";
import type { Sale, SaleItemSnapshot } from "@/types/sales";
import { nameOf } from "./refs";
import { SHOP } from "@/lib/shop";

/**
 * البيعات.
 *
 * الترقيم كيجي من الباز عبر next_reference(): عدّاد ف طابلة، كيتزاد
 * بـ upsert ذري. الكود القديم كان كيولّد رقم عشوائي ف البراوزر —
 * ممكن يتكرر، وماشي متسلسل. الترقيم المتسلسل ديال الفاتورات إجباري
 * ف المغرب، فهادي ماشي تفصيل.
 */

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function nextReference(prefix: "VTE" | "TCK"): Promise<string> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("next_reference", {
    p_prefix: prefix,
  });
  if (error) throw new Error(error.message);
  return data as string;
}

/**
 * كتسجّل البيعة وأسطرها.
 *
 * الستوك ما كينقصش هنا — الكيس ديجا دوّزو عبر apply_stock_movement()
 * قبل ما يوصل هنا. إلا نقصناه مرة أخرى، السلعة تنقص مرتين.
 */
export async function insertSale(sale: Sale): Promise<void> {
  const supabase = createClient();

  const customerId =
    sale.customer.id && UUID_RE.test(sale.customer.id) ? sale.customer.id : null;

  const { data: inserted, error } = await supabase
    .from("sales")
    .insert({
      reference: sale.id,
      receipt_number: sale.receiptNumber,
      customer_id: customerId,
      customer_name: sale.customer.name,
      customer_phone: sale.customer.phone ?? null,
      cashier_name: sale.cashier,
      subtotal_ht: sale.subtotalHT,
      total_vat: sale.totalVAT,
      discount_amount: sale.discountAmount,
      total_ttc: sale.totalTTC,
      total_quantity: sale.totalQuantity,
      payment_method: sale.payment.method,
      cash_received: sale.payment.cashReceived ?? null,
      change_given: sale.payment.changeGiven ?? null,
      payment_reference: sale.payment.reference ?? null,
      status: sale.status,
      created_at: sale.createdAt,
    })
    .select("id")
    .single();

  if (error || !inserted) throw new Error(error?.message ?? "ما تسجلاتش البيعة");

  const { error: itemsError } = await supabase.from("sale_items").insert(
    sale.items.map((item: SaleItemSnapshot) => ({
      sale_id: inserted.id,
      product_id: UUID_RE.test(item.productId) ? item.productId : null,
      name: item.name,
      sku: item.sku,
      barcode: item.barcode || null,
      category_name: item.category || null,
      quantity: item.quantity,
      unit_price_ttc: item.unitPriceTTC,
      unit_price_ht: item.unitPriceHT,
      unit_cost_ht: item.unitCostHT ?? null,
      vat_rate: item.vatRate,
      discount_amount: item.discountAmount,
      total_ht: item.totalHT,
      total_vat: item.totalVAT,
      total_ttc: item.totalTTC,
      serial_number: item.serialNumber ?? null,
      warranty: item.warranty,
    }))
  );

  if (itemsError) {
    // بلا الأسطر، البيعة ماشي بيعة — نحيدوها بدل ما نخليو تشيكي خاوي
    await supabase.from("sales").delete().eq("id", inserted.id);
    throw new Error(itemsError.message);
  }
}

interface SaleRow {
  id: string;
  reference: string;
  receipt_number: string;
  customer_id: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  cashier_name: string | null;
  location_id: string | null;
  subtotal_ht: string | number;
  total_vat: string | number;
  discount_amount: string | number;
  total_ttc: string | number;
  total_quantity: number;
  payment_method: Sale["payment"]["method"];
  cash_received: string | number | null;
  change_given: string | number | null;
  payment_reference: string | null;
  status: Sale["status"];
  notes: string | null;
  created_at: string;
  items: {
    product_id: string | null;
    name: string;
    sku: string;
    barcode: string | null;
    category_name: string | null;
    quantity: number;
    unit_price_ttc: string | number;
    unit_price_ht: string | number;
    unit_cost_ht: string | number | null;
    vat_rate: string | number;
    discount_amount: string | number;
    total_ht: string | number;
    total_vat: string | number;
    total_ttc: string | number;
    serial_number: string | null;
    warranty: string | null;
  }[];
}

const num = (v: string | number | null | undefined) => {
  if (v === null || v === undefined) return 0;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
};

const METHOD_LABEL: Record<Sale["payment"]["method"], string> = {
  cash: "كاش",
  card: "كارط بانكير (CMI)",
  transfer: "فيرمون بانكير",
};

export async function fetchSales(limit = 500): Promise<Sale[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("sales")
    .select(
      `id, reference, receipt_number, customer_id, customer_name, customer_phone,
       cashier_name, location_id, subtotal_ht, total_vat, discount_amount,
       total_ttc, total_quantity, payment_method, cash_received, change_given,
       payment_reference, status, notes, created_at,
       items:sale_items(product_id, name, sku, barcode, category_name, quantity,
         unit_price_ttc, unit_price_ht, unit_cost_ht, vat_rate, discount_amount,
         total_ht, total_vat, total_ttc, serial_number, warranty)`
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);

  return ((data ?? []) as unknown as SaleRow[]).map((row) => ({
    id: row.reference,
    receiptNumber: row.receipt_number,
    createdAt: row.created_at,
    cashier: row.cashier_name ?? "",
    store: nameOf("locations", row.location_id) || SHOP.name,
    customer: {
      id: row.customer_id ?? undefined,
      name: row.customer_name ?? "كليان عابر",
      phone: row.customer_phone ?? undefined,
    },
    items: (row.items ?? []).map((i) => ({
      productId: i.product_id ?? "",
      name: i.name,
      sku: i.sku,
      barcode: i.barcode ?? "",
      category: i.category_name ?? "",
      quantity: i.quantity,
      unitPriceTTC: num(i.unit_price_ttc),
      unitPriceHT: num(i.unit_price_ht),
      unitCostHT: i.unit_cost_ht === null ? undefined : num(i.unit_cost_ht),
      vatRate: num(i.vat_rate),
      discountAmount: num(i.discount_amount),
      totalHT: num(i.total_ht),
      totalVAT: num(i.total_vat),
      totalTTC: num(i.total_ttc),
      serialNumber: i.serial_number ?? undefined,
      warranty: i.warranty ?? "",
    })),
    totalQuantity: row.total_quantity,
    subtotalHT: num(row.subtotal_ht),
    totalVAT: num(row.total_vat),
    discountAmount: num(row.discount_amount),
    totalTTC: num(row.total_ttc),
    payment: {
      method: row.payment_method,
      methodLabel: METHOD_LABEL[row.payment_method] ?? "",
      amountTTC: num(row.total_ttc),
      cashReceived:
        row.cash_received === null ? undefined : num(row.cash_received),
      changeGiven:
        row.change_given === null ? undefined : num(row.change_given),
      reference: row.payment_reference ?? undefined,
    },
    status: row.status,
  })) as Sale[];
}

export interface CheckoutLine {
  product_id: string;
  quantity: number;
  unit_price_ttc: number;
  discount_amount?: number;
  serial_number?: string;
}

export interface CheckoutParams {
  items: CheckoutLine[];
  paymentMethod: "cash" | "card" | "transfer";
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  cashReceived?: number;
  paymentReference?: string;
  cartDiscount?: number;
  notes?: string;
}

/**
 * البيعة كاملة ف عملية وحدة ف الباز.
 *
 * ماشي اختيار ديال تصميم — الباز كترفض الكتابة المباشرة ف sales
 * و sale_items (ما كايناش سياسة INSERT)، والطريقة الوحيدة هي هاد
 * الدالة. وهادشي هو الصحيح: الرقم، البيعة، البنود، نقصان الستوك،
 * والسيريالات كيوقعو بجوج ولا ما كيوقع والو. ما كاينش حال اللي
 * فيه الستوك ينقص والبيعة ما تتسجلش.
 *
 * كترجع رقم التيكي والمجاميع كما حسباتهم الباز — هادوك هوما
 * الصحاح، ماشي اللي حسبنا ف البراوزر.
 */
export async function checkoutSaleInDb(params: CheckoutParams): Promise<{
  id: string;
  receiptNumber: string;
  reference: string;
  subtotalHT: number;
  totalVAT: number;
  discountAmount: number;
  totalTTC: number;
  totalQuantity: number;
  changeGiven: number | null;
  createdAt: string;
  cashierName: string;
}> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("checkout_sale", {
    p_items: params.items,
    p_payment_method: params.paymentMethod,
    p_customer_id: params.customerId ?? null,
    p_customer_name: params.customerName ?? null,
    p_customer_phone: params.customerPhone ?? null,
    p_cash_received: params.cashReceived ?? null,
    p_payment_reference: params.paymentReference ?? null,
    p_cart_discount: params.cartDiscount ?? 0,
    p_notes: params.notes ?? null,
  });
  if (error) throw new Error(error.message);

  const row = data as Record<string, unknown>;
  const n = (v: unknown) => (v === null || v === undefined ? 0 : Number(v));
  return {
    id: String(row.id),
    receiptNumber: String(row.receipt_number),
    reference: String(row.reference),
    subtotalHT: n(row.subtotal_ht),
    totalVAT: n(row.total_vat),
    discountAmount: n(row.discount_amount),
    totalTTC: n(row.total_ttc),
    totalQuantity: n(row.total_quantity),
    changeGiven: row.change_given === null ? null : n(row.change_given),
    createdAt: String(row.created_at),
    cashierName: String(row.cashier_name ?? ""),
  };
}
