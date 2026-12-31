"use client";

import { TrendingDown, TrendingUp } from "lucide-react";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import type { CostUpdateStrategy } from "@/lib/pricing";
import { cn } from "@/lib/utils";

interface QuickEntryCostPreviewProps {
  currentStock: number;
  oldPurchasePrice: number;
  qtyNum: number;
  parsedUnitCost: number;
  cumpPreview: number;
  salePrice: number;
  resultingMargin: number;
  costStrategy: CostUpdateStrategy;
  onChangeStrategy: (strategy: CostUpdateStrategy) => void;
}

export function QuickEntryCostPreview({
  currentStock,
  oldPurchasePrice,
  qtyNum,
  parsedUnitCost,
  cumpPreview,
  salePrice,
  resultingMargin,
  costStrategy,
  onChangeStrategy,
}: QuickEntryCostPreviewProps) {
  const { t } = useLocale();
  const priceDiff = parsedUnitCost - oldPurchasePrice;

  return (
    <div
      className={cn(
        "space-y-2.5 rounded-xl border p-3 text-xs",
        priceDiff < 0
          ? "border-emerald-200 bg-emerald-50/60"
          : "border-amber-200 bg-amber-50/70"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-semibold text-slate-800">
          {priceDiff < 0 ? (
            <TrendingDown className="h-4 w-4 text-emerald-600" />
          ) : (
            <TrendingUp className="h-4 w-4 text-amber-600" />
          )}
          <span>
            {priceDiff < 0
              ? t("Nouveau lot moins cher", "السلعة الجديدة طاحت رخص")
              : t("Nouveau lot plus cher", "السلعة الجديدة طلعات غلى")}
          </span>
        </div>
        <span
          className={cn(
            "rounded-md px-2 py-0.5 font-bold tabular-nums",
            priceDiff < 0
              ? "bg-emerald-100 text-emerald-800"
              : "bg-amber-100 text-amber-800"
          )}
        >
          {priceDiff > 0 ? "+" : ""}
          {formatCurrency(priceDiff)}
        </span>
      </div>

      <p className="text-[11px] text-slate-600">
        {t(
          `Ancien stock : ${currentStock} × ${formatCurrency(oldPurchasePrice)} • Nouveau lot : ${qtyNum} × ${formatCurrency(parsedUnitCost)}`,
          `اللي باقي: ${currentStock} × ${formatCurrency(oldPurchasePrice)} • الجديد: ${qtyNum} × ${formatCurrency(parsedUnitCost)}`
        )}
      </p>

      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => onChangeStrategy("cump")}
          className={cn(
            "rounded-lg border px-2.5 py-2 text-left transition-all cursor-pointer",
            costStrategy === "cump"
              ? "border-[#155DFC] bg-white ring-1 ring-[#155DFC]"
              : "border-slate-200 bg-white/70 hover:bg-white"
          )}
        >
          <span className="block font-semibold text-slate-900">
            {t("Moyenne (CUMP)", "المعدل المرجّح")}
          </span>
          <span className="text-[11px] font-bold text-[#155DFC] tabular-nums">
            {formatCurrency(cumpPreview)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onChangeStrategy("replace")}
          className={cn(
            "rounded-lg border px-2.5 py-2 text-left transition-all cursor-pointer",
            costStrategy === "replace"
              ? "border-[#155DFC] bg-white ring-1 ring-[#155DFC]"
              : "border-slate-200 bg-white/70 hover:bg-white"
          )}
        >
          <span className="block font-semibold text-slate-900">
            {t("Nouveau prix", "الثمن الجديد")}
          </span>
          <span className="text-[11px] font-bold text-slate-700 tabular-nums">
            {formatCurrency(parsedUnitCost)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onChangeStrategy("keep")}
          className={cn(
            "rounded-lg border px-2.5 py-2 text-left transition-all cursor-pointer",
            costStrategy === "keep"
              ? "border-[#155DFC] bg-white ring-1 ring-[#155DFC]"
              : "border-slate-200 bg-white/70 hover:bg-white"
          )}
        >
          <span className="block font-semibold text-slate-900">
            {t("Garder l'ancien", "خلّي القديم")}
          </span>
          <span className="text-[11px] font-bold text-slate-700 tabular-nums">
            {formatCurrency(oldPurchasePrice)}
          </span>
        </button>
      </div>

      <div className="flex items-center justify-between border-t border-slate-200/70 pt-2 text-[11px]">
        <span className="text-slate-600">
          {t("Prix de vente", "ثمن البيع")}:{" "}
          <strong className="tabular-nums">{formatCurrency(salePrice)}</strong>
        </span>
        <span
          className={cn(
            "font-semibold tabular-nums",
            resultingMargin > 0 ? "text-emerald-700" : "text-rose-700"
          )}
        >
          {t("Nouvelle marge", "الربح الجديد")}: {formatCurrency(resultingMargin)}
        </span>
      </div>
    </div>
  );
}
