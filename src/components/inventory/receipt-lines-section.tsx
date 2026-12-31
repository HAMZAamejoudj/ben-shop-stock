"use client";

import Image from "next/image";
import { ArrowDownToLine, Plus, Trash2, Barcode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import type { StockReceptionLine } from "@/types/inventory";
import type { Product } from "@/types/product";

interface ReceiptLinesSectionProps {
  lines: StockReceptionLine[];
  products: Product[];
  totalUnits: number;
  selectedProductIdToAdd: string;
  onSelectProductToAdd: (id: string) => void;
  onAddLine: () => void;
  onRemoveLine: (id: string) => void;
  onUpdateQuantity: (id: string, qty: number) => void;
  onUpdateUnitCost: (id: string, cost: number) => void;
  onOpenSerialDialog: (lineId: string) => void;
}

export function ReceiptLinesSection({
  lines,
  products,
  totalUnits,
  selectedProductIdToAdd,
  onSelectProductToAdd,
  onAddLine,
  onRemoveLine,
  onUpdateQuantity,
  onUpdateUnitCost,
  onOpenSerialDialog,
}: ReceiptLinesSectionProps) {
  const { t } = useLocale();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <ArrowDownToLine className="h-4 w-4 text-emerald-600" />
          <h3 className="font-semibold text-slate-900 text-sm">
            {t(
              `2. Articles reçus (${lines.length} ligne${lines.length > 1 ? "s" : ""})`,
              `2. السلعة اللي وصلات (${lines.length})`
            )}
          </h3>
        </div>
        <span className="text-xs text-slate-500 font-medium">
          {totalUnits} {t("unités au total", "وحدة ف المجموع")}
        </span>
      </div>

      {/* Add Product Line Bar */}
      <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-2 border border-slate-200">
        <div className="flex-1 min-w-0">
          <SearchableSelect
            value={selectedProductIdToAdd}
            onValueChange={onSelectProductToAdd}
            placeholder={t("Ajouter un produit du catalogue...", "ختار سلعة من الكاطالوݣ...")}
            searchPlaceholder={t("Chercher par nom, SKU, marque...", "قلّب بالسمية، الكود، الماركة...")}
            emptyText={t("Aucun article trouvé", "ما لقينا حتى سلعة")}
            options={products.map((p) => ({
              value: p.id,
              label: p.name,
              subLabel: `${p.sku} • ${t("Stock actuel", "الستوك الحالي")}: ${p.quantity}`,
              keywords: `${p.sku} ${p.barcode} ${p.brand} ${p.category}`,
            }))}
          />
        </div>
        <Button
          type="button"
          onClick={onAddLine}
          disabled={!selectedProductIdToAdd}
          className="h-10 bg-[#155DFC] hover:bg-blue-700 text-white gap-1.5 shrink-0"
        >
          <Plus className="h-4 w-4" />
          {t("Ajouter", "زيد")}
        </Button>
      </div>

      {/* Lines list */}
      <div className="space-y-3">
        {lines.map((line, index) => {
          const product = products.find((p) => p.id === line.productId);
          const isSerial = line.trackingMode === "serial";
          const serialsCount = line.serials ? line.serials.length : 0;
          const isSerialComplete = isSerial && serialsCount === line.quantity;

          return (
            <div
              key={line.id}
              className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3 transition-colors hover:border-slate-300"
            >
              {/* Line header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                    {index + 1}
                  </span>
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded border border-slate-200 bg-slate-50 p-1">
                    <Image
                      src={product?.images[0] || "/images/products/placeholder.svg"}
                      alt={line.productName}
                      fill
                      className="object-contain"
                    />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 line-clamp-1">
                      {line.productName}
                    </h4>
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                      <span>SKU: {line.sku}</span>
                      <span>•</span>
                      <span>
                        {t("Stock actuel :", "باقي ف الستوك:")} {product?.quantity ?? 0}
                      </span>
                    </div>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => onRemoveLine(line.id)}
                  className="h-8 w-8 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              {/* Line values grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-slate-100 pt-2.5">
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-slate-500">
                    {t("Quantité reçue *", "شحال وصل ⭐")}
                  </Label>
                  <Input
                    type="number"
                    min="1"
                    value={line.quantity}
                    onChange={(e) =>
                      onUpdateQuantity(line.id, parseInt(e.target.value) || 1)
                    }
                    className="h-9 font-semibold text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-slate-500">
                    {t("Prix d'achat HT (DH) *", "ثمن الوحدة (DH) ⭐")}
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={line.unitCost}
                    onChange={(e) =>
                      onUpdateUnitCost(line.id, parseFloat(e.target.value) || 0)
                    }
                    className="h-9 font-mono text-sm"
                  />
                </div>

                <div className="space-y-1 flex flex-col justify-end">
                  <Label className="text-[11px] font-semibold text-slate-500">
                    {t("Total ligne (HT)", "مجموع السطر")}
                  </Label>
                  <div className="h-9 flex items-center justify-end px-3 rounded-md bg-slate-50 border border-slate-200 font-bold text-sm text-slate-900">
                    {formatCurrency(line.totalCost)}
                  </div>
                </div>
              </div>

              {/* Serial number trigger if serial-tracked */}
              {isSerial && (
                <div className="flex items-center justify-between rounded-lg bg-blue-50/70 border border-blue-200/70 p-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <Barcode className="h-4 w-4 text-blue-600" />
                    <span className="font-medium text-blue-900">
                      Traçabilité unitaire requise :
                    </span>
                    <Badge
                      className={
                        isSerialComplete
                          ? "bg-emerald-100 text-emerald-800 border-emerald-300 font-semibold"
                          : "bg-amber-100 text-amber-800 border-amber-300 font-semibold"
                      }
                    >
                      {serialsCount} / {line.quantity} numéros saisis
                    </Badge>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onOpenSerialDialog(line.id)}
                    className="h-7 text-xs bg-white text-blue-700 border-blue-300 hover:bg-blue-50"
                  >
                    {isSerialComplete
                      ? t("Modifier les numéros", "بدّل الرقام")
                      : t("Saisir les numéros de série", "كتب رقام السيري")}
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
