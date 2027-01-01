"use client";

import * as React from "react";
import { Coins, TrendingUp, TrendingDown, AlertTriangle, Receipt } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency, formatPercent } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface ProductFormPricingProps {
  purchasePrice: number;
  onPurchasePriceChange: (val: number) => void;
  salePrice: number;
  onSalePriceChange: (val: number) => void;
  promotionalPrice: number | undefined;
  onPromotionalPriceChange: (val: number | undefined) => void;
  vatRate: number;
  onVatRateChange: (val: number) => void;
  salePriceHT: number;
  vatAmount: number;
  grossMarginDH: number;
  marginPercent: number;
  markupPercent: number;
  fieldErrors: Record<string, string>;
}

export function ProductFormPricing({
  purchasePrice,
  onPurchasePriceChange,
  salePrice,
  onSalePriceChange,
  promotionalPrice,
  onPromotionalPriceChange,
  vatRate,
  onVatRateChange,
  salePriceHT,
  vatAmount,
  grossMarginDH,
  marginPercent,
  markupPercent,
  fieldErrors,
}: ProductFormPricingProps) {
  const { t } = useLocale();

  const effectiveSaleTTC =
    promotionalPrice && promotionalPrice > 0 ? promotionalPrice : salePrice;
  const isNegativeProfit = grossMarginDH < 0;
  const isZeroProfit = grossMarginDH === 0 && effectiveSaleTTC > 0;

  return (
    <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
      {/* Compact Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center dark:bg-emerald-950/60 dark:text-emerald-400">
            <Coins className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-bold text-[#111B35] dark:text-white">
            {t("Tarification & marge bénéficiaire", "الأثمنة وحساب الربح")}
          </h2>
        </div>
        <span className="text-[11px] font-medium text-slate-400">
          {t("Devise : DH (MAD)", "العملة : الدرهم DH")}
        </span>
      </div>

      <CardContent className="p-5 space-y-5">
        {/* Price Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="price-buy" className="text-xs font-semibold">
              {t("Prix d'achat (HT)", "ثمن الشراء (HT)")}{" "}
              <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Input
                id="price-buy"
                type="number"
                step="1"
                min={0}
                placeholder="0"
                value={purchasePrice || ""}
                onChange={(e) =>
                  onPurchasePriceChange(
                    e.target.value === "" ? 0 : Math.max(0, parseFloat(e.target.value) || 0)
                  )
                }
                dir="ltr"
                className="h-10 rounded-xl pr-10 text-left font-bold"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 pointer-events-none">
                DH
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="price-sale" className="text-xs font-semibold">
              {t("Prix de vente (TTC)", "ثمن البيع (TTC)")}{" "}
              <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Input
                id="price-sale"
                type="number"
                step="1"
                min={0}
                placeholder="0"
                value={salePrice || ""}
                onChange={(e) =>
                  onSalePriceChange(
                    e.target.value === "" ? 0 : Math.max(0, parseFloat(e.target.value) || 0)
                  )
                }
                aria-invalid={Boolean(fieldErrors.salePrice)}
                dir="ltr"
                className={cn(
                  "h-10 rounded-xl pr-10 text-left font-bold text-[#155DFC]",
                  fieldErrors.salePrice && "border-red-500 focus-visible:ring-red-500"
                )}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#155DFC] pointer-events-none">
                DH
              </span>
            </div>
            {fieldErrors.salePrice && (
              <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                {fieldErrors.salePrice}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="price-promo" className="text-xs font-semibold">
              {t("Prix promotionnel (TTC)", "ثمن البرومو (اختياري)")}
            </Label>
            <div className="relative">
              <Input
                id="price-promo"
                type="number"
                step="1"
                min={0}
                placeholder={t("Optionnel", "اختياري")}
                value={promotionalPrice || ""}
                onChange={(e) =>
                  onPromotionalPriceChange(
                    e.target.value ? Math.max(0, parseFloat(e.target.value) || 0) : undefined
                  )
                }
                aria-invalid={Boolean(fieldErrors.promotionalPrice)}
                dir="ltr"
                className={cn(
                  "h-10 rounded-xl pr-10 text-left font-bold text-emerald-600",
                  fieldErrors.promotionalPrice && "border-red-500 focus-visible:ring-red-500"
                )}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 pointer-events-none">
                DH
              </span>
            </div>
            {fieldErrors.promotionalPrice && (
              <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                {fieldErrors.promotionalPrice}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">{t("TVA applicable", "الضريبة (TVA)")}</Label>
            <Select
              value={String(vatRate)}
              onValueChange={(val) => onVatRateChange(parseInt(val, 10))}
            >
              <SelectTrigger className="h-10 rounded-xl text-xs font-medium">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="20">{t("20 % (Taux normal)", "20 % (العادية)")}</SelectItem>
                <SelectItem value="14">{t("14 % (Prestations)", "14 % (الخدمات)")}</SelectItem>
                <SelectItem value="10">{t("10 % (Taux réduit)", "10 % (مخفضة)")}</SelectItem>
                <SelectItem value="0">{t("0 % (Exonéré)", "0 % (معفية)")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Real-time Financial Summary */}
        <div
          className={cn(
            "rounded-2xl border p-4 space-y-3 transition-colors",
            isNegativeProfit
              ? "bg-red-50/70 border-red-200 dark:bg-red-950/30 dark:border-red-900"
              : isZeroProfit
                ? "bg-amber-50/70 border-amber-200 dark:bg-amber-950/30 dark:border-amber-900"
                : "bg-emerald-50/60 border-emerald-200/80 dark:bg-emerald-950/25 dark:border-emerald-900/70"
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {isNegativeProfit ? (
                <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
              ) : isZeroProfit ? (
                <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              ) : (
                <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              )}
              <span
                className={cn(
                  "text-xs font-bold",
                  isNegativeProfit
                    ? "text-red-800 dark:text-red-300"
                    : isZeroProfit
                      ? "text-amber-800 dark:text-amber-300"
                      : "text-emerald-900 dark:text-emerald-300"
                )}
              >
                {isNegativeProfit
                  ? t("Attention : vente à perte", "رد البال : راك كتبيع بالخسارة")
                  : t("Résumé financier en temps réel", "ملخص الأثمنة والربح")}
              </span>
            </div>

            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-400">
              <Receipt className="h-3.5 w-3.5" />
              {t(
                `TVA (${vatRate}%) : ${formatCurrency(vatAmount)}`,
                `الضريبة (${vatRate}%) : ${formatCurrency(vatAmount)}`
              )}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <div className="rounded-xl bg-white/80 dark:bg-[#0B1528]/80 border border-slate-200/70 dark:border-slate-800 p-2.5">
              <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                {t("Prix d'achat", "ثمن الشراء")}
              </p>
              <p className="text-sm font-bold text-[#111B35] dark:text-white mt-0.5" dir="ltr">
                {formatCurrency(purchasePrice)}
              </p>
            </div>

            <div className="rounded-xl bg-white/80 dark:bg-[#0B1528]/80 border border-slate-200/70 dark:border-slate-800 p-2.5">
              <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                {t("Prix de vente HT", "ثمن البيع (HT)")}
              </p>
              <p className="text-sm font-bold text-[#111B35] dark:text-white mt-0.5" dir="ltr">
                {formatCurrency(salePriceHT)}
              </p>
            </div>

            <div className="rounded-xl bg-white/80 dark:bg-[#0B1528]/80 border border-slate-200/70 dark:border-slate-800 p-2.5">
              <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                {t("Profit / unité", "الربح ف الوحدة")}
              </p>
              <p
                className={cn(
                  "text-sm font-extrabold mt-0.5",
                  isNegativeProfit
                    ? "text-red-600 dark:text-red-400"
                    : isZeroProfit
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-emerald-600 dark:text-emerald-400"
                )}
                dir="ltr"
              >
                {grossMarginDH > 0 ? "+" : ""}
                {formatCurrency(grossMarginDH)}
              </p>
            </div>

            <div className="rounded-xl bg-white/80 dark:bg-[#0B1528]/80 border border-slate-200/70 dark:border-slate-800 p-2.5">
              <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                {t("Taux de marge", "نسبة الهامش")}
              </p>
              <p
                className={cn(
                  "text-sm font-extrabold mt-0.5",
                  isNegativeProfit
                    ? "text-red-600 dark:text-red-400"
                    : "text-emerald-600 dark:text-emerald-400"
                )}
                dir="ltr"
              >
                {formatPercent(marginPercent, false)}
              </p>
            </div>

            <div className="rounded-xl bg-white/80 dark:bg-[#0B1528]/80 border border-slate-200/70 dark:border-slate-800 p-2.5 col-span-2 sm:col-span-1">
              <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                {t("Taux de marque", "نسبة الزيادة")}
              </p>
              <p className="text-sm font-bold text-[#155DFC] mt-0.5" dir="ltr">
                {formatPercent(markupPercent, false)}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
