import {
  Inbox,
  Stethoscope,
  FileClock,
  PackageSearch,
  Wrench,
  CheckCircle2,
  HandCoins,
  XCircle,
  Smartphone,
  Laptop,
  Monitor,
  Gamepad2,
  Tablet,
  Bike,
  Cpu,
  HelpCircle,
  type LucideIcon,
} from "lucide-react";
import type { RepairRecord, RepairStatus, DeviceType } from "@/types/repairs";

/* -------------------------------------------------------------------------- */
/*  Status, told in shop language                                              */
/*                                                                            */
/*  REPAIR_STATUS_CONFIG in types/repairs.ts carries the colour classes.       */
/*  This adds what the person at the counter actually needs: one icon, and     */
/*  the next thing to do.                                                      */
/* -------------------------------------------------------------------------- */

export interface StatusPresentation {
  icon: LucideIcon;
  /** What has to happen next, in one short imperative. */
  nextAction: string;
  /** Round icon badge classes. */
  iconClass: string;
  /** Solid pill classes for the big status chip. */
  chipClass: string;
  /** Left accent bar on the card. */
  accentClass: string;
  /** Where this sits in the workshop flow — drives column and group order. */
  order: number;
}

export const STATUS_PRESENTATION: Record<RepairStatus, StatusPresentation> = {
  received: {
    icon: Inbox,
    nextAction: "À examiner",
    iconClass: "bg-slate-100 text-slate-700 ring-slate-200",
    chipClass: "bg-slate-200 text-slate-800 border-slate-300",
    accentClass: "bg-slate-400",
    order: 1,
  },
  diagnosis: {
    icon: Stethoscope,
    nextAction: "Faire le diagnostic",
    iconClass: "bg-blue-100 text-blue-700 ring-blue-200",
    chipClass: "bg-blue-100 text-blue-800 border-blue-300",
    accentClass: "bg-blue-500",
    order: 2,
  },
  pending_quote: {
    icon: FileClock,
    nextAction: "Appeler le client pour le devis",
    iconClass: "bg-amber-100 text-amber-700 ring-amber-200",
    chipClass: "bg-amber-100 text-amber-900 border-amber-300",
    accentClass: "bg-amber-500",
    order: 3,
  },
  waiting_parts: {
    icon: PackageSearch,
    nextAction: "Attendre la pièce commandée",
    iconClass: "bg-orange-100 text-orange-700 ring-orange-200",
    chipClass: "bg-orange-100 text-orange-900 border-orange-300",
    accentClass: "bg-orange-500",
    order: 4,
  },
  in_progress: {
    icon: Wrench,
    nextAction: "Réparation en atelier",
    iconClass: "bg-indigo-100 text-indigo-700 ring-indigo-200",
    chipClass: "bg-indigo-100 text-indigo-900 border-indigo-300",
    accentClass: "bg-indigo-500",
    order: 5,
  },
  ready: {
    icon: CheckCircle2,
    nextAction: "Prévenir le client, appareil prêt",
    iconClass: "bg-emerald-100 text-emerald-700 ring-emerald-200",
    chipClass: "bg-emerald-100 text-emerald-900 border-emerald-300",
    accentClass: "bg-emerald-500",
    order: 6,
  },
  delivered: {
    icon: HandCoins,
    nextAction: "Terminé",
    iconClass: "bg-teal-100 text-teal-700 ring-teal-200",
    chipClass: "bg-teal-100 text-teal-900 border-teal-300",
    accentClass: "bg-teal-500",
    order: 7,
  },
  cancelled: {
    icon: XCircle,
    nextAction: "Dossier annulé",
    iconClass: "bg-rose-100 text-rose-700 ring-rose-200",
    chipClass: "bg-rose-100 text-rose-900 border-rose-300",
    accentClass: "bg-rose-500",
    order: 8,
  },
};

/** Columns of the workshop board, left to right, closed states excluded. */
export const BOARD_STATUSES: RepairStatus[] = [
  "received",
  "diagnosis",
  "pending_quote",
  "waiting_parts",
  "in_progress",
  "ready",
];

/* -------------------------------------------------------------------------- */
/*  Devices                                                                    */
/* -------------------------------------------------------------------------- */

export const DEVICE_ICON: Record<DeviceType, LucideIcon> = {
  smartphone: Smartphone,
  laptop: Laptop,
  desktop: Monitor,
  gaming_pc: Cpu,
  console: Gamepad2,
  tablet: Tablet,
  scooter: Bike,
  other: HelpCircle,
};

/* -------------------------------------------------------------------------- */
/*  Deadline                                                                   */
/* -------------------------------------------------------------------------- */

export type DeadlineTone = "overdue" | "today" | "soon" | "ok" | "none";

export interface DeadlineInfo {
  tone: DeadlineTone;
  /** "En retard de 3 jours", "À rendre aujourd'hui", "Dans 2 jours"… */
  label: string;
  className: string;
}

/**
 * How the promised delivery date stands against `today`.
 *
 * `today` is passed in rather than read from the clock so components stay
 * pure: callers capture it once per mount.
 */
export function getDeadlineInfo(repair: RepairRecord, today: string): DeadlineInfo {
  if (repair.status === "delivered" || repair.status === "cancelled") {
    return { tone: "none", label: "", className: "" };
  }

  const due = repair.estimatedDeliveryDate;
  if (!due) {
    return {
      tone: "none",
      label: "Pas de date promise",
      className: "text-slate-400",
    };
  }

  const dayMs = 86_400_000;
  const diffDays = Math.round(
    (new Date(`${due}T00:00:00`).getTime() - new Date(`${today}T00:00:00`).getTime()) / dayMs
  );

  if (diffDays < 0) {
    const late = Math.abs(diffDays);
    return {
      tone: "overdue",
      label: `En retard de ${late} jour${late > 1 ? "s" : ""}`,
      className: "text-rose-700 font-semibold",
    };
  }

  if (diffDays === 0) {
    return {
      tone: "today",
      label: "À rendre aujourd'hui",
      className: "text-amber-700 font-semibold",
    };
  }

  if (diffDays <= 2) {
    return {
      tone: "soon",
      label: `Dans ${diffDays} jour${diffDays > 1 ? "s" : ""}`,
      className: "text-amber-700",
    };
  }

  return {
    tone: "ok",
    label: `Dans ${diffDays} jours`,
    className: "text-slate-500",
  };
}

/** Today as YYYY-MM-DD, for callers to capture once. */
export function todayISO(): string {
  const d = new Date();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

/* -------------------------------------------------------------------------- */
/*  Progress                                                                   */
/* -------------------------------------------------------------------------- */

/** How far along the workshop flow this file is, as 0-100. */
export function getRepairProgress(status: RepairStatus): number {
  if (status === "cancelled") return 0;
  if (status === "delivered") return 100;
  const order = STATUS_PRESENTATION[status].order;
  return Math.round((order / 7) * 100);
}
