import type { Product, ProductCategory, ProductBrand, InventoryMovement } from "@/types/product";
import categoriesData from "./json/categories.json";
import brandsData from "./json/brands.json";
import productsData from "./json/products.json";

export const PRODUCT_CATEGORIES: ProductCategory[] = categoriesData as ProductCategory[];

export const PRODUCT_BRANDS: ProductBrand[] = brandsData as ProductBrand[];

export const INITIAL_PRODUCTS: Product[] = productsData as Product[];

export const MOCK_MOVEMENTS: Record<string, InventoryMovement[]> = {
  "prod-002": [
    {
      id: "mov-01",
      productId: "prod-002",
      date: "28 janv. 2025 à 10:24",
      type: "reception",
      typeLabel: "Réception (achat)",
      quantity: 10,
      stockAfter: 12,
      reference: "ACH-0258",
      user: "Yassine B.",
    },
    {
      id: "mov-02",
      productId: "prod-002",
      date: "25 janv. 2025 à 17:09",
      type: "sale",
      typeLabel: "Vente en magasin",
      quantity: -1,
      stockAfter: 2,
      reference: "VTE-1984",
      user: "Samia K.",
    },
  ],
  "prod-001": [
    {
      id: "mov-11",
      productId: "prod-001",
      date: "27 janv. 2025 à 14:30",
      type: "reception",
      typeLabel: "Réception (achat)",
      quantity: 5,
      stockAfter: 10,
      reference: "ACH-0256",
      user: "Yassine B.",
    },
    {
      id: "mov-12",
      productId: "prod-001",
      date: "23 janv. 2025 à 16:15",
      type: "sale",
      typeLabel: "Vente en magasin",
      quantity: -1,
      stockAfter: 5,
      reference: "VTE-1980",
      user: "Samia K.",
    },
  ],
};
