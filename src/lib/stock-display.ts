import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ShoppingCart,
  Wrench,
  PackageOpen,
  Undo2,
  ShieldAlert,
  Scale,
  Boxes,
  type LucideIcon,
} from "lucide-react";
import type { StockMovementType } from "@/types/inventory";
import type { Product } from "@/types/product";

/* -------------------------------------------------------------------------- */
/*  Movement presentation                                                      */
/*                                                                            */
/*  One place that turns a technical movement type into something a shop       */
/*  owner reads at a glance: plain French, one icon, one colour family.        */
/* -------------------------------------------------------------------------- */

export type MovementDirection = "in" | "out" | "neutral";

export interface MovementPresentation {
  /** Plain-French label, no jargon. */
  label: string;
  /** One short sentence explaining what actually happened. */
  hint: string;
  direction: MovementDirection;
  icon: LucideIcon;
  /** Tailwind classes for the round icon badge. */
  iconClass: string;
  /** Tailwind classes for the quantity pill. */
  pillClass: string;
}

const IN_ICON = "bg-emerald-100 text-emerald-700 ring-emerald-200";
const OUT_ICON = "bg-rose-100 text-rose-700 ring-rose-200";
const NEUTRAL_ICON = "bg-indigo-100 text-indigo-700 ring-indigo-200";

const IN_PILL = "bg-emerald-50 text-emerald-700 border-emerald-300";
const OUT_PILL = "bg-rose-50 text-rose-700 border-rose-300";
const NEUTRAL_PILL = "bg-indigo-50 text-indigo-700 border-indigo-300";

const MOVEMENT_PRESENTATION: Record<StockMovementType, MovementPresentation> = {
  INITIAL_STOCK: {
    label: "Stock de départ",
    hint: "Quantité enregistrée à la création de l'article",
    direction: "in",
    icon: Boxes,
    iconClass: IN_ICON,
    pillClass: IN_PILL,
  },
  PURCHASE_RECEIPT: {
    label: "Marchandise reçue",
    hint: "Livraison d'un fournisseur ajoutée au stock",
    direction: "in",
    icon: ArrowDownToLine,
    iconClass: IN_ICON,
    pillClass: IN_PILL,
  },
  MANUAL_IN: {
    label: "Ajout manuel",
    hint: "Articles ajoutés à la main au stock",
    direction: "in",
    icon: PackageOpen,
    iconClass: IN_ICON,
    pillClass: IN_PILL,
  },
  RETURN_IN: {
    label: "Retour en stock",
    hint: "Article remis en rayon après un retour ou une annulation",
    direction: "in",
    icon: Undo2,
    iconClass: IN_ICON,
    pillClass: IN_PILL,
  },
  SALE_POS: {
    label: "Vendu en caisse",
    hint: "Article encaissé au comptoir, retiré du stock",
    direction: "out",
    icon: ShoppingCart,
    iconClass: OUT_ICON,
    pillClass: OUT_PILL,
  },
  REPAIR_PART: {
    label: "Pièce montée en réparation",
    hint: "Pièce prise du stock et installée sur un appareil client",
    direction: "out",
    icon: Wrench,
    iconClass: OUT_ICON,
    pillClass: OUT_PILL,
  },
  REPAIR_PART_OUT: {
    label: "Pièce montée en réparation",
    hint: "Pièce prise du stock et installée sur un appareil client",
    direction: "out",
    icon: Wrench,
    iconClass: OUT_ICON,
    pillClass: OUT_PILL,
  },
  MANUAL_OUT: {
    label: "Retrait manuel",
    hint: "Articles sortis du stock à la main",
    direction: "out",
    icon: ArrowUpFromLine,
    iconClass: OUT_ICON,
    pillClass: OUT_PILL,
  },
  DAMAGE_OUT: {
    label: "Cassé, perdu ou volé",
    hint: "Article retiré du stock car inutilisable",
    direction: "out",
    icon: ShieldAlert,
    iconClass: OUT_ICON,
    pillClass: OUT_PILL,
  },
  ADJUSTMENT: {
    label: "Correction du stock",
    hint: "Quantité corrigée après un comptage en magasin",
    direction: "neutral",
    icon: Scale,
    iconClass: NEUTRAL_ICON,
    pillClass: NEUTRAL_PILL,
  },
};

