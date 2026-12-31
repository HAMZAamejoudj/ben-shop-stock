/**
 * الداشبورد محسوبة من المحل الحقيقي.
 *
 * قبل، كانت كتقرا من ملف ثابت: 12 540 DH ديال اليوم، 23 ريباراسيون
 * نشيطة، 14 سلعة ناقصة — أرقام مكتوبة بيد، ما كيتبدلو عمرهم. مول
 * المحل كيشوف داشبورد عامرة وهو ما باع والو.
 *
 * دابا كلشي كيتحسب من اللي كاين ف الستورات (اللي هوما بوحدهم من
 * الباز). إلا كان المحل خاوي، الداشبورد كتبان خاوية — وهادشي هو
 * الصحيح.
 */

import type {
  DashboardDataset,
  SalesDataPoint,
  CategoryDistribution,
  RecentSale,
  LowStockAlert,
  RecentRepair,
  KpiMetric,
  PaymentMethod,
  SaleStatus,
  StockStatus,
  RepairStatus,
} from "@/types/dashboard";
import type { Product } from "@/types/product";
import type { Sale } from "@/types/sales";
import type { RepairRecord } from "@/types/repairs";

const CHART_COLORS = [
  "#155DFC",
  "#00A6F4",
  "#00BBA7",
  "#F0B100",
  "#FF6900",
  "#F6339A",
  "#8E51FF",
  "#62748E",
];

function money(n: number): string {
  return `${new Intl.NumberFormat("fr-MA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n)} DH`;
}

/** نسبة التغيّر. من الصفر ما كاين حتى نسبة — ماشي 100%. */
function change(now: number, before: number): number | undefined {
  if (before === 0) return undefined;
  return ((now - before) / before) * 100;
}

const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

const PAYMENT_LABEL: Record<string, PaymentMethod> = {
  cash: "Espèces",
  card: "Carte Bancaire",
  transfer: "Virement",
  check: "Chèque",
};

const SALE_STATUS_LABEL: Record<string, SaleStatus> = {
  completed: "Complétée",
  pending: "En attente",
  refunded: "Remboursée",
  cancelled: "Annulée",
};

const REPAIR_STATUS_LABEL: Record<string, RepairStatus> = {
  received: "Reçu",
  diagnosing: "Diagnostic",
  pending_quote: "Diagnostic",
  waiting_parts: "En attente pièce",
  in_progress: "En cours",
  ready: "Prêt",
  delivered: "Livré",
};

/* ------------------------------ المنحنى ------------------------------ */

function trend(sales: Sale[], days: number): SalesDataPoint[] {
  const today = startOfDay(new Date());
  const buckets = new Map<string, { revenue: number; orders: number }>();

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    buckets.set(d.toISOString().slice(0, 10), { revenue: 0, orders: 0 });
  }

  for (const sale of sales) {
    const key = new Date(sale.createdAt).toISOString().slice(0, 10);
    const b = buckets.get(key);
    if (b) {
      b.revenue += sale.totalTTC;
      b.orders += 1;
    }
  }

  return [...buckets.entries()].map(([key, b]) => {
    const d = new Date(key);
    return {
      date: d.toLocaleDateString("fr-MA", { day: "2-digit", month: "short" }),
      fullDate: key,
      revenue: Math.round(b.revenue),
      orders: b.orders,
      formattedRevenue: money(b.revenue),
    };
  });
}

/* ---------------------------- الكاتيجوري ----------------------------- */

function categories(sales: Sale[]): CategoryDistribution[] {
  const byCategory = new Map<string, number>();

  for (const sale of sales) {
    for (const line of sale.items) {
      const key = line.category || "بلا عائلة";
      byCategory.set(key, (byCategory.get(key) ?? 0) + line.totalTTC);
    }
  }

  const total = [...byCategory.values()].reduce((a, b) => a + b, 0);
  if (total === 0) return [];

  return [...byCategory.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, revenue], i) => ({
      id: `cat-${i}`,
      name,
      revenue: Math.round(revenue),
      percentage: Math.round((revenue / total) * 1000) / 10,
      color: CHART_COLORS[i % CHART_COLORS.length],
    }));
}

