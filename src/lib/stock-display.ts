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
import { pickLocale, type AppLocale } from "@/lib/i18n";

/* -------------------------------------------------------------------------- */
/*  Movement presentation                                                      */
/*                                                                            */
/*  One place that turns a technical movement type into something a shop       */
/*  owner reads at a glance: plain French, one icon, one colour family.        */
/* -------------------------------------------------------------------------- */

export type MovementDirection = "in" | "out" | "neutral";

export interface MovementPresentation {
  /** Plain-Darija label, no jargon. */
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

const MOVEMENT_PRESENTATION_FR: Record<StockMovementType, MovementPresentation> = {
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

const MOVEMENT_PRESENTATION_DARIJA: Record<StockMovementType, MovementPresentation> = {
  INITIAL_STOCK: {
    label: "ستوك البداية",
    hint: "الكمية اللي كتبتي ملي زدتي السلعة لوّل مرة",
    direction: "in",
    icon: Boxes,
    iconClass: IN_ICON,
    pillClass: IN_PILL,
  },
  PURCHASE_RECEIPT: {
    label: "سلعة وصلات",
    hint: "جابها ليك الفورنيسور وزادت ف الستوك",
    direction: "in",
    icon: ArrowDownToLine,
    iconClass: IN_ICON,
    pillClass: IN_PILL,
  },
  MANUAL_IN: {
    label: "زدتيها بيدك",
    hint: "زدتي السلعة ف الستوك بيدك، بلا كومند",
    direction: "in",
    icon: PackageOpen,
    iconClass: IN_ICON,
    pillClass: IN_PILL,
  },
  RETURN_IN: {
    label: "رجعات للستوك",
    hint: "الكليان رجّعها، ولا البيعة تلغات، ورجعات للرايون",
    direction: "in",
    icon: Undo2,
    iconClass: IN_ICON,
    pillClass: IN_PILL,
  },
  SALE_POS: {
    label: "تباعت ف الكيس",
    hint: "تباعت للكليان، وتحيدات من الستوك أوطوماتيك",
    direction: "out",
    icon: ShoppingCart,
    iconClass: OUT_ICON,
    pillClass: OUT_PILL,
  },
  REPAIR_PART: {
    label: "قطعة دخلات ف ريباراسيون",
    hint: "خديتي القطعة من الستوك وركّبتيها ف جهاز ديال كليان",
    direction: "out",
    icon: Wrench,
    iconClass: OUT_ICON,
    pillClass: OUT_PILL,
  },
  REPAIR_PART_OUT: {
    label: "قطعة دخلات ف ريباراسيون",
    hint: "خديتي القطعة من الستوك وركّبتيها ف جهاز ديال كليان",
    direction: "out",
    icon: Wrench,
    iconClass: OUT_ICON,
    pillClass: OUT_PILL,
  },
  MANUAL_OUT: {
    label: "حيدتيها بيدك",
    hint: "حيدتي السلعة من الستوك بيدك، بلا بيعة",
    direction: "out",
    icon: ArrowUpFromLine,
    iconClass: OUT_ICON,
    pillClass: OUT_PILL,
  },
  DAMAGE_OUT: {
    label: "تهرسات، ضاعت ولا تسرقات",
    hint: "تحيدات من الستوك حيت ما بقاتش صالحة للبيع",
    direction: "out",
    icon: ShieldAlert,
    iconClass: OUT_ICON,
    pillClass: OUT_PILL,
  },
  ADJUSTMENT: {
    label: "تصحيح الستوك",
    hint: "حسبتي السلعة ف المحل ولقيتي الرقم ماشي هو هذاك، فصححتيه",
    direction: "neutral",
    icon: Scale,
    iconClass: NEUTRAL_ICON,
    pillClass: NEUTRAL_PILL,
  },
};

export function getMovementPresentation(
  type: StockMovementType,
  quantityDelta?: number,
  locale: AppLocale = "fr"
): MovementPresentation {
  const map = pickLocale(locale, MOVEMENT_PRESENTATION_FR, MOVEMENT_PRESENTATION_DARIJA);
  const base = map[type] ?? map.MANUAL_IN;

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
export function getMovementFilterGroups(locale: AppLocale = "fr"): {
  id: string;
  label: string;
  types: StockMovementType[];
}[] {
  return [
    {
      id: "in",
      label: pickLocale(locale, "Entrées de marchandise", "سلعة دخلات"),
      types: ["INITIAL_STOCK", "PURCHASE_RECEIPT", "MANUAL_IN", "RETURN_IN"],
    },
    {
      id: "out",
      label: pickLocale(locale, "Sorties de marchandise", "سلعة خرجات"),
      types: [
        "SALE_POS",
        "REPAIR_PART",
        "REPAIR_PART_OUT",
        "MANUAL_OUT",
        "DAMAGE_OUT",
      ],
    },
    {
      id: "fix",
      label: pickLocale(locale, "Corrections de stock", "تصحيحات"),
      types: ["ADJUSTMENT"],
    },
  ];
}

export const MOVEMENT_FILTER_GROUPS = getMovementFilterGroups("fr");

/* -------------------------------------------------------------------------- */
/*  Stock level                                                                */
/* -------------------------------------------------------------------------- */

export type StockLevelId = "out" | "critical" | "low" | "ok";

export interface StockLevel {
  id: StockLevelId;
  /** Plain Darija, understandable without any training. */
  label: string;
  /** Short action the owner should take. */
  action: string;
  badgeClass: string;
  barClass: string;
  dotClass: string;
}

export function getStockLevel(
  product: Pick<Product, "quantity" | "alertThreshold">,
  locale: AppLocale = "fr"
): StockLevel {
  const { quantity, alertThreshold } = product;

  if (quantity <= 0) {
    return {
      id: "out",
      label: pickLocale(locale, "Épuisé", "سالات"),
      action: pickLocale(locale, "À commander d'urgence", "كومندي دغيا"),
      badgeClass: "bg-rose-100 text-rose-800 border-rose-300",
      barClass: "bg-rose-500",
      dotClass: "bg-rose-500",
    };
  }

  if (quantity <= Math.max(1, Math.floor(alertThreshold / 2))) {
    return {
      id: "critical",
      label: pickLocale(locale, "Presque fini", "قريبة تسالي"),
      action: pickLocale(locale, "À commander maintenant", "كومندي دابا"),
      badgeClass: "bg-orange-100 text-orange-800 border-orange-300",
      barClass: "bg-orange-500",
      dotClass: "bg-orange-500",
    };
  }

  if (quantity <= alertThreshold) {
    return {
      id: "low",
      label: pickLocale(locale, "Stock bas", "الستوك ناقص"),
      action: pickLocale(locale, "À surveiller", "ردّ البال"),
      badgeClass: "bg-amber-100 text-amber-800 border-amber-300",
      barClass: "bg-amber-500",
      dotClass: "bg-amber-500",
    };
  }

  return {
    id: "ok",
    label: pickLocale(locale, "Stock suffisant", "كافياك"),
    action: pickLocale(locale, "Rien à faire", "ما خاصك تدير والو"),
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

export {
  formatDayGroup,
  formatClock,
  dayKey,
  formatDateTimeAr,
  formatWarrantyAr,
} from "./stock-formatters";
