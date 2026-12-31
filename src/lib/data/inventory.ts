import { createClient } from "@/lib/supabase/client";
import type { SerialUnit, StockMovement, StockMovementType } from "@/types/inventory";
import { idOf, nameOf } from "./refs";

/**
 * حركات الستوك.
 *
 * الكمية ديال السلعة ما كتتكتبش نيشان — كاين trigger ف الباز كيرفضها.
 * كل تبديل كيدوز عبر apply_stock_movement()، اللي كيقفل الصف، كيتحقق
 * أن الستوك ما غاديش يطيح تحت الصفر، كيبدّل الكمية وكيكتب السطر ف
 * الجورنال — كلشي ف عملية وحدة. هكا ما يمكنش تكون حركة بلا تبديل
 * ولا تبديل بلا حركة.
 */

interface MovementRow {
  id: string;
  product_id: string;
  type: StockMovementType;
  quantity_delta: number;
  previous_quantity: number;
  new_quantity: number;
  unit_cost: number | string | null;
  total_cost_delta: number | string | null;
  reason: string | null;
  reference: string | null;
  location_id: string | null;
  serials: string[] | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  product: { name: string; sku: string; barcode: string | null } | null;
}

const num = (v: number | string | null | undefined) => {
  if (v === null || v === undefined) return 0;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
};

export async function fetchMovements(limit = 1000): Promise<StockMovement[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("stock_movements")
    .select(
      `id, product_id, type, quantity_delta, previous_quantity, new_quantity,
       unit_cost, total_cost_delta, reason, reference, location_id, serials,
       notes, created_by, created_at,
       product:products(name, sku, barcode)`
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);

  return ((data ?? []) as unknown as MovementRow[]).map((row) => ({
    id: row.id,
    productId: row.product_id,
    productName: row.product?.name ?? "",
    sku: row.product?.sku ?? "",
    barcode: row.product?.barcode ?? "",
    type: row.type,
    // النص ديال النوع كيتصاوب ف الواجهة على حساب اللغة المختارة،
    // فما كنخزنوهش ف الباز
    typeLabel: "",
    quantityDelta: row.quantity_delta,
    previousQuantity: row.previous_quantity,
    newQuantity: row.new_quantity,
    unitCost: num(row.unit_cost),
    totalCostDelta: num(row.total_cost_delta),
    reason: row.reason ?? "",
    reference: row.reference ?? "",
    createdAt: row.created_at,
    user: row.created_by ?? "",
    location: nameOf("locations", row.location_id),
    notes: row.notes ?? undefined,
    serials: row.serials ?? undefined,
  }));
}

interface SerialRow {
  id: string;
  product_id: string;
  serial_number: string;
  status: SerialUnit["status"];
  location_id: string | null;
  receipt_reference: string | null;
  notes: string | null;
  created_at: string;
}

export async function fetchSerialUnits(): Promise<SerialUnit[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("serial_units")
    .select(
      "id, product_id, serial_number, status, location_id, receipt_reference, notes, created_at"
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return ((data ?? []) as SerialRow[]).map((row) => ({
    id: row.id,
    productId: row.product_id,
    serialNumber: row.serial_number,
    status: row.status,
    location: nameOf("locations", row.location_id),
    receiptReference: row.receipt_reference ?? "",
    createdAt: row.created_at,
    notes: row.notes ?? undefined,
  }));
}

export interface ApplyMovementArgs {
  productId: string;
  type: StockMovementType;
  delta: number;
  reason?: string;
  reference?: string;
  unitCost?: number;
  serials?: string[];
  location?: string;
  notes?: string;
}

/** كيرجّع الـ id الحقيقي ديال الحركة باش الستور يبدّل اللي عندو. */
export async function applyMovement(args: ApplyMovementArgs): Promise<string> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("apply_stock_movement", {
    p_product_id: args.productId,
    p_type: args.type,
    p_delta: args.delta,
    p_reason: args.reason ?? "",
    p_reference: args.reference ?? null,
    p_unit_cost: args.unitCost ?? null,
    p_serials: args.serials ?? [],
    p_location_id: idOf("locations", args.location),
    p_notes: args.notes ?? null,
  });

  if (error) throw new Error(error.message);

  const row = data as { id?: string } | null;
  return row?.id ?? "";
}
