/**
 * الحساب ديال صفحة التقارير.
 *
 * محطوط ف ملف بوحدو وبلا React: الأرقام ديال المحل خاصهم يكونو صحاح،
 * ومخلّطين مع الـ JSX كيصعب تتأكد منهم.
 *
 * الهامش: كل سطر ديال بيعة كيحتافظ بثمن الشرا ديالو (unitCostHT) ف
 * اللحظة ديال البيع. البيعات القدام اللي ما فيهومش هاد الحقل كنرجعو
 * فيهم لثمن الشرا ديال الكاطالوݣ — وهادا كيكون غالط إلا تبدّلات
 * السلعة اللي وراء ديك الـ id. حيت هاكا كنحسبو الهامش غير على
 * الأسطر اللي عارفين الثمن ديالهم، وكنقولو شحال منهم.
 */

import type { Sale } from "@/types/sales";
import type { Product } from "@/types/product";
import type { RepairRecord } from "@/types/repairs";
import type { PurchaseOrder } from "@/types/purchases";

export type PeriodId = "today" | "7days" | "30days" | "90days" | "year" | "all";

export interface Period {
  id: PeriodId;
  from: Date;
  to: Date;
}

/** بداية النهار بالتوقيت ديال الجهاز — ماشي UTC، باش "اليوم" يكون اليوم. */
function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function resolvePeriod(id: PeriodId, now = new Date()): Period {
  const to = new Date(now);
  const from = startOfDay(now);

  switch (id) {
    case "today":
      break;
    case "7days":
      from.setDate(from.getDate() - 6);
      break;
    case "30days":
      from.setDate(from.getDate() - 29);
      break;
    case "90days":
      from.setDate(from.getDate() - 89);
      break;
    case "year":
      from.setMonth(0, 1);
      break;
    case "all":
      from.setFullYear(1970, 0, 1);
      break;
  }

  return { id, from, to };
}

/** نفس الطول ديال المدة، ولكن قبلها — باش نقارنو. */
export function previousPeriod(p: Period): Period {
  const span = p.to.getTime() - p.from.getTime();
  return {
    id: p.id,
    from: new Date(p.from.getTime() - span),
    to: new Date(p.from.getTime()),
  };
}

const inPeriod = (iso: string, p: Period) => {
  const t = new Date(iso).getTime();
  return t >= p.from.getTime() && t <= p.to.getTime();
};

/**
 * ثمن الشرا ديال سطر بيعة. كنفضّلو اللي متقيّد مع السطر؛ وإلا كنقلبو
 * ف الكاطالوݣ. كيرجّع null ملي ما كايناش حتى واحدة — ساعتها ما
 * كنحسبوش داك السطر ف الهامش بدل ما نحطو 0 ونكذبو.
 */
function lineCost(
  item: { productId: string; quantity: number; unitCostHT?: number },
  costOf: Map<string, number>
): number | null {
  if (typeof item.unitCostHT === "number") return item.unitCostHT * item.quantity;
  const fromCatalog = costOf.get(item.productId);
  return fromCatalog === undefined ? null : fromCatalog * item.quantity;
}

export const salesIn = (sales: Sale[], p: Period) =>
  sales.filter((s) => s.status === "completed" && inPeriod(s.createdAt, p));

// ============================ الأرقام الكبار ============================

export interface Totals {
  /** شحال دخل ف الكيس، بالضريبة */
  revenueTTC: number;
  /** بلا ضريبة — هادا اللي كتبنى عليه الضريبة */
  revenueHT: number;
  /** شنو خسّرات عليك السلعة اللي تباعت */
  costHT: number;
  /** الربح الخام = البيع بلا ضريبة − ثمن الشرا */
  grossMargin: number;
  /** الربح بالمية من البيع */
  marginRate: number;
  ticketCount: number;
  averageTicket: number;
  unitsSold: number;
  discounts: number;
  vatCollected: number;
  /** شحال من سطر عرفنا ثمن الشرا ديالو */
  costedLines: number;
  /** شحال من سطر كامل */
  totalLines: number;
  /** جزء من البيع (بلا ضريبة) اللي عارفين ثمن الشرا ديالو */
  costedRevenueHT: number;
}