/* ----------------------------- آخر البيعات ---------------------------- */

function recentSales(sales: Sale[]): RecentSale[] {
  return sales.slice(0, 8).map((sale) => {
    const first = sale.items[0];
    const extra = sale.items.length - 1;
    return {
      id: sale.id,
      orderNumber: sale.receiptNumber,
      timestamp: sale.createdAt,
      formattedDate: new Date(sale.createdAt).toLocaleString("fr-MA", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }),
      customerName: sale.customer?.name ?? "Client de passage",
      productName: first
        ? extra > 0
          ? `${first.name} +${extra}`
          : first.name
        : "—",
      category: first?.category ?? "—",
      amount: sale.totalTTC,
      formattedAmount: money(sale.totalTTC),
      paymentMethod: PAYMENT_LABEL[sale.payment.method] ?? "Espèces",
      status: SALE_STATUS_LABEL[sale.status] ?? "Complétée",
      itemsCount: sale.items.reduce((n, l) => n + l.quantity, 0),
    };
  });
}

/* --------------------------- السلعة الناقصة --------------------------- */

function stockStatus(qty: number, threshold: number): StockStatus {
  if (qty <= 0) return "Rupture";
  if (qty <= Math.ceil(threshold / 2)) return "Critique";
  if (qty <= threshold) return "Faible";
  return "Normal";
}

function lowStock(products: Product[]): LowStockAlert[] {
  return products
    .filter((p) => p.quantity <= p.alertThreshold)
    .sort((a, b) => a.quantity - b.quantity)
    .slice(0, 10)
    .map((p) => ({
      id: p.id,
      productName: p.name,
      sku: p.sku,
      category: p.category,
      currentStock: p.quantity,
      minThreshold: p.alertThreshold,
      status: stockStatus(p.quantity, p.alertThreshold),
      supplier: p.supplier || "—",
      unitPrice: p.salePrice,
    }));
}

/* --------------------------- آخر الريباراسيون -------------------------- */

function recentRepairs(repairs: RepairRecord[]): RecentRepair[] {
  const now = Date.now();

  return repairs
    .filter((r) => r.status !== "delivered" && r.status !== "cancelled")
    .slice(0, 8)
    .map((r) => {
      const late =
        r.estimatedDeliveryDate !== undefined &&
        new Date(r.estimatedDeliveryDate).getTime() < now &&
        r.status !== "ready";
      return {
        id: r.id,
        repairNumber: r.repairNumber,
        customerName: r.customer.name,
        phone: r.customer.phone,
        device: `${r.device.brand} ${r.device.model}`.trim(),
        issue: r.issue.reportedIssue,
        receivedDate: r.receptionDate,
        status: late
          ? "En retard"
          : REPAIR_STATUS_LABEL[r.status] ?? "Reçu",
        estimatedCost: r.currentQuote.totalTTC,
        technician: r.technician || "—",
        isUrgent: r.priority === "urgent",
      };
    });
}

/* ------------------------------- الجملة ------------------------------- */

