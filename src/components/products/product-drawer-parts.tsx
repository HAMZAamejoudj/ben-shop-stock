"use client";

import * as React from "react";
import { Cpu, FileText } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";

const SPEC_MAP: Array<[keyof Product["specs"], string, string]> = [
  ["processor", "Processeur", "البروسيسور"],
  ["ram", "RAM", "الرام"],
  ["storage", "Stockage", "التخزين"],
  ["gpu", "Carte graphique", "كارت غرافيك"],
  ["screenSize", "Écran", "الشاشة"],
  ["resolution", "Résolution", "الدقة"],
  ["os", "Système", "النظام"],
  ["condition", "État", "الحالة"],
  ["model", "Modèle", "الموديل"],
  ["color", "Couleur", "اللون"],
  ["accessoryType", "Type", "النوع"],
  ["compatibility", "Compatibilité", "التوافق"],
  ["connectivity", "Connectivité", "الكونيكتيفيتي"],
  ["socket", "Socket", "Socket"],
  ["wattage", "Puissance", "القوة"],
  ["formFactor", "Format", "الفورما"],
];

export function ProductSpecsBlock({ specs }: { specs: Product["specs"] }) {
  const { t } = useLocale();
  const entries = SPEC_MAP.filter(([key]) => Boolean(specs[key])).map(
    ([key, fr, ar]) => ({ label: t(fr, ar), value: String(specs[key]) })
  );

  if (typeof specs.batteryHealth === "number") {
    entries.push({
      label: t("Batterie", "البطارية"),
      value: `${specs.batteryHealth}%`,
    });
  }

  if (entries.length === 0) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/30">
      <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
        <Cpu className="h-4 w-4 text-[#155DFC]" />
        {t("Caractéristiques techniques", "المواصفات التقنية")}
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {entries.map((spec) => (
          <div
            key={spec.label}
            className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60"
          >
            <p className="text-[11px] font-medium text-slate-500">{spec.label}</p>
            <p className="mt-0.5 text-sm font-semibold text-[#111B35] dark:text-slate-100">
              {spec.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProductDescriptionBlock({
  shortDescription,
  description,
}: {
  shortDescription?: string;
  description?: string;
}) {
  const { t } = useLocale();
  if (!shortDescription && !description) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/30">
      <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
        <FileText className="h-4 w-4 text-[#155DFC]" />
        {t("Description", "الشرح")}
      </div>
      {shortDescription && (
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {shortDescription}
        </p>
      )}
      {description && (
        <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {description}
        </p>
      )}
    </div>
  );
}

export function ProductInfoRow({
  icon: Icon,
  label,
  value,
  mono = false,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
      <div className="min-w-0">
        <p className="text-[11px] text-slate-500">{label}</p>
        <p
          className={cn(
            "truncate text-sm font-semibold text-[#111B35] dark:text-slate-100",
            mono && "font-mono text-xs"
          )}
          title={value}
        >
          {value}
        </p>
      </div>
    </div>
  );
}