export function computeTotals(sales: Sale[], products: Product[]): Totals {
  const costOf = new Map(products.map((p) => [p.id, p.purchasePrice ?? 0]));

  let revenueTTC = 0;
  let revenueHT = 0;
  let costHT = 0;
  let unitsSold = 0;
  let discounts = 0;
  let vatCollected = 0;
  let costedLines = 0;
  let totalLines = 0;
  let costedRevenueHT = 0;

  for (const sale of sales) {
    revenueTTC += sale.totalTTC;
    revenueHT += sale.subtotalHT;
    vatCollected += sale.totalVAT;
    discounts += sale.discountAmount;
    for (const item of sale.items) {
      unitsSold += item.quantity;
      totalLines += 1;
      const cost = lineCost(item, costOf);
      if (cost !== null) {
        costHT += cost;
        costedLines += 1;
        costedRevenueHT += item.totalHT;
      }
    }
  }

  // الهامش على الأسطر اللي عارفين ثمنها بوحدها — خلط سطر عارفينو
  // مع سطر ما عارفينوش كيعطي رقم ما كيعني والو.
  const grossMargin = costedRevenueHT - costHT;

  return {
    revenueTTC,
    revenueHT,
    costHT,
    grossMargin,
    marginRate: costedRevenueHT > 0 ? (grossMargin / costedRevenueHT) * 100 : 0,
    ticketCount: sales.length,
    averageTicket: sales.length ? revenueTTC / sales.length : 0,
    unitsSold,
    discounts,
    vatCollected,
    costedLines,
    totalLines,
    costedRevenueHT,
  };
}

/** بشحال تبدّل رقم على اللي قبلو. null = ما كان والو قبل، فما كاين ما نقارنو. */
export function change(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
}

// ============================ البيع يوم بيوم ============================

export interface DayPoint {
  key: string;
  label: string;
  revenue: number;
  tickets: number;
}

export function salesByDay(sales: Sale[], p: Period, locale: string): DayPoint[] {
  const fmt = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
  const buckets = new Map<string, DayPoint>();

  // كنعمرو كل الأيام، حتى اللي ما تباع فيهم والو — باش الرسم ما يكذبش
  const cursor = startOfDay(p.from);
  const last = startOfDay(p.to);
  while (cursor <= last) {
    const key = cursor.toISOString().slice(0, 10);
    buckets.set(key, { key, label: fmt.format(cursor), revenue: 0, tickets: 0 });
    cursor.setDate(cursor.getDate() + 1);
    if (buckets.size > 400) break; // "كلشي" ممكن يكون طويل بزاف
  }

  for (const sale of sales) {
    const key = new Date(sale.createdAt).toISOString().slice(0, 10);
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.revenue += sale.totalTTC;
      bucket.tickets += 1;
    }
  }

  return [...buckets.values()];
}

// ============================ أحسن السلع ============================

export interface ProductLine {
  productId: string;
  name: string;
  category: string;
  units: number;
  revenueHT: number;
  costHT: number;
  margin: number;
  marginRate: number;
  /** false = ما عرفناش ثمن الشرا، فالهامش ما كيتحسبش */
  costKnown: boolean;
}

export function topProducts(
  sales: Sale[],
  products: Product[],
  limit = 10
): ProductLine[] {
  const costOf = new Map(products.map((p) => [p.id, p.purchasePrice ?? 0]));
  const rows = new Map<string, ProductLine>();

  for (const sale of sales) {
    for (const item of sale.items) {
      const row = rows.get(item.productId) ?? {
        productId: item.productId,
        name: item.name,
        category: item.category ?? "",
        units: 0,
        revenueHT: 0,
        costHT: 0,
        margin: 0,
        marginRate: 0,
        costKnown: true,
      };
      row.units += item.quantity;
      row.revenueHT += item.totalHT;
      const cost = lineCost(item, costOf);
      if (cost === null) row.costKnown = false;
      else row.costHT += cost;
      rows.set(item.productId, row);
    }
  }

  for (const row of rows.values()) {
    if (!row.costKnown) continue;
    row.margin = row.revenueHT - row.costHT;
    row.marginRate = row.revenueHT > 0 ? (row.margin / row.revenueHT) * 100 : 0;
  }

  return [...rows.values()]
    .sort((a, b) => b.revenueHT - a.revenueHT)
    .slice(0, limit);
}

export interface CategoryLine {
  name: string;
  revenueHT: number;
  units: number;
  share: number;
}

export function salesByCategory(sales: Sale[]): CategoryLine[] {
  const rows = new Map<string, CategoryLine>();
  let total = 0;

  for (const sale of sales) {
    for (const item of sale.items) {
      const name = item.category || "—";
      const row = rows.get(name) ?? { name, revenueHT: 0, units: 0, share: 0 };
      row.revenueHT += item.totalHT;
      row.units += item.quantity;
      total += item.totalHT;
      rows.set(name, row);
    }
  }

  for (const row of rows.values()) {
    row.share = total > 0 ? (row.revenueHT / total) * 100 : 0;
  }

  return [...rows.values()].sort((a, b) => b.revenueHT - a.revenueHT);
}

