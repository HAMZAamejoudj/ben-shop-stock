"use client";

import { useState } from "react";
import { Tag, Percent, Coins } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePosStore } from "@/stores/pos-store";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import type { CartItem } from "@/types/sales";

interface ItemDiscountDialogProps {
  item: CartItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ItemDiscountDialog({
  item,
  open,
  onOpenChange,
}: ItemDiscountDialogProps) {
  const { t } = useLocale();
  const setItemDiscount = usePosStore((state) => state.setItemDiscount);

  const [type, setType] = useState<"percentage" | "fixed">("percentage");
  const [value, setValue] = useState<number>(10);

  if (!item) return null;

  const lineBaseTTC = item.unitPrice * item.quantity;
  const calculatedDiscountAmount =
    type === "percentage"
      ? (lineBaseTTC * Math.min(100, Math.max(0, value))) / 100
      : Math.min(lineBaseTTC, Math.max(0, value));

  const finalLinePrice = Math.max(0, lineBaseTTC - calculatedDiscountAmount);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (value <= 0) {
      setItemDiscount(item.id, undefined);
    } else {
      setItemDiscount(item.id, {
        type,
        value,
      });
    }
    onOpenChange(false);
  };

  const handleRemoveDiscount = () => {
    setItemDiscount(item.id, undefined);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <form onSubmit={handleApply}>
          <DialogHeader>
            <div className="flex items-center gap-2 text-blue-600">
              <Tag className="h-5 w-5" />
              <DialogTitle className="text-base">{t("Remise sur la ligne", "ريميز على هاد السلعة")}</DialogTitle>
            </div>
            <DialogDescription className="text-xs truncate">
              {item.name} ({item.quantity} × {formatCurrency(item.unitPrice)})
            </DialogDescription>
          </DialogHeader>

          <div className="my-4 space-y-3">
            {/* Discount type toggle */}
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  setType("percentage");
                  setValue(10);
                }}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md font-medium transition-colors ${
                  type === "percentage"
                    ? "bg-white text-slate-900 shadow-xs font-semibold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Percent className="h-3.5 w-3.5" />
                <span>{t("Pourcentage (%)", "بالمية (%)")}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setType("fixed");
                  setValue(50);
                }}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md font-medium transition-colors ${
                  type === "fixed"
                    ? "bg-white text-slate-900 shadow-xs font-semibold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Coins className="h-3.5 w-3.5" />
                <span>{t("Montant fixe (DH)", "مبلغ ثابت (DH)")}</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">
                {type === "percentage"
                  ? t("Pourcentage de remise", "شحال بالمية")
                  : t("Montant de la remise (DH)", "شحال ديال الفلوس (DH)")}
              </Label>
              <Input
                type="number"
                min="0"
                max={type === "percentage" ? 100 : lineBaseTTC}
                step={type === "percentage" ? "1" : "5"}
                value={value}
                onChange={(e) => setValue(parseFloat(e.target.value) || 0)}
                className="h-10 text-base font-bold font-mono"
                autoFocus
              />
            </div>

            {/* Preview Box */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
              <div className="flex justify-between text-slate-500">
                <span>{t("Prix de base TTC :", "الثمن الأصلي:")}</span>
                <span>{formatCurrency(lineBaseTTC)}</span>
              </div>
              <div className="flex justify-between text-rose-600 font-medium">
                <span>{t("Remise déduite :", "الريميز:")}</span>
                <span>- {formatCurrency(calculatedDiscountAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-1 font-bold text-slate-900">
                <span>{t("Nouveau total ligne :", "الثمن الجديد:")}</span>
                <span className="text-emerald-600">{formatCurrency(finalLinePrice)}</span>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            {item.discount && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleRemoveDiscount}
                className="text-xs text-rose-600 hover:bg-rose-50"
              >
                {t("Supprimer remise", "حيّد الريميز")}
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              {t("Annuler", "خرج")}
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-[#155DFC] hover:bg-blue-700 text-white"
            >
              {t("Appliquer", "طبّق")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
