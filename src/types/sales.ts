export type PaymentMethod = "cash" | "card" | "transfer";

/** Walk-in or account customer. Only name and phone are ever required. */
export type CustomerKind = "particulier" | "entreprise";

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
  createdAt: string;
  kind?: CustomerKind;
  city?: string;
  address?: string;
  /** Company tax id — needed on an invoice to a business. */
  ice?: string;
}

export interface CartItemDiscount {
  type: "percentage" | "fixed";
  value: number; // e.g. 10 for 10% or 50 for 50 DH
  amount: number; // calculated discount in DH
}

export interface CartItem {
  id: string; // line unique key
  productId: string;
  name: string;
  sku: string;
  barcode: string;
  image: string;
  category: string;
  unitPrice: number; // TTC in DH
  purchasePrice: number; // HT in DH
  vatRate: number; // e.g. 20
  quantity: number;
  availableStock: number;
  trackingMode: "quantity" | "serial";
  selectedSerial?: string; // Serial / IMEI for serialized items
  warranty?: string;
  discount?: CartItemDiscount;
  totalHT: number;
  totalVAT: number;
  totalTTC: number;
}

export interface CartDiscount {
  code?: string;
  type: "percentage" | "fixed";
  value: number;
  amount: number;
}

export interface PaymentDetails {
  method: PaymentMethod;
  methodLabel: string;
  amountTTC: number;
  cashReceived?: number; // for cash payment
  changeGiven?: number; // for cash payment
  reference?: string; // for card authorization or bank transfer reference
}

export interface SaleItemSnapshot {
  productId: string;
  name: string;
  sku: string;
  barcode: string;
  category: string;
  quantity: number;
  unitPriceTTC: number;
  unitPriceHT: number;
  /**
   * ثمن الشرا ديال الوحدة ف اللحظة ديال البيع.
   * بلا هادا، الهامش كيتحسب بثمن الشرا ديال دابا — وإلا تبدّل
   * الكاطالوݣ من بعد، التقارير القديمة كيكذبو.
   */
  unitCostHT?: number;
  vatRate: number;
  discountAmount: number;
  totalHT: number;
  totalVAT: number;
  totalTTC: number;
  serialNumber?: string;
  warranty: string;
}

export interface Sale {
  id: string; // e.g. "VTE-2025-0142"
  receiptNumber: string; // e.g. "TCK-2025-0142"
  createdAt: string; // ISO date string
  cashier: string; // "Yassine B."
  store: string; // "المحل الكبير — وسط المدينة"
  customer: {
    id?: string;
    name: string;
    phone?: string;
    email?: string;
  };
  items: SaleItemSnapshot[];
  totalQuantity: number;
  subtotalHT: number;
  totalVAT: number;
  discountAmount: number;
  totalTTC: number;
  payment: PaymentDetails;
  inventoryMovementId?: string;
  status: "completed" | "refunded" | "cancelled";
  notes?: string;
}

export interface SalesKPIs {
  todaySalesCount: number;
  todayRevenueTTC: number;
  totalTicketsCount: number;
  averageTicketValue: number;
}
