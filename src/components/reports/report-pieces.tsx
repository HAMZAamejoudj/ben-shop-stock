"use client";

import * as React from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { formatPercent } from "@/lib/formatters";
import { cn } from "@/lib/utils";

/** شريط ديال الأزرار باش تختار المدة. */
export function ChipBar<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { id: T; label: string }[];
  onChange: (id: T) => void;
}) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          className={cn(
            "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
            value === o.id
              ? "bg-[#155DFC] text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-100"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  hint,
  delta,
  icon: Icon,
  tone = "neutral",
}: {
  label: string;
  value: string;
  hint?: string;
  /** بالمية مقارنة مع المدة اللي قبل. null = ما كان والو قبل. */
  delta?: number | null;
  icon: React.ElementType;
  tone?: "neutral" | "good" | "warn";
}) {
  const toneClass = {
    neutral: "bg-blue-50 text-[#155DFC]",
    good: "bg-emerald-50 text-emerald-600",
    warn: "bg-amber-50 text-amber-600",
  }[tone];

  return (
    <div className="rounded-2xl border border-[#E8EEF5] bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium text-slate-600">{label}</span>
        <span
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            toneClass
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
      </div>

      <p className="mt-3 text-2xl font-extrabold tracking-tight tabular-nums text-[#111B35]">
        {value}
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
        {delta !== undefined && delta !== null && (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
              delta >= 0
                ? "bg-emerald-50 text-emerald-700"
                : "bg-rose-50 text-rose-700"
            )}
          >
            {delta >= 0 ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            <span className="tabular-nums">{formatPercent(delta)}</span>
          </span>
        )}
        {hint && <span className="text-xs text-slate-500">{hint}</span>}
      </div>
    </div>
  );
}

export function Panel({
  title,
  subtitle,
  action,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-[#E8EEF5] bg-white shadow-xs",
        className
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="text-base font-bold text-[#111B35]">{title}</h2>
          {subtitle && (
            <p className="mt-0.5 text-sm leading-relaxed text-slate-500">
              {subtitle}
            </p>
          )}
        </div>
        {action}
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}

/** شريط أفقي بسيط — أوضح من pie ملي كتقارن حصص. */
export function ShareBar({
  label,
  value,
  share,
  color = "#155DFC",
}: {
  label: string;
  value: string;
  share: number;
  color?: string;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="min-w-0 truncate font-medium text-slate-800">
          {label}
        </span>
        <span className="shrink-0 tabular-nums font-semibold text-[#111B35]">
          {value}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${Math.max(share, 1.5)}%`, backgroundColor: color }}
          />
        </div>
        <span className="w-12 shrink-0 text-end text-xs tabular-nums text-slate-500">
          {share.toFixed(1)}%
        </span>
      </div>
    </div>
  );
}

export function EmptyNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="py-8 text-center text-sm text-slate-500">{children}</p>
  );
}
