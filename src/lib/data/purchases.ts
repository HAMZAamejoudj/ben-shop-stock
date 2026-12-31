/**
 * بون دو كوموند: شنو طلبنا من الفورنيسور، شنو وصل، وشحال خلّصنا.
 *
 * ملاحظة مهمة: دخول السلعة للستوك ماشي من هنا. ملي كتوصل ليفريزون،
 * الستور كينادي على recordMovement، اللي كيدوز على apply_stock_movement
 * ف الباز — فالكمية والحركة كيتبدلو بجوج ف نفس العملية. هاد الملف
 * كيسجل غير الورقة ديال الكوموند.
 */

import { createClient } from "@/lib/supabase/client";
import type {
  PurchaseOrder,
  PurchaseLine,
  PurchasePayment,
  PurchaseStatus,
} from "@/types/purchases";

const num = (v: unknown): number => (v === null || v === undefined ? 0 : Number(v));

const SELECT = `
  id, reference, status, order_date, expected_date, received_date,
  shipping_cost, vat_rate, invoice_number, notes, created_by,
  supplier:suppliers(name),
  lines:purchase_lines(id, product_id, product_name, sku, quantity_ordered, quantity_received, unit_cost),
  payments:purchase_payments(id, amount, method, reference, paid_at)
`;

interface OrderRow {
  id: string;
  reference: string;
  status: PurchaseStatus | null;
  order_date: string | null;
  expected_date: string | null;
  received_date: string | null;
  shipping_cost: string | number | null;
  vat_rate: string | number | null;
  invoice_number: string | null;
  notes: string | null;
  created_by: string | null;
  supplier: { name: string } | null;
  lines:
    | {
        id: string;
        product_id: string;
        product_name: string;
        sku: string;
        quantity_ordered: number;
        quantity_received: number | null;
        unit_cost: string | number;
      }[]
    | null;
  payments:
    | {
        id: string;
        amount: string | number;
        method: PurchasePayment["method"];
        reference: string | null;
        paid_at: string | null;
      }[]
    | null;
}

function toOrder(row: OrderRow): PurchaseOrder {
  return {
    id: row.id,
    reference: row.reference,
    supplierName: row.supplier?.name ?? "—",
    status: row.status ?? "draft",
    orderDate: row.order_date ?? new Date().toISOString().slice(0, 10),
    expectedDate: row.expected_date ?? undefined,
    receivedDate: row.received_date ?? undefined,
    shippingCost: num(row.shipping_cost),
    vatRate: num(row.vat_rate),
    invoiceNumber: row.invoice_number ?? undefined,
    notes: row.notes ?? undefined,
    createdBy: row.created_by ?? "",
    lines: (row.lines ?? []).map(
      (l): PurchaseLine => ({
        id: l.id,
        productId: l.product_id,
        productName: l.product_name,
        sku: l.sku,
        quantityOrdered: l.quantity_ordered,
        quantityReceived: l.quantity_received ?? 0,
        unitCost: num(l.unit_cost),
      })
    ),
    payments: (row.payments ?? []).map(
      (p): PurchasePayment => ({
        id: p.id,
        amount: num(p.amount),
        method: p.method,
        reference: p.reference ?? undefined,
        date: p.paid_at ?? new Date().toISOString().slice(0, 10),
      })
    ),
  };
}

export async function fetchPurchaseOrders(limit = 500): Promise<PurchaseOrder[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("purchase_orders")
    .select(SELECT)
    .order("order_date", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data as unknown as OrderRow[]).map(toOrder);
}

export async function nextPurchaseReference(): Promise<string> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("next_reference", { p_prefix: "BC" });
  if (error) throw new Error(error.message);
  return data as string;
}

async function supplierIdByName(name: string): Promise<string> {
  const supabase = createClient();
  const { data } = await supabase
    .from("suppliers")
    .select("id")
    .ilike("name", name.trim())
    .maybeSingle();
  const id = (data as { id: string } | null)?.id;
  if (!id) {
    throw new Error(`ما لقيناش الفورنيسور "${name}" ف الباز.`);
  }
  return id;
}

