/**
 * القراية والكتابة ديال التعبئة ف Supabase. البيع والإلغاء ومسح الشرا
 * كيدوزو من دوال الباز (0014) باش الستوك ما يولّيش ناقص.
 */
import { createClient } from "@/lib/supabase/client";
import {
  DEFAULT_RECHARGE_SETTINGS,
  OPERATORS,
  type Operator,
  type RechargeClient,
  type RechargeExpense,
  type RechargeLine,
  type RechargePurchase,
  type RechargeSale,
  type RechargeSettings,
} from "@/lib/recharge";

/** Supabase كيرجع 1000 سطر ف المرة: كنجيبو حتى نساليو */
const PAGE = 1000;

interface LineRow {
  operator: Operator;
  denom: number;
  qty: number;
  rate_bp: number;
  unit_c: number | null;
  total_c: number;
}
interface PurchaseRow extends LineRow {
  id: string;
  at: string;
}
interface SaleRow {
  id: string;
  ref: number;
  at: string;
  client_id: string | null;
  client_name: string;
  total_c: number;
  received_c: number;
  recharge_sale_lines: (LineRow & { cost_c: number })[];
}
interface ClientRow {
  id: string;
  name: string;
  phone: string;
  iam_bp: number;
  inwi_bp: number;
  orange_bp: number;
}
interface ExpenseRow {
  id: string;
  at: string;
  label: string;
  amount_c: number;
}

async function fetchAll<T>(
  page: (from: number, to: number) => PromiseLike<{ data: unknown; error: { message: string } | null }>
): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await page(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    const batch = (data ?? []) as T[];
    rows.push(...batch);
    if (batch.length < PAGE) return rows;
  }
}

const toLine = (r: LineRow): RechargeLine => ({
  operator: r.operator,
  denom: r.denom,
  qty: r.qty,
  rateBp: r.rate_bp,
  unitC: r.unit_c ?? undefined,
  totalC: Number(r.total_c),
});

const toLineRow = (l: RechargeLine) => ({
  operator: l.operator,
  denom: l.denom,
  qty: l.qty,
  rate_bp: l.rateBp,
  unit_c: l.unitC ?? null,
});

function check(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

export async function fetchRecharge() {
  const db = createClient();
  const [rates, clients, purchases, sales, expenses] = await Promise.all([
    db.from("recharge_rates").select("operator, buy_bp, sell_bp"),
    fetchAll<ClientRow>((a, b) =>
      db.from("recharge_clients").select("*").eq("active", true).order("name").order("id").range(a, b)
    ),
    fetchAll<PurchaseRow>((a, b) =>
      db.from("recharge_purchases").select("*").order("at").order("id").range(a, b)
    ),
    fetchAll<SaleRow>((a, b) =>
      db
        .from("recharge_sales")
        .select("*, recharge_sale_lines(*)")
        .eq("status", "paid")
        .order("at")
        .order("id")
        .range(a, b)
    ),
    fetchAll<ExpenseRow>((a, b) =>
      db.from("recharge_expenses").select("*").order("at").order("id").range(a, b)
    ),
  ]);
  check(rates.error);

  const settings: RechargeSettings = {
    buyRates: { ...DEFAULT_RECHARGE_SETTINGS.buyRates },
    sellRates: { ...DEFAULT_RECHARGE_SETTINGS.sellRates },
  };
  for (const r of rates.data ?? []) {
    settings.buyRates[r.operator as Operator] = r.buy_bp;
    settings.sellRates[r.operator as Operator] = r.sell_bp;
  }

  return {
    settings,
    clients: clients.map(
      (c): RechargeClient => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        rates: { iam: c.iam_bp, inwi: c.inwi_bp, orange: c.orange_bp },
      })
    ),
    purchases: purchases.map((p): RechargePurchase => ({ ...toLine(p), id: p.id, at: p.at })),
    sales: sales.map(
      (s): RechargeSale => ({
        id: s.id,
        ref: `R-${String(s.ref).padStart(5, "0")}`,
        at: s.at,
        clientId: s.client_id,
        clientName: s.client_name,
        totalC: Number(s.total_c),
        receivedC: Number(s.received_c),
        lines: s.recharge_sale_lines.map((l) => ({ ...toLine(l), costC: Number(l.cost_c) })),
      })
    ),
    expenses: expenses.map(
      (e): RechargeExpense => ({ id: e.id, at: e.at, label: e.label, amountC: Number(e.amount_c) })
    ),
  };
}

export async function updateRates(settings: RechargeSettings) {
  const db = createClient();
  for (const op of OPERATORS) {
    const { data, error } = await db
      .from("recharge_rates")
      .update({ buy_bp: settings.buyRates[op], sell_bp: settings.sellRates[op] })
      .eq("operator", op)
      .select("operator");
    check(error);
    // RLS كترفض بلا إيرور: ما كيتبدل حتى سطر
    if (!data?.length) throw new Error("غير المسؤول يقدر يبدل النسب");
  }
}

export async function upsertClient(c: Omit<RechargeClient, "id"> & { id?: string }) {
  const db = createClient();
  const row = {
    name: c.name,
    phone: c.phone,
    iam_bp: c.rates.iam,
    inwi_bp: c.rates.inwi,
    orange_bp: c.rates.orange,
  };
  const { error } = c.id
    ? await db.from("recharge_clients").update(row).eq("id", c.id)
    : await db.from("recharge_clients").insert(row);
  check(error);
}

/** ما كيتمسحش: البيعات ديالو كيبقاو مربوطين بيه */
export async function deactivateClient(id: string) {
  const { error } = await createClient().from("recharge_clients").update({ active: false }).eq("id", id);
  check(error);
}

export async function insertPurchases(lines: RechargeLine[]) {
  const { error } = await createClient()
    .from("recharge_purchases")
    .insert(lines.map((l) => ({ ...toLineRow(l), total_c: l.totalC })));
  check(error);
}

export async function deletePurchase(id: string) {
  const { error } = await createClient().rpc("recharge_delete_purchase", { p_id: id });
  check(error);
}

export async function recordSale(input: {
  clientId: string | null;
  clientName: string;
  lines: RechargeLine[];
  receivedC: number;
}): Promise<string> {
  const { data, error } = await createClient().rpc("recharge_record_sale", {
    p_client_id: input.clientId,
    p_client_name: input.clientName,
    p_lines: input.lines.map(toLineRow),
    p_received_c: input.receivedC,
  });
  check(error);
  return data as string;
}

export async function cancelSale(id: string) {
  const { error } = await createClient().rpc("recharge_cancel_sale", { p_sale_id: id });
  check(error);
}

export async function insertExpense(label: string, amountC: number) {
  const { error } = await createClient().from("recharge_expenses").insert({ label, amount_c: amountC });
  check(error);
}

export async function deleteExpense(id: string) {
  const { error } = await createClient().from("recharge_expenses").delete().eq("id", id);
  check(error);
}
