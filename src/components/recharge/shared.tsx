"use client";

import * as React from "react";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";

export const money = (centimes: number) => formatCurrency(centimes / 100);
export const percent = (bp: number) => String(bp / 100);

/** رقم أو مبلغ: ديما من اليسار لليمين، حتى وسط الدارجة */
export function Num({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span dir="ltr" className={cn("inline-block tabular-nums", className)}>
      {children}
    </span>
  );
}

export function Panel({
  title,
  action,
  children,
  className,
}: {
  title?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs", className)}>
      {(title || action) && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#111B35]">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
