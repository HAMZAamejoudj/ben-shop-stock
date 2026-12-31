"use client";

import Image from "next/image";
import { Plus, Minus, X, Tag, Barcode, Pencil } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import type { CartItem } from "@/types/sales";
import type { SerialUnit } from "@/types/inventory";

interface PosCartItemRowProps {
  item: CartItem;
  serialUnits: SerialUnit[];
  editingPriceId: string | null;
  editingPriceValue: string;
  onStartPriceEdit: (itemId: string, currentPrice: number) => void;
  onPriceValueChange: (val: string) => void;
  onCommitPriceEdit: (itemId: string) => void;
  onCancelPriceEdit: () => void;
  onUpdateQuantity: (itemId: string, newQty: number) => void;
  onSetSerial: (itemId: string, serial: string) => void;
  onRemoveItem: (itemId: string) => void;
  onOpenDiscount: (item: CartItem) => void;
}

export function PosCartItemRow({
  item,
  serialUnits,
  editingPriceId,
  editingPriceValue,
  onStartPriceEdit,
  onPriceValueChange,
  onCommitPriceEdit,
  onCancelPriceEdit,
  onUpdateQuantity,
  onSetSerial,
  onRemoveItem,
  onOpenDiscount,
}: PosCartItemRowProps) {
  const { t } = useLocale();
  const hasDiscount = Boolean(item.discount && item.discount.value > 0);
  const isSerial = item.trackingMode === "serial";

  const availableSerials = serialUnits.filter(
    (u) => u.productId === item.productId && u.status === "in_stock"
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-2.5 space-y-2 transition-all hover:border-slate-300 shadow-2xs">
      {/* Item Top: Photo, Name, Price, Remove */}
      <div className="flex items-start gap-2.5">
        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-1">
          <Image src={item.image} alt={item.name} fill className="object-contain" />
        </div>

        <div className="min-w-0 flex-1">
          <h4
            dir="auto"
            className="text-xs font-semibold text-slate-900 line-clamp-1 leading-snug"
          >
            {item.name}
          </h4>
          <p className="text-[10px] font-mono text-slate-400 mt-0.5">
            {t("Réf. :", "الكود:")} {item.sku}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onRemoveItem(item.id)}
          className="text-slate-400 hover:text-rose-600 transition-colors p-1"
          title={t("Supprimer cette ligne", "حيّد هاد السطر")}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Optional Serial Picker if Serialized Device has registered serials */}
      {isSerial && availableSerials.length > 0 && (
        <div className="rounded-lg bg-blue-50/60 border border-blue-200/80 p-2 text-xs space-y-1">
          <div className="flex items-center justify-between text-[11px] font-semibold text-blue-900">
            <span className="flex items-center gap-1">
              <Barcode className="h-3 w-3 text-blue-600" />
              {t("Numéro de série / IMEI :", "رقم السيري / IMEI:")}
            </span>
            <span className="text-[10px] text-blue-600 font-normal">
              {t(
                `(${availableSerials.length} dispo.)`,
                `(كاين ${availableSerials.length})`
              )}
            </span>
          </div>

          <Select
            value={item.selectedSerial || ""}
            onValueChange={(sn) => onSetSerial(item.id, sn)}
          >
            <SelectTrigger className="h-7 text-xs bg-white border-blue-200 font-mono">
              <SelectValue
                placeholder={t("Choisir l'IMEI / S/N...", "ختار IMEI / S/N…")}
              />
            </SelectTrigger>
            <SelectContent>
              {availableSerials.map((u) => (
                <SelectItem
                  key={u.serialNumber}
                  value={u.serialNumber}
                  className="font-mono text-xs"
                >
                  {u.serialNumber} ({u.location})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Item Bottom: Quantity Controls, Discount, Total Price */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 text-xs">
        <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
            className="px-2 py-1 text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
            title={t("Diminuer", "نقّص")}
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="px-2 font-mono font-bold text-slate-800 text-xs min-w-5 text-center">
            {item.quantity}
          </span>
          <button
            type="button"
            onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
            disabled={isSerial || item.quantity >= item.availableStock}
            className="px-2 py-1 text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer disabled:opacity-40"
            title={t("Augmenter", "زيد")}
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>

        <div>
          {hasDiscount ? (
            <button
              type="button"
              onClick={() => onOpenDiscount(item)}
              className="inline-flex items-center gap-1 rounded bg-rose-50 border border-rose-200 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 hover:bg-rose-100 transition-colors"
            >
              <Tag className="h-2.5 w-2.5" />
              <span>
                {item.discount?.type === "percentage"
                  ? `-${item.discount.value}%`
                  : `-${item.discount?.value} DH`}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenDiscount(item)}
              className="text-[11px] text-slate-400 hover:text-blue-600 transition-colors"
            >
              {t("+ Remise", "+ ريميز")}
            </button>
          )}
        </div>

        <div className="text-right">
          {editingPriceId === item.id ? (
            <div className="flex items-center gap-1 justify-end">
              <Input
                type="number"
                min="0"
                step="0.01"
                autoFocus
                value={editingPriceValue}
                onChange={(e) => onPriceValueChange(e.target.value)}
                onBlur={() => onCommitPriceEdit(item.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    onCommitPriceEdit(item.id);
                  } else if (e.key === "Escape") {
                    onCancelPriceEdit();
                  }
                }}
                className="h-7 w-24 text-right text-xs font-bold tabular-nums px-2 bg-white border-blue-400"
              />
              <span className="text-[11px] font-semibold text-slate-500">DH</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onStartPriceEdit(item.id, item.unitPrice)}
              title={t(
                "Cliquer pour modifier le prix unitaire",
                "كليكي باش تبدّل الثمن"
              )}
              className="group/price inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 hover:bg-emerald-50 transition-colors cursor-pointer"
            >
              <Pencil className="h-3 w-3 text-slate-300 group-hover/price:text-emerald-600 transition-colors" />
              <span className="whitespace-nowrap font-bold text-sm tabular-nums text-emerald-600">
                {formatCurrency(item.totalTTC)}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