export async function insertPurchaseOrder(order: PurchaseOrder): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase.from("purchase_orders").insert({
    id: order.id,
    reference: order.reference,
    supplier_id: await supplierIdByName(order.supplierName),
    status: order.status,
    order_date: order.orderDate.slice(0, 10),
    expected_date: order.expectedDate?.slice(0, 10) ?? null,
    shipping_cost: order.shippingCost,
    vat_rate: order.vatRate,
    notes: order.notes ?? null,
  });
  if (error) throw new Error(error.message);

  if (order.lines.length === 0) return;

  const { error: lineErr } = await supabase.from("purchase_lines").insert(
    order.lines.map((l) => ({
      id: l.id,
      order_id: order.id,
      product_id: l.productId,
      product_name: l.productName,
      sku: l.sku,
      quantity_ordered: l.quantityOrdered,
      quantity_received: l.quantityReceived,
      unit_cost: l.unitCost,
    }))
  );
  if (lineErr) {
    // كوموند بلا خطوط ماشي كوموند. كنمسحوها بدل ما نخليو ورقة
    // خاوية ف الليستة.
    await supabase.from("purchase_orders").delete().eq("id", order.id);
    throw new Error(lineErr.message);
  }
}

/**
 * التعديل كيعوض الخطوط كاملين. الخط ديال كوموند ما عندوش تاريخ
 * خاص بيه — اللي كيهم هو شنو طلبنا دابا — والكميات اللي وصلو
 * كيتعاودو يتصيفطو مع الخطوط الجداد.
 */
export async function updatePurchaseOrder(order: PurchaseOrder): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase
    .from("purchase_orders")
    .update({
      supplier_id: await supplierIdByName(order.supplierName),
      status: order.status,
      order_date: order.orderDate.slice(0, 10),
      expected_date: order.expectedDate?.slice(0, 10) ?? null,
      received_date: order.receivedDate?.slice(0, 10) ?? null,
      shipping_cost: order.shippingCost,
      vat_rate: order.vatRate,
      invoice_number: order.invoiceNumber ?? null,
      notes: order.notes ?? null,
    })
    .eq("id", order.id);
  if (error) throw new Error(error.message);

  const { error: delErr } = await supabase
    .from("purchase_lines")
    .delete()
    .eq("order_id", order.id);
  if (delErr) throw new Error(delErr.message);

  if (order.lines.length === 0) return;

  const { error: lineErr } = await supabase.from("purchase_lines").insert(
    order.lines.map((l) => ({
      id: l.id,
      order_id: order.id,
      product_id: l.productId,
      product_name: l.productName,
      sku: l.sku,
      quantity_ordered: l.quantityOrdered,
      quantity_received: l.quantityReceived,
      unit_cost: l.unitCost,
    }))
  );
  if (lineErr) throw new Error(lineErr.message);
}

export async function updateOrderStatus(
  orderId: string,
  status: PurchaseStatus,
  receivedDate?: string
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("purchase_orders")
    .update({
      status,
      received_date: receivedDate ? receivedDate.slice(0, 10) : null,
    })
    .eq("id", orderId);
  if (error) throw new Error(error.message);
}

export async function updateLineReceived(
  lineId: string,
  quantityReceived: number
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("purchase_lines")
    .update({ quantity_received: quantityReceived })
    .eq("id", lineId);
  if (error) throw new Error(error.message);
}

export async function setInvoiceNumber(
  orderId: string,
  invoiceNumber: string
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("purchase_orders")
    .update({ invoice_number: invoiceNumber || null })
    .eq("id", orderId);
  if (error) throw new Error(error.message);
}

export async function insertPurchasePayment(
  orderId: string,
  payment: PurchasePayment
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("purchase_payments").insert({
    id: payment.id,
    order_id: orderId,
    amount: payment.amount,
    method: payment.method,
    reference: payment.reference ?? null,
    paid_at: payment.date.slice(0, 10),
  });
  if (error) throw new Error(error.message);
}

export async function deletePurchaseOrder(orderId: string): Promise<void> {
  // الخطوط والخلاص كيمشيو معاها: المفاتيح ON DELETE CASCADE.
  const supabase = createClient();
  const { error } = await supabase
    .from("purchase_orders")
    .delete()
    .eq("id", orderId);
  if (error) throw new Error(error.message);
}