export function buildDashboard(
  products: Product[],
  sales: Sale[],
  repairs: RepairRecord[]
): DashboardDataset {
  const sorted = [...sales].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const now = new Date();
  const today = startOfDay(now);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const within = (s: Sale, from: Date, to?: Date) => {
    const t = new Date(s.createdAt).getTime();
    return t >= from.getTime() && (to === undefined || t < to.getTime());
  };
  const sum = (list: Sale[]) => list.reduce((n, s) => n + s.totalTTC, 0);

  const todaySales = sorted.filter((s) => within(s, today));
  const yesterdaySales = sorted.filter((s) => within(s, yesterday, today));
  const monthSales = sorted.filter((s) => within(s, monthStart));
  const lastMonthSales = sorted.filter((s) =>
    within(s, lastMonthStart, monthStart)
  );

  const todayRevenue = sum(todaySales);
  const monthRevenue = sum(monthSales);

  const low = lowStock(products);
  const openRepairs = repairs.filter(
    (r) => r.status !== "delivered" && r.status !== "cancelled"
  );
  const lateRepairs = openRepairs.filter(
    (r) =>
      r.estimatedDeliveryDate !== undefined &&
      new Date(r.estimatedDeliveryDate).getTime() < now.getTime() &&
      r.status !== "ready"
  );

  const kpi = (
    id: string,
    title: string,
    value: number,
    formatted: string,
    description: string,
    pct?: number,
    changeLabel?: string
  ): KpiMetric => ({
    id,
    title,
    value,
    formattedValue: formatted,
    changePercent: pct === undefined ? undefined : Math.round(pct * 10) / 10,
    changeLabel,
    isPositive: pct === undefined ? undefined : pct >= 0,
    description,
  });

  return {
    summary: {
      todayRevenue,
      todayOrders: todaySales.length,
      monthRevenue,
      monthOrders: monthSales.length,
      lowStockCount: low.length,
      activeRepairsCount: openRepairs.length,
      delayedRepairsCount: lateRepairs.length,
    },
    kpis: {
      today: [
        kpi(
          "today-sales",
          "Ventes du jour",
          todayRevenue,
          money(todayRevenue),
          `${todaySales.length} بيعة اليوم`,
          change(todayRevenue, sum(yesterdaySales)),
          "مقارنة مع البارح"
        ),
        kpi(
          "today-orders",
          "Tickets du jour",
          todaySales.length,
          String(todaySales.length),
          "عدد التيكيات اليوم",
          change(todaySales.length, yesterdaySales.length),
          "مقارنة مع البارح"
        ),
        kpi(
          "today-repairs",
          "Réparations actives",
          openRepairs.length,
          String(openRepairs.length),
          lateRepairs.length > 0
            ? `${lateRepairs.length} فايت الوقت ديالها`
            : "كلشي ف الوقت"
        ),
        kpi(
          "today-low-stock",
          "Stock bas",
          low.length,
          String(low.length),
          low.length > 0 ? "سلعة وصلات للحد الأدنى" : "ما كاين حتى نقصان"
        ),
      ],
      month: [
        kpi(
          "month-sales",
          "Ventes du mois",
          monthRevenue,
          money(monthRevenue),
          `${monthSales.length} بيعة هاد الشهر`,
          change(monthRevenue, sum(lastMonthSales)),
          "مقارنة مع الشهر اللي فات"
        ),
        kpi(
          "month-orders",
          "Tickets du mois",
          monthSales.length,
          String(monthSales.length),
          "عدد التيكيات هاد الشهر",
          change(monthSales.length, lastMonthSales.length),
          "مقارنة مع الشهر اللي فات"
        ),
        kpi(
          "month-basket",
          "Panier moyen",
          monthSales.length === 0 ? 0 : monthRevenue / monthSales.length,
          money(monthSales.length === 0 ? 0 : monthRevenue / monthSales.length),
          "معدل التيكي هاد الشهر"
        ),
        kpi(
          "month-products",
          "Articles au catalogue",
          products.length,
          String(products.length),
          `${products.reduce((n, p) => n + p.quantity, 0)} وحدة ف الستوك`
        ),
      ],
    },
    salesTrend: {
      "7days": trend(sorted, 7),
      "30days": trend(sorted, 30),
      "90days": trend(sorted, 90),
    },
    categories: categories(sorted),
    recentSales: recentSales(sorted),
    lowStockAlerts: low,
    recentRepairs: recentRepairs(repairs),
  };
}