export function getMovementPresentation(
  type: StockMovementType,
  quantityDelta?: number
): MovementPresentation {
  const base = MOVEMENT_PRESENTATION[type] ?? MOVEMENT_PRESENTATION.MANUAL_IN;

  // A correction can go either way — colour it by the actual sign.
  if (base.direction === "neutral" && typeof quantityDelta === "number") {
    if (quantityDelta > 0) {
      return { ...base, pillClass: IN_PILL };
    }
    if (quantityDelta < 0) {
      return { ...base, pillClass: OUT_PILL };
    }
  }

  return base;
}

/** Groups the 10 movement types into the 3 buckets a shop owner cares about. */
export const MOVEMENT_FILTER_GROUPS: {
  id: string;
  label: string;
  types: StockMovementType[];
}[] = [
  {
    id: "in",
    label: "Entrées de marchandise",
    types: ["INITIAL_STOCK", "PURCHASE_RECEIPT", "MANUAL_IN", "RETURN_IN"],
  },
  {
    id: "out",
    label: "Sorties de marchandise",
    types: [
      "SALE_POS",
      "REPAIR_PART",
      "REPAIR_PART_OUT",
      "MANUAL_OUT",
      "DAMAGE_OUT",
    ],
  },
  { id: "fix", label: "Corrections de stock", types: ["ADJUSTMENT"] },
];

/* -------------------------------------------------------------------------- */
/*  Stock level                                                                */
/* -------------------------------------------------------------------------- */

export type StockLevelId = "out" | "critical" | "low" | "ok";

export interface StockLevel {
  id: StockLevelId;
  /** Plain French, understandable without any training. */
  label: string;
  /** Short action the owner should take. */
  action: string;
  badgeClass: string;
  barClass: string;
  dotClass: string;
}

export function getStockLevel(product: Pick<Product, "quantity" | "alertThreshold">): StockLevel {
  const { quantity, alertThreshold } = product;

  if (quantity <= 0) {
    return {
      id: "out",
      label: "Épuisé",
      action: "À commander d'urgence",
      badgeClass: "bg-rose-100 text-rose-800 border-rose-300",
      barClass: "bg-rose-500",
      dotClass: "bg-rose-500",
    };
  }

  if (quantity <= Math.max(1, Math.floor(alertThreshold / 2))) {
    return {
      id: "critical",
      label: "Presque fini",
      action: "À commander maintenant",
      badgeClass: "bg-orange-100 text-orange-800 border-orange-300",
      barClass: "bg-orange-500",
      dotClass: "bg-orange-500",
    };
  }

  if (quantity <= alertThreshold) {
    return {
      id: "low",
      label: "Stock bas",
      action: "À surveiller",
      badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
      barClass: "bg-amber-500",
      dotClass: "bg-amber-500",
    };
  }

  return {
    id: "ok",
    label: "Stock suffisant",
    action: "Rien à faire",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-300",
    barClass: "bg-emerald-500",
    dotClass: "bg-emerald-500",
  };
}

/**
 * How full the shelf is, as a 0-100 bar.
 * The alert threshold is treated as the "1/3 full" mark so the bar turns
 * visibly short before the product actually runs out.
 */
export function getStockBarPercent(
  product: Pick<Product, "quantity" | "alertThreshold">
): number {
  const target = Math.max(1, product.alertThreshold * 3);
  return Math.max(0, Math.min(100, Math.round((product.quantity / target) * 100)));
}

/* -------------------------------------------------------------------------- */
/*  Dates in plain language                                                    */
/* -------------------------------------------------------------------------- */

const DAY_LABEL = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

const TIME_LABEL = new Intl.DateTimeFormat("fr-FR", {
  hour: "2-digit",
  minute: "2-digit",
});

/** "Aujourd'hui" / "Hier" / "lundi 22 décembre". */
export function formatDayGroup(iso: string): string {
  const date = new Date(iso);
  const today = new Date();

  const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOf(today) - startOf(date)) / 86_400_000);

  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return "Hier";
  return DAY_LABEL.format(date);
}

/** "14:32" */
export function formatClock(iso: string): string {
  return TIME_LABEL.format(new Date(iso));
}

/** Stable key used to bucket movements per calendar day. */
export function dayKey(iso: string): string {
  return new Date(iso).toISOString().slice(0, 10);
}
