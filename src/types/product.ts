export type ProductType =
  | "laptop"
  | "desktop"
  | "smartphone"
  | "tablet"
  | "console"
  | "component"
  | "accessory"
  | "scooter"
  | "other";

export type ProductStatus = "active" | "inactive" | "draft" | "archived";

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock" | "on_order";

export type ItemCondition = "Neuf" | "Occasion" | "Reconditionné";

export interface TechnicalSpecs {
  // Laptops / Desktops
  processor?: string;
  ram?: string;
  storage?: string;
  gpu?: string;
  screenSize?: string;
  resolution?: string;
  os?: string;
  condition?: ItemCondition;

  // Smartphones / Tablets
  model?: string;
  color?: string;
  batteryHealth?: number; // percentage (e.g. 98)

  // Accessories / General
  accessoryType?: string;
  compatibility?: string;
  connectivity?: string;

  // Components
  socket?: string;
  wattage?: string;
  formFactor?: string;
}

export interface Product {
  id: string;
  name: string;
  type: ProductType;
  internalReference: string;
  sku: string;
  barcode: string;
  brand: string;
  category: string;
  subCategory: string;
  shortDescription: string;
  description: string;
  status: ProductStatus;
  isFeatured: boolean;

  // Commercial / Pricing
  purchasePrice: number; // HT in DH
  salePrice: number; // TTC in DH
  promotionalPrice?: number; // TTC in DH
  vatRate: number; // usually 20% in Morocco
  availability: "in_stock" | "on_order";
  warranty: string;
  supplier: string;

  // Stock
  quantity: number;
  alertThreshold: number;
  location: string;
  serialNumber?: string; // or IMEI
  trackingMode: "quantity" | "serial";

  // Media
  images: string[];
  mainImageIndex: number;

  // Technical Specs
  specs: TechnicalSpecs;

  createdAt: string;
  updatedAt: string;
}

export interface InventoryMovement {
  id: string;
  productId: string;
  date: string;
  type: "reception" | "sale" | "adjustment" | "return";
  typeLabel: string;
  quantity: number;
  stockAfter: number;
  reference: string;
  user: string;
}

export interface ProductCategory {
  id: string;
  name: string;
  subCategories: string[];
}

export interface ProductBrand {
  id: string;
  name: string;
  category: string;
  logo?: string;
}
