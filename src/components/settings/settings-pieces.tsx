"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function Section({
  id,
  title,
  explain,
  icon: Icon,
  children,
}: {
  id: string;
  title: string;
  /** شرح بالدارجة: علاش هاد القسم كاين وشنو كيدير */
  explain: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-24 rounded-2xl border border-[#E8EEF5] bg-white shadow-xs"
    >
      <header className="flex items-start gap-3.5 border-b border-slate-100 px-5 py-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#155DFC]">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-bold text-[#111B35]">{title}</h2>
          <p className="mt-0.5 text-sm leading-relaxed text-slate-600">
            {explain}
          </p>
        </div>
      </header>
      <div className="space-y-5 p-5">{children}</div>
    </section>
  );
}

export function Field({
  label,
  hint,
  value,
  onChange,
  placeholder,
  type = "text",
  numeric = false,
  wide = false,
}: {
  label: string;
  hint?: string;
  value: string | number;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  /** أرقام ولاتينية: كتبقى من اليسار لليمين حتى ف الدارجة */
  numeric?: boolean;
  wide?: boolean;
}) {
  const id = React.useId();
  return (
    <div className={cn("space-y-1.5", wide && "sm:col-span-2")}>
      <label htmlFor={id} className="block text-sm font-medium text-slate-800">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        dir={numeric ? "ltr" : "auto"}
        className={cn(
          "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-[#111B35]",
          "placeholder:text-slate-400",
          "focus:border-[#155DFC] focus:ring-2 focus:ring-[#155DFC]/20 focus:outline-none",
          numeric && "text-start tabular-nums"
        )}
      />
      {hint && <p className="text-xs leading-relaxed text-slate-500">{hint}</p>}
    </div>
  );
}

export function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3.5">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors",
          checked ? "bg-[#155DFC]" : "bg-slate-300"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all",
            checked ? "start-[22px]" : "start-0.5"
          )}
        />
      </button>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-slate-800">{label}</span>
        {hint && (
          <span className="mt-0.5 block text-xs leading-relaxed text-slate-500">
            {hint}
          </span>
        )}
      </span>
    </label>
  );
}

export function Grid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
  );
}

export function ReadOnlyRow({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: React.ReactNode;
  tone?: "neutral" | "good" | "warn";
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 py-2.5 last:border-0">
      <span className="text-sm text-slate-600">{label}</span>
      <span
        className={cn(
          "text-sm font-semibold",
          tone === "good" && "text-emerald-700",
          tone === "warn" && "text-amber-700",
          tone === "neutral" && "text-[#111B35]"
        )}
      >
        {value}
      </span>
    </div>
  );
}
