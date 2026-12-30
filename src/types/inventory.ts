export type StockMovementType =
  | "INITIAL_STOCK"
  | "PURCHASE_RECEIPT"
  | "MANUAL_IN"
  | "MANUAL_OUT"
  | "ADJUSTMENT"
  | "RETURN_IN"
  | "DAMAGE_OUT"
  | "SALE_POS" // Phase 4 POS sale
  | "REPAIR_PART" // Phase 5 Repair spare part
  | "REPAIR_PART_OUT"; // Phase 5 Repair spare part consumption

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  barcode: string;
  type: StockMovementType;
  typeLabel: string;
  quantityDelta: number; // positive for entries, negative for exits
  previousQuantity: number;
  newQuantity: number;
  unitCost: number; // purchase price HT at time of movement
  totalCostDelta: number; // quantityDelta * unitCost
  reason: string;
  reference: string;
  createdAt: string; // ISO string
  user: string;
  location: string;
  notes?: string;
  serials?: string[];
}

export interface SerialUnit {
  id: string;
  productId: string;
  serialNumber: string; // IMEI or S/N
  status: "in_stock" | "sold" | "defective" | "in_repair";
  location: string;
  receiptReference: string;
  createdAt: string;
  notes?: string;
}

export type ExitReason =
  | "Produit endommagé"
  | "Usage interne magasin"
  | "Transfert / retrait manuel"
  | "Perte / vol"
  | "Retour fournisseur"
  | "Autre";

/** What the counter reads for each exit reason. */
export const EXIT_REASON_LABEL: Record<ExitReason, string> = {
  "Produit endommagé": "سلعة تهرسات",
  "Usage interne magasin": "استعملناها ف المحل",
  "Transfert / retrait manuel": "حيدتها بيدي",
  "Perte / vol": "ضاعت ولا تسرقات",
  "Retour fournisseur": "رجعناها للفورنيسور",
  Autre: "سبب آخر",
};

export interface StockReceptionLine {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  barcode: string;
  quantity: number;
  unitCost: number; // HT in DH
  totalCost: number; // quantity * unitCost
  trackingMode: "quantity" | "serial";
  serials: string[];
}

export interface StockReception {
  id: string;
  reference: string;
  orderReference?: string;
  supplier: string;
  date: string;
  location: string;
  notes?: string;
  status: "draft" | "completed";
  lines: StockReceptionLine[];
  totalQuantity: number;
  totalValueHT: number;
  createdAt: string;
  user: string;
}

export interface InventoryCountItem {
  productId: string;
  productName: string;
  sku: string;
  barcode: string;
  category: string;
  location: string;
  expectedQuantity: number;
  countedQuantity: number;
  difference: number;
  unitCost: number;
  financialDifference: number; // difference * unitCost
  notes?: string;
}

export type CountSessionStatus = "draft" | "in_progress" | "pending_approval" | "completed";

export interface InventoryCountSession {
  id: string;
  reference: string;
  title: string;
  status: CountSessionStatus;
  category: string; // "all" or specific category
  location: string;
  createdAt: string;
  completedAt?: string;
  user: string;
  items: InventoryCountItem[];
  totalExpected: number;
  totalCounted: number;
  totalDiscrepancyQuantity: number;
  totalDiscrepancyValueHT: number;
  notes?: string;
}
