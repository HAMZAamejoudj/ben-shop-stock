"use client";

import * as React from "react";
import { Save } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  grossMarginDH: number;
  marginPercent: number;
  availability: "in_stock" | "on_order";
  onAvailabilityChange: (val: "in_stock" | "on_order") => void;
  warranty: string;
  onWarrantyChange: (val: string) => void;
  supplier: string;
  onSupplierChange: (val: string) => void;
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
  grossMarginDH,
  marginPercent,
  availability,
  onAvailabilityChange,
  warranty,
  onWarrantyChange,
  supplier,
  onSupplierChange,
}: ProductFormPricingProps) {
  const { t } = useLocale();

  return (
    <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
      <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Save className="h-4 w-4 text-emerald-600" />
          <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
            {t("Prix & commerce", "الأثمنة والربح")}
          </CardTitle>
        </div>
      </CardHeader>

      <CardContent className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="price-buy">
              {t("Prix d'achat (HT)", "بشحال شريتيها")}{" "}
              <span className="text-red-500">{t("*", "⭐")}</span>
            </Label>
            <div className="relative">
              <Input
                id="price-buy"
                type="number"
                step="1"
                min={0}
                value={purchasePrice}
                onChange={(e) =>
                  onPurchasePriceChange(Math.max(0, parseFloat(e.target.value) || 0))
                }
                dir="ltr"
                className="rounded-xl pr-10 text-left font-bold"
              />
              <span className="absolute right-3 top-2 text-xs font-semibold text-slate-400">
                DH
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="price-sale">
              {t("Prix de vente (TTC)", "بشحال كتبيعها")}{" "}
              <span className="text-red-500">{t("*", "⭐")}</span>
            </Label>
            <div className="relative">
              <Input
                id="price-sale"
                type="number"
                step="1"
                min={0}
                value={salePrice}
                onChange={(e) =>
                  onSalePriceChange(Math.max(0, parseFloat(e.target.value) || 0))
                }
                dir="ltr"
                className="rounded-xl pr-10 text-left font-bold text-[#155DFC]"
              />
              <span className="absolute right-3 top-2 text-xs font-semibold text-[#155DFC]">
                DH
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="price-promo">
              {t("Prix promotionnel (TTC)", "ثمن البروومو")}
            </Label>
            <div className="relative">
              <Input
                id="price-promo"
                type="number"
                step="1"
                min={0}
                placeholder={t("Optionnel", "خليها خاوية إلا ما كاينش بروومو")}
                value={promotionalPrice || ""}
                onChange={(e) =>
                  onPromotionalPriceChange(
                    e.target.value ? parseFloat(e.target.value) : undefined
                  )
                }
                dir="ltr"
                className="rounded-xl pr-10 text-left font-bold text-emerald-600"
              />
              <span className="absolute right-3 top-2 text-xs font-semibold text-slate-400">
                DH
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>{t("TVA applicable", "الضريبة (TVA)")}</Label>
            <Select
              value={String(vatRate)}
              onValueChange={(val) => onVatRateChange(parseInt(val))}
            >
              <SelectTrigger className="rounded-xl text-xs font-medium">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="20">{t("20 % (Taux normal)", "20 % (العادية)")}</SelectItem>
                <SelectItem value="14">{t("14 % (Prestations)", "14 % (الخدمات)")}</SelectItem>
                <SelectItem value="10">{t("10 % (Restauration/Hôtel)", "10 % (مخفضة)")}</SelectItem>
                <SelectItem value="0">{t("0 % (Exonéré)", "0 % (معفية)")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Calculated Margin Banner */}
        <div className="rounded-xl bg-emerald-50/80 border border-emerald-200/80 p-3.5 flex items-center justify-between text-xs dark:bg-emerald-950/30 dark:border-emerald-900">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-semibold text-emerald-900 dark:text-emerald-300">
              {t("Marge brute estimée :", "الربح ديالك ف كل وحدة :")}
            </span>
            <span className="font-bold text-emerald-700 dark:text-emerald-400">
              {formatPercent(marginPercent, false)} ({formatCurrency(grossMarginDH)})
            </span>
          </div>
          <span className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80 hidden sm:inline">
            {t(
              `Calculée sur base HT : ${formatCurrency(salePriceHT)}`,
              `محسوب على ثمن البيع بلا ضريبة: ${formatCurrency(salePriceHT)}`
            )}
          </span>
        </div>

        {/* Warranty & Supplier */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="space-y-1.5">
            <Label>{t("Disponibilité", "واش كاينة؟")}</Label>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onAvailabilityChange("in_stock")}
                className={cn(
                  "flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all",
                  availability === "in_stock"
                    ? "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800"
                )}
              >
                {t("En stock", "كاينة ف المحل")}
              </button>
              <button
                type="button"
                onClick={() => onAvailabilityChange("on_order")}
                className={cn(
                  "flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all",
                  availability === "on_order"
                    ? "bg-blue-50 border-blue-300 text-[#155DFC] dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800"
                )}
              >
                {t("Sur commande", "كنجيبها بالكوموند")}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="warranty">{t("Garantie magasin", "الݣارونتي ديال المحل")}</Label>
            <Select value={warranty} onValueChange={onWarrantyChange}>
              <SelectTrigger className="rounded-xl text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="24 mois">{t("24 mois (Constructeur)", "24 شهر (ديال الشركة)")}</SelectItem>
                <SelectItem value="12 mois">{t("12 mois (Standard)", "12 شهر (العادية)")}</SelectItem>
                <SelectItem value="6 mois">{t("6 mois (Reconditionné)", "6 شهور (مصلحة)")}</SelectItem>
                <SelectItem value="3 mois">{t("3 mois (Occasion)", "3 شهور (مستعملة)")}</SelectItem>
                <SelectItem value="Sans garantie">{t("Sans garantie", "بلا ݣارونتي")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="supplier">{t("Fournisseur attitré", "من عند من كتشريها")}</Label>
            <Input
              id="supplier"
              value={supplier}
              onChange={(e) => onSupplierChange(e.target.value)}
              placeholder={t("Disway, Disty, Lenovo Maroc...", "Disway، Disty، Lenovo Maroc...")}
              className="rounded-xl text-xs"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
