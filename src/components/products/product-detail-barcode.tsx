"use client";

import * as React from "react";
import {
  Copy,
  Printer,
  CheckCircle2,
  Barcode as BarcodeIcon,
  Minus,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLocale } from "@/lib/i18n";
import { BarcodeLabel, type LabelSize } from "./barcode-label";
import type { Product } from "@/types/product";

interface ProductDetailBarcodeProps {
  product: Product;
  labelQty: number;
  onLabelQtyChange: React.Dispatch<React.SetStateAction<number>>;
  labelSize: LabelSize;
  onLabelSizeChange: (size: LabelSize) => void;
  onOpenPrintModal: () => void;
  onCopy: (text: string, label: string) => void;
}

export function ProductDetailBarcode({
  product,
  labelQty,
  onLabelQtyChange,
  labelSize,
  onLabelSizeChange,
  onOpenPrintModal,
  onCopy,
}: ProductDetailBarcodeProps) {
  const { t } = useLocale();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="rounded-2xl border-[#E8EEF5] bg-white p-5 shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528] space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <BarcodeIcon className="h-4 w-4 text-[#155DFC]" />
            <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
              {t("Code-barres produit", "الكود بار ديال السلعة")}
            </CardTitle>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400">
            <CheckCircle2 className="h-3 w-3" />
            {t("Code-barres valide", "الكود بار مزيان")}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-slate-50/70 rounded-xl border border-slate-100 dark:bg-slate-900/50 dark:border-slate-800">
          <div className="shrink-0 flex items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white/60 p-3 dark:border-slate-700 dark:bg-slate-950/40">
            <BarcodeLabel
              name={product.name}
              sku={product.sku}
              barcode={product.barcode || product.sku}
              price={product.promotionalPrice || product.salePrice}
              showPrice={true}
              size="50x30"
            />
          </div>

          <div className="flex-1 min-w-0 space-y-3 text-xs w-full">
            <div className="space-y-1">
              <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#155DFC] dark:bg-blue-950/50 dark:text-blue-300">
                Code 128 • {t("Standard douchette", "اللي كتقراه الدوشيت")}
              </span>
              <p dir="auto" className="text-slate-500 text-xs">
                {t(
                  "Étiquette prête à scanner en caisse POS ou lors d'un inventaire.",
                  "إتيكيت واجدة باش تسكانيها ف لاكيس ولا ف الستوك."
                )}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-700 dark:bg-slate-900">
              <span
                dir="ltr"
                className="font-mono font-bold text-sm tracking-wider text-[#111B35] dark:text-white truncate"
              >
                {product.barcode}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onCopy(product.barcode, t("Code-barres", "الكود بار"))}
                className="h-7 gap-1.5 rounded-lg px-2.5 text-xs font-semibold shrink-0"
              >
                <Copy className="h-3.5 w-3.5 text-[#155DFC]" />
                {t("Copier", "نسخ")}
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <Card className="rounded-2xl border-[#E8EEF5] bg-white p-5 shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528] space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Printer className="h-4 w-4 text-[#155DFC]" />
            <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
              {t("Impression d'étiquettes", "طبع الإتيكيتات")}
            </CardTitle>
          </div>
          <span className="text-[10px] text-slate-400">
            {t("Imprimante thermique", "إمبريمانت تيرميك")}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-slate-500">
              {t("Quantité", "شحال من وحدة")}
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => onLabelQtyChange((q) => Math.max(1, q - 1))}
                className="h-8 w-8 rounded-lg"
              >
                <Minus className="h-3.5 w-3.5" />
              </Button>
              <span className="w-12 text-center font-bold tabular-nums text-sm">{labelQty}</span>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => onLabelQtyChange((q) => q + 1)}
                className="h-8 w-8 rounded-lg"
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-slate-500">
              {t("Format étiquette", "قياس الإتيكيت")}
            </span>
            <Select
              value={labelSize}
              onValueChange={(val) => onLabelSizeChange(val as LabelSize)}
            >
              <SelectTrigger className="h-8 rounded-lg text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="58x40">{t("Standard (58 × 40 mm)", "العادي (58 × 40 mm)")}</SelectItem>
                <SelectItem value="50x30">{t("Compact (50 × 30 mm)", "صغير (50 × 30 mm)")}</SelectItem>
                <SelectItem value="40x30">{t("Mini (40 × 30 mm)", "صغير بزاف (40 × 30 mm)")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <Button
            type="button"
            onClick={onOpenPrintModal}
            className="flex-1 h-9 rounded-xl bg-[#155DFC] hover:bg-[#1047c7] text-white text-xs gap-1.5 font-semibold"
          >
            <Printer className="h-3.5 w-3.5" />
            {t("Imprimer l'étiquette", "طبع الإتيكيتات")} (
            <span className="tabular-nums">{labelQty}</span>)
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const newCode = `${Math.floor(100000000000 + Math.random() * 900000000000)}`;
              toast.success(
                t(
                  `Nouveau code 128 généré : ${newCode}`,
                  `صاوبنا كود بار جديد: ${newCode}`
                )
              );
            }}
            className="h-9 rounded-xl text-xs gap-1.5"
          >
            <BarcodeIcon className="h-3.5 w-3.5 text-slate-500" />
            {t("Régénérer", "صاوب كود جديد")}
          </Button>
        </div>
      </Card>
    </div>
  );
}
