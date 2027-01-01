/**
 * حسابات التعبئة بالجملة.
 *
 * الفلوس كلها بالسنتيم (أعداد صحيحة) والنسب بـ "نقطة أساس" (8.5% = 850)،
 * باش الجمع ما يخرجش فيه 0.30000000000000004.
 */
export const OPERATORS = ["iam", "inwi", "orange"] as const;
export type Operator = (typeof OPERATORS)[number];

export const OPERATOR_META: Record<Operator, { name: string; color: string; soft: string }> = {
  iam: { name: "Maroc Telecom", color: "#155DFC", soft: "#EEF4FF" },
  inwi: { name: "Inwi", color: "#A21CAF", soft: "#FBEFFD" },
  orange: { name: "Orange", color: "#EA580C", soft: "#FFF3EA" },
};

/** 0 = لابيس (SIM). باقي الأرقام هي قيمة الكارطة بالدرهم. */
export const PUCE = 0;
export const DENOMINATIONS: Record<Operator, number[]> = {
  iam: [5, 10, 20, 50, 100, 500, 1000, 5000],
  inwi: [5, 10, 20, 50, 100, 500, 1000, 5000],
  orange: [5, 10, 20, 30, 50, 100, 500, 5000],
};

export type Rates = Record<Operator, number>;

export interface RechargeSettings {
  buyRates: Rates;
  sellRates: Rates;
}

export const DEFAULT_RECHARGE_SETTINGS: RechargeSettings = {
  buyRates: { iam: 850, inwi: 700, orange: 700 },
  sellRates: { iam: 700, inwi: 600, orange: 600 },
};

export interface RechargeClient {
  id: string;
  name: string;
  phone: string;
  rates: Rates;
}

export interface RechargeLine {
  operator: Operator;
  denom: number;
  qty: number;
  /** للكارطات: التخفيض. للبيس: 0 */
  rateBp: number;
  /** للبيس غير: ثمن الوحدة بالسنتيم */
  unitC?: number;
  totalC: number;
}

export interface RechargePurchase extends RechargeLine {
  id: string;
  at: string;
}

export interface RechargeSaleLine extends RechargeLine {
  /** بشحال شريناها، محسوبة وقت البيع باش الربح ما يتبدلش من بعد */
  costC: number;
}

export interface RechargeSale {
  id: string;
  ref: string;
  at: string;
  clientId: string | null;
  clientName: string;
  lines: RechargeSaleLine[];
  totalC: number;
  receivedC: number;
}

export interface RechargeExpense {
  id: string;
  at: string;
  label: string;
  amountC: number;
}

export const lineKey = (operator: Operator, denom: number) => `${operator}:${denom}`;

export function lineTotalC(denom: number, qty: number, rateBp: number, unitC = 0): number {
  if (denom === PUCE) return unitC * qty;
  return Math.round((denom * 100 * qty * (10000 - rateBp)) / 10000);
}

export const saleGainC = (sale: RechargeSale) =>
  sale.lines.reduce((sum, l) => sum + l.totalC - l.costC, 0);

export interface StockEntry {
  qty: number;
  /** القيمة ديال الستوك بثمن الشرا */
  costC: number;
}

/**
 * الستوك ما كيتخزنش: كيتحسب من الشرا والبيع بالترتيب. الثمن ديال
 * الشرا كيتبدل مرة مرة، فكناخدو المتوسط ديال اللي باقي ف الستوك.
 */
export function computeStock(
  purchases: RechargePurchase[],
  sales: RechargeSale[],
  before?: string
): Map<string, StockEntry> {
  const moves = [
    ...purchases.map((p) => ({ at: p.at, line: p, sign: 1, costC: p.totalC })),
    ...sales.flatMap((s) => s.lines.map((l) => ({ at: s.at, line: l, sign: -1, costC: l.costC }))),
  ]
    .filter((m) => !before || dayKey(m.at) < before)
    .sort((a, b) => a.at.localeCompare(b.at));

  const stock = new Map<string, StockEntry>();
  for (const m of moves) {
    const key = lineKey(m.line.operator, m.line.denom);
    const entry = stock.get(key) ?? { qty: 0, costC: 0 };
    const qty = entry.qty + m.sign * m.line.qty;
    stock.set(key, { qty, costC: qty === 0 ? 0 : entry.costC + m.sign * m.costC });
  }
  return stock;
}

export function costOfC(entry: StockEntry | undefined, qty: number): number {
  if (!entry || entry.qty <= 0) return 0;
  return Math.round((entry.costC / entry.qty) * qty);
}

/** النهار بالتوقيت المحلي: "2027-01-01" */
export function dayKey(iso: string | Date): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** "8,5" → 850 ؛ أي حاجة ما مفهوماش → null */
export function parseRate(text: string): number | null {
  const n = Number(text.replace(",", ".").trim());
  if (!text.trim() || !Number.isFinite(n) || n < 0 || n > 50) return null;
  return Math.round(n * 100);
}

export function parseMoneyC(text: string): number {
  const n = Number(text.replace(",", ".").replace(/\s/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : 0;
}
