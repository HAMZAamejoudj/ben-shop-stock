"use client";

import { useState } from "react";
import { Wrench, AlertTriangle, CheckCircle2, Coins } from "lucide-react";
import { useRepairsStore } from "@/stores/repairs-store";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { getDeadlineInfo, todayISO } from "@/lib/repair-display";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function RepairsStats() {
  const { t, locale } = useLocale();
  const repairs = useRepairsStore((state) => state.repairs);
  const [today] = useState(todayISO);

  const open = repairs.filter((r) => r.status !== "delivered" && r.status !== "cancelled");
  const late = open.filter((r) => getDeadlineInfo(r, today, locale).tone === "overdue");
  const ready = repairs.filter((r) => r.status === "ready");
  const owed = open.reduce((sum, r) => sum + r.remainingBalance, 0);

  const urgentCount = open.filter((r) => r.priority === "urgent").length;

  const cards = [
    {
      id: "open",
      title: t("Appareils dans l'atelier", "أجهزة ف المحل"),
      value: formatNumber(open.length),
      unit: t(open.length > 1 ? "appareils" : "appareil", "جهاز"),
      hint:
        urgentCount > 0
          ? t(`dont ${urgentCount} en urgence`, `منهم ${urgentCount} مستعجلين`)
          : t("aucune urgence", "ما كاين حتى مستعجل"),
      icon: Wrench,
      tone: "neutral" as const,
    },
    {
      id: "late",
      title: t("En retard", "فاتهم الوقت"),
      value: formatNumber(late.length),
      unit: t(late.length > 1 ? "dossiers" : "dossier", "دوسي"),
      hint: t("La date promise est dépassée", "دوزتي النهار اللي وعدتي فيه الكليان"),
      icon: AlertTriangle,
      tone: late.length > 0 ? ("danger" as const) : ("neutral" as const),
    },
    {
      id: "ready",
      title: t("Prêts à rendre", "واجدين"),
      value: formatNumber(ready.length),
      unit: t(ready.length > 1 ? "appareils" : "appareil", "جهاز"),
      hint: t("Le client peut venir les chercher", "عيّط للكليان يجي يهزّهم"),
      icon: CheckCircle2,
      tone: ready.length > 0 ? ("success" as const) : ("neutral" as const),
    },
    {
      id: "owed",
      title: t("Reste à encaisser", "باقي ما خلّصوش"),
      value: formatCurrency(owed, { showDecimals: false }),
      hint: t("Sur les dossiers encore ouverts", "ف الدوسيات اللي مازال محلولين"),
      icon: Coins,
      tone: owed > 0 ? ("warn" as const) : ("neutral" as const),
      wide: true,
    },
  ];

  const toneStyles = {
    neutral: {
      card: "border-slate-200 bg-white",
      icon: "bg-slate-100 text-slate-600",
      value: "text-[#111B35]",
    },
    danger: {
      card: "border-rose-300 bg-rose-50/70",
      icon: "bg-rose-200/70 text-rose-800",
      value: "text-rose-900",
    },
    success: {
      card: "border-emerald-300 bg-emerald-50/70",
      icon: "bg-emerald-200/70 text-emerald-800",
      value: "text-emerald-900",
    },
    warn: {
      card: "border-amber-300 bg-amber-50/70",
      icon: "bg-amber-200/70 text-amber-800",
      value: "text-amber-900",
    },
  };

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const tone = toneStyles[card.tone];

        return (
          <div
            key={card.id}
            className={cn(
              "rounded-2xl border p-5 shadow-xs transition-all duration-150",
              tone.card
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <span className="min-h-10 text-sm font-semibold leading-tight text-slate-600">
                {card.title}
              </span>
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  tone.icon
                )}
              >
                <Icon className="h-5 w-5" />
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span
                className={cn(
                  "font-extrabold tracking-tight tabular-nums",
                  card.wide ? "text-2xl sm:text-[28px] lg:text-3xl" : "text-3xl sm:text-4xl",
                  tone.value
                )}
              >
                {card.value}
              </span>
              {card.unit && (
                <span className="text-sm font-medium text-slate-500">{card.unit}</span>
              )}
            </div>

            <p className="mt-1.5 text-sm text-slate-500">{card.hint}</p>
          </div>
        );
      })}
    </div>
  );
}
