export type PeriodRange = "7days" | "30days" | "90days";
export type MetricType = "revenue" | "orders";

export interface KpiMetric {
  id: string;
  title: string;
  value: number;
  formattedValue: string;
  changePercent?: number;
  changeLabel?: string;
  isPositive?: boolean;
  alertText?: string;
  alertVariant?: "default" | "success" | "warning" | "destructive" | "info";
  description: string;
}

export interface SalesDataPoint {
  date: string;
  fullDate: string;
  revenue: number;
  orders: number;
  formattedRevenue: string;
}

export interface CategoryDistribution {
  id: string;
  name: string;
  revenue: number;
  percentage: number;
  color: string;
}

export type PaymentMethod = "Espèces" | "Carte Bancaire" | "Virement" | "Chèque";

export type SaleStatus = "Complétée" | "En attente" | "Remboursée" | "Annulée";

export interface RecentSale {
  id: string;
  orderNumber: string;
  timestamp: string;
  formattedDate: string;
  customerName: string;
  productName: string;
  category: string;
  amount: number;
  formattedAmount: string;
  paymentMethod: PaymentMethod;
  status: SaleStatus;
  itemsCount: number;
}

export type StockStatus = "Critique" | "Faible" | "Normal" | "Rupture";

export interface LowStockAlert {
  id: string;
  productName: string;
  sku: string;
  category: string;
  currentStock: number;
  minThreshold: number;
  status: StockStatus;
  supplier: string;
  unitPrice: number;
}

export type RepairStatus =
  | "Reçu"
  | "Diagnostic"
  | "En attente pièce"
  | "En cours"
  | "Prêt"
  | "Livré"
  | "En retard";

export interface RecentRepair {
  id: string;
  repairNumber: string;
  customerName: string;
  phone: string;
  device: string;
  issue: string;
  receivedDate: string;
  status: RepairStatus;
  estimatedCost: number;
  technician: string;
  isUrgent?: boolean;
}

export interface DashboardDataset {
  summary: {
    todayRevenue: number;
    todayOrders: number;
    monthRevenue: number;
    monthOrders: number;
    lowStockCount: number;
    activeRepairsCount: number;
    delayedRepairsCount: number;
  };
  kpis: {
    today: KpiMetric[];
    month: KpiMetric[];
  };
  salesTrend: {
    "7days": SalesDataPoint[];
    "30days": SalesDataPoint[];
    "90days": SalesDataPoint[];
  };
  categories: CategoryDistribution[];
  recentSales: RecentSale[];
  lowStockAlerts: LowStockAlert[];
  recentRepairs: RecentRepair[];
}
