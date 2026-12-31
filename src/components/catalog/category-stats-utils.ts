import {
  Boxes,
  Laptop,
  Smartphone,
  Cpu,
  Gamepad2,
  Headphones,
  Bike,
  Monitor,
  Printer,
  Camera,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { Product, ProductCategory } from "@/types/product";

export interface CategoryStats {
  articles: number;
  units: number;
  value: number;
  toReorder: number;
  sufficientCount: number;
  healthPct: number | null; // null when articles === 0
  bySub: Map<string, number>;
}

export type StockHealthTier = "excellent" | "good" | "medium" | "low" | "na";

export function getStockHealthTier(healthPct: number | null): StockHealthTier {
  if (healthPct === null) return "na";
  if (healthPct >= 80) return "excellent";
  if (healthPct >= 60) return "good";
  if (healthPct >= 40) return "medium";
  return "low";
}

export function computeCategoryStatsMap(
  categories: ProductCategory[],
  products: Product[]
): Map<string, CategoryStats> {
  const map = new Map<string, CategoryStats>();

  for (const category of categories) {
    map.set(category.name, {
      articles: 0,
      units: 0,
      value: 0,
      toReorder: 0,
      sufficientCount: 0,
      healthPct: null,
      bySub: new Map(),
    });
  }

  for (const product of products) {
    const entry = map.get(product.category);
    if (!entry) continue;
    entry.articles += 1;
    entry.units += product.quantity;
    entry.value += product.quantity * product.purchasePrice;
    if (product.quantity <= product.alertThreshold) {
      entry.toReorder += 1;
    } else {
      entry.sufficientCount += 1;
    }
    entry.bySub.set(
      product.subCategory,
      (entry.bySub.get(product.subCategory) ?? 0) + 1
    );
  }

  for (const entry of map.values()) {
    entry.healthPct =
      entry.articles > 0
        ? Math.round((entry.sufficientCount / entry.articles) * 100)
        : null;
  }

  return map;
}

export function getCategoryIcon(category: ProductCategory): {
  icon: LucideIcon;
  badgeClass: string;
} {
  const id = category.id.toLowerCase();
  const name = category.name.toLowerCase();

  if (id.includes("pieces") || name.includes("pièces")) {
    return { icon: Wrench, badgeClass: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300" };
  }
  if (
    id.includes("component") ||
    id.includes("composant") ||
    name.includes("قطع") ||
    name.includes("هاردوير") ||
    name.includes("composant")
  ) {
    return { icon: Cpu, badgeClass: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400" };
  }
  if (id.includes("ecran") || name.includes("écran") || name.includes("moniteur")) {
    return { icon: Monitor, badgeClass: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400" };
  }
  if (
    id.includes("laptop") ||
    id.includes("pc-portables") ||
    id.includes("pc-bureau") ||
    name.includes("بيسي") ||
    name.includes("بورطابل") ||
    name.includes("pc") ||
    name.includes("ordinateur")
  ) {
    return { icon: Laptop, badgeClass: "bg-blue-50 text-[#155DFC] dark:bg-blue-950/60 dark:text-blue-400" };
  }
  if (
    id.includes("smartphone") ||
    name.includes("تيليفون") ||
    name.includes("téléphone") ||
    name.includes("mobile")
  ) {
    return { icon: Smartphone, badgeClass: "bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400" };
  }
  if (
    id.includes("gaming") ||
    id.includes("consoles") ||
    name.includes("كونسول") ||
    name.includes("ݣيمينݣ") ||
    name.includes("console")
  ) {
    return { icon: Gamepad2, badgeClass: "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400" };
  }
  if (
    id.includes("accessor") ||
    id.includes("peripher") ||
    name.includes("أكسيسوار") ||
    name.includes("accessoire") ||
    name.includes("périphérique")
  ) {
    return { icon: Headphones, badgeClass: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400" };
  }
  if (
    id.includes("scooter") ||
    id.includes("trottinette") ||
    name.includes("تروتينيت") ||
    name.includes("trottinette")
  ) {
    return { icon: Bike, badgeClass: "bg-cyan-50 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-400" };
  }
  if (id.includes("imprimante") || name.includes("imprimante")) {
    return { icon: Printer, badgeClass: "bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400" };
  }
  if (id.includes("photo") || name.includes("photo") || name.includes("caméra")) {
    return { icon: Camera, badgeClass: "bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400" };
  }
  return { icon: Boxes, badgeClass: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" };
}