// ======================= السلعة اللي راقدة =======================

export interface DeadStockLine {
  product: Product;
  tiedUpHT: number;
  lastSoldAt: string | null;
  daysSince: number | null;
}

/**
 * السلعة اللي كاينة ف الرايون وما تباعت حتى وحدة منها ف المدة.
 * هادي هي اللي كتاكل ليك الفلوس بلا ما تحس.
 */
export function deadStock(
  sales: Sale[],
  products: Product[],
  allSales: Sale[],
  now = new Date()
): DeadStockLine[] {
  const soldInPeriod = new Set<string>();
  for (const sale of sales) {
    for (const item of sale.items) soldInPeriod.add(item.productId);
  }

  // آخر مرة تباعت، من كل التاريخ ماشي غير من المدة
  const lastSold = new Map<string, string>();
  for (const sale of allSales) {
    for (const item of sale.items) {
      const seen = lastSold.get(item.productId);
      if (!seen || sale.createdAt > seen) lastSold.set(item.productId, sale.createdAt);
    }
  }

  return products
    .filter(
      (p) =>
        p.status === "active" &&
        (p.quantity ?? 0) > 0 &&
        !soldInPeriod.has(p.id)
    )
    .map((product) => {
      const last = lastSold.get(product.id) ?? null;
      return {
        product,
        tiedUpHT: (product.quantity ?? 0) * (product.purchasePrice ?? 0),
        lastSoldAt: last,
        daysSince: last
          ? Math.floor((now.getTime() - new Date(last).getTime()) / 86_400_000)
          : null,
      };
    })
    .sort((a, b) => b.tiedUpHT - a.tiedUpHT);
}

// ======================= الريباراسيون =======================

export interface RepairTotals {
  opened: number;
  delivered: number;
  collected: number;
  outstanding: number;
  partsCost: number;
}

export function repairTotals(repairs: RepairRecord[], p: Period): RepairTotals {
  let opened = 0;
  let delivered = 0;
  let collected = 0;
  let outstanding = 0;
  let partsCost = 0;

  for (const repair of repairs) {
    if (inPeriod(repair.receptionDate, p)) opened += 1;
    if (repair.delivery && inPeriod(repair.delivery.deliveredAt, p)) delivered += 1;

    for (const payment of repair.payments ?? []) {
      if (inPeriod(payment.date, p)) collected += payment.amount;
    }
    if (repair.status !== "cancelled" && repair.status !== "delivered") {
      outstanding += repair.remainingBalance ?? 0;
    }
    for (const part of repair.parts ?? []) {
      if (part.isConsumed) partsCost += part.unitCost * part.quantity;
    }
  }

  return { opened, delivered, collected, outstanding, partsCost };
}

// ======================= الضريبة TVA =======================

export interface VatSummary {
  /** الضريبة اللي خديتي من الكليان */
  collected: number;
  /** الضريبة اللي خلّصتي للفورنيسور */
  deductible: number;
  /** الفرق — هادا اللي كتخلّص للدولة. إلا كان بالناقص، كيبقى ليك. */
  due: number;
}

export function vatSummary(
  sales: Sale[],
  orders: PurchaseOrder[],
  p: Period
): VatSummary {
  const collected = sales.reduce((sum, s) => sum + s.totalVAT, 0);

  let deductible = 0;
  for (const order of orders) {
    if (order.status === "cancelled" || order.status === "draft") continue;
    if (!inPeriod(order.orderDate, p)) continue;
    const linesHT = order.lines.reduce(
      (sum, l) => sum + l.quantityReceived * l.unitCost,
      0
    );
    deductible += ((linesHT + order.shippingCost) * order.vatRate) / 100;
  }

  return { collected, deductible, due: collected - deductible };
}

// ======================= شكون باع شحال =======================

export interface CashierLine {
  name: string;
  tickets: number;
  revenueTTC: number;
  averageTicket: number;
}

export function byCashier(sales: Sale[]): CashierLine[] {
  const rows = new Map<string, CashierLine>();
  for (const sale of sales) {
    const name = sale.cashier || "—";
    const row = rows.get(name) ?? {
      name,
      tickets: 0,
      revenueTTC: 0,
      averageTicket: 0,
    };
    row.tickets += 1;
    row.revenueTTC += sale.totalTTC;
    rows.set(name, row);
  }
  for (const row of rows.values()) {
    row.averageTicket = row.tickets ? row.revenueTTC / row.tickets : 0;
  }
  return [...rows.values()].sort((a, b) => b.revenueTTC - a.revenueTTC);
}
