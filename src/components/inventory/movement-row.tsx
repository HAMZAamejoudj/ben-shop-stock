"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatCurrency } from "@/lib/formatters";
import { getMovementPresentation, formatClock } from "@/lib/stock-display";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { StockMovement } from "@/types/inventory";

export function MovementRow({
  movement,
  onInspect,
}: {
  movement: StockMovement;
  onInspect: (m: StockMovement) => void;
}) {
  const { t, locale, isDarija } = useLocale();
  const presentation = getMovementPresentation(movement.type, movement.quantityDelta, locale);
  const Icon = presentation.icon;
  const isEntry = movement.quantityDelta > 0;

  return (
    <button
      type="button"
      onClick={() => onInspect(movement)}
      className="group w-full text-left rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-[#155DFC]/40 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#155DFC] sm:p-5"
    >
      <div className="flex items-start gap-4">
        {/* Big unmistakable icon */}
        <span
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ring-1 sm:h-14 sm:w-14",
            presentation.iconClass
          )}
        >
          <Icon className="h-6 w-6 sm:h-7 sm:w-7" />
        </span>

        <div className="min-w-0 flex-1">
          {/* Line 1 — what happened + how many */}
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
            <div className="min-w-0">
              <p className="text-base font-bold leading-tight text-[#111B35] sm:text-lg">
                {presentation.label}
              </p>
              <p className="mt-0.5 text-sm text-slate-500">{presentation.hint}</p>
            </div>

            <span
              className={cn(
                "shrink-0 rounded-xl border-2 px-3 py-1 text-lg font-extrabold tabular-nums sm:text-xl",
                presentation.pillClass
              )}
            >
              {isEntry ? "+" : ""}
              {movement.quantityDelta}
            </span>
          </div>

          {/* Line 2 — which product */}
          <p className="mt-2.5 truncate text-base font-semibold text-slate-800">
            {movement.productName}
          </p>

          {/* Line 3 — stock before/after, clock, who */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">
              {isDarija ? (
                <>
                  <span className="font-normal text-slate-500">كان</span>
                  <span className="tabular-nums text-slate-500">
                    {movement.previousQuantity}
                  </span>
                  <ChevronLeft className="h-4 w-4 text-slate-400" />
                  <span className="font-normal text-slate-500">ولا</span>
                  <span className="tabular-nums text-slate-900">
                    {movement.newQuantity}
                  </span>
                </>
              ) : (
                <>
                  <span className="tabular-nums text-slate-500">
                    {movement.previousQuantity}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                  <span className="tabular-nums text-slate-900">
                    {movement.newQuantity}
                  </span>
                  <span className="ml-0.5 font-normal text-slate-500">en stock</span>
                </>
              )}
            </span>

            <span className="text-slate-500">{formatClock(movement.createdAt, locale)}</span>
            <span className="text-slate-500">
              {t(`par ${movement.user}`, `دارها ${movement.user}`)}
            </span>

            {movement.totalCostDelta !== 0 && (
              <span
                className={cn(
                  "font-semibold tabular-nums",
                  movement.totalCostDelta > 0 ? "text-emerald-700" : "text-rose-700"
                )}
              >
                {movement.totalCostDelta > 0 ? "+" : ""}
                {formatCurrency(movement.totalCostDelta)}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
