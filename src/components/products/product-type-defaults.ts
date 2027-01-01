import type { ProductType } from "@/types/product";
import { SHOP } from "@/lib/shop";

export const PRODUCT_TYPE_DEFAULTS: Record<
  ProductType,
  {
    category: string;
    subCategory: string;
    brand: string;
    trackingMode: "serial" | "quantity";
  }
> = {
  laptop: {
    category: "PC Portables",
    subCategory: "Ordinateur portable professionnel",
    brand: "HP",
    trackingMode: "serial",
  },
  desktop: {
    category: "PC Bureau & Gamer",
    subCategory: "PC de bureau",
    brand: "HP",
    trackingMode: "serial",
  },
  smartphone: {
    category: "Smartphones & Tablettes",
    subCategory: "Téléphones portables",
    brand: "Apple",
    trackingMode: "serial",
  },
  tablet: {
    category: "Smartphones & Tablettes",
    subCategory: "Tablettes",
    brand: "Apple",
    trackingMode: "serial",
  },
  console: {
    category: "Consoles & Jeux",
    subCategory: "PlayStation",
    brand: "Sony",
    trackingMode: "serial",
  },
  accessory: {
    category: "Périphériques",
    subCategory: "Casques audio",
    brand: "Logitech",
    trackingMode: "quantity",
  },
  component: {
    category: "Composants PC",
    subCategory: "Cartes graphiques",
    brand: "Asus",
    trackingMode: "quantity",
  },
  scooter: {
    category: "Trottinettes électriques",
    subCategory: "Trottinettes",
    brand: "EVO",
    trackingMode: "serial",
  },
  other: {
    category: "Accessoires",
    subCategory: "Sacs & Housses",
    brand: SHOP.name,
    trackingMode: "quantity",
  },
};
