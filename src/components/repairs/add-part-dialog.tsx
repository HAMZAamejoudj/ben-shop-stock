"use client";

import { useState, useMemo } from "react";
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
import { Badge } from "@/components/ui/badge";
import { useProductsStore } from "@/stores/products-store";
import { useRepairsStore } from "@/stores/repairs-store";
import { formatCurrency } from "@/lib/formatters";
import type { RepairRecord } from "@/types/repairs";
import { toast } from "sonner";
import { Search, Package, Plus, Check } from "lucide-react";
import { useLocale } from "@/lib/i18n";

interface AddPartDialogProps {
  repair: RepairRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddPartDialog({
  repair,
  open,
  onOpenChange,
}: AddPartDialogProps) {
  const { t } = useLocale();
  const products = useProductsStore((state) => state.products);
  const addPart = useRepairsStore((state) => state.addPart);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [customPrice, setCustomPrice] = useState<string>("");

  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return products.slice(0, 8);
    const q = searchQuery.toLowerCase().trim();
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [products, searchQuery]);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId),
    [products, selectedProductId]
  );

  const handleSelectProduct = (productId: string) => {
    setSelectedProductId(productId);
    const prod = products.find((p) => p.id === productId);
    if (prod) {
      setCustomPrice(String(prod.promotionalPrice || prod.salePrice));
      setQuantity(1);
    }
  };

  const handleConfirmAdd = () => {
    if (!repair || !selectedProduct) return;

    if (quantity <= 0) {
      toast.error(
        t(
          "La quantité doit être supérieure à zéro.",
          "العدد خاصو يكون أكبر من صفر."
        )
      );
      return;
    }

    if (quantity > selectedProduct.quantity) {
      toast.error(
        t(
          `Stock insuffisant : seulement ${selectedProduct.quantity} unité(s) disponibles.`,
          `ما عندكش بزاف: غير ${selectedProduct.quantity} وحدة ف الستوك.`
        )
      );
      return;
    }

    const price = parseFloat(customPrice) || selectedProduct.salePrice;
    const result = addPart(repair.id, {
      productId: selectedProduct.id,
      quantity,
      unitPrice: price,
    });

    if (result.success) {
      toast.success(
        t(
          `Pièce prévue "${selectedProduct.name}" ajoutée au dossier (non déduite du stock pour l'instant).`,
          `القطعة "${selectedProduct.name}" تزادت ف الدوسي (ما غاديش تنقص من الستوك دابا).`
        )
      );
      setSelectedProductId(null);
      setSearchQuery("");
      setQuantity(1);
      onOpenChange(false);
    } else {
      toast.error(
        result.error ||
          t("Échec de l'ajout de la pièce.", "ما قدرناش نزيدو القطعة.")
      );
    }
  };

  if (!repair) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <Package className="h-5 w-5 text-blue-600" />
            <span>
              {t(
                "Ajouter une pièce détachée du catalogue",
                "زيد قطعة من الكاطالوݣ"
              )}
            </span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            {t(
              `Sélectionnez un composant en stock pour le dossier ${repair.repairNumber}. La pièce sera marquée "prévue" sans déduction immédiate de stock.`,
              `ختار قطعة من الستوك للدوسي ${repair.repairNumber}. غادي تسجّل كـ "مخطط ليها" بلا ما تنقص من الستوك دابا.`
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2 text-xs">
          {/* Search bar */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder={t(
                "Rechercher composant, SSD, écran, câble, SKU...",
                "قلّب على قطعة: SSD، إيكران، كابل، الكود…"
              )}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-xs border-slate-200"
            />
          </div>

          {/* Product list */}
          <div className="border border-slate-200 rounded-xl overflow-hidden max-h-52 overflow-y-auto divide-y divide-slate-100 bg-white">
            {filteredProducts.length === 0 ? (
              <div className="py-8 text-center text-slate-400">
                {t(
                  "Aucun produit trouvé dans le catalogue.",
                  "ما لقينا حتى قطعة ف الكاطالوݣ."
                )}
              </div>
            ) : (
              filteredProducts.map((p) => {
                const isSelected = selectedProductId === p.id;
                const inStock = p.quantity > 0;

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => inStock && handleSelectProduct(p.id)}
                    disabled={!inStock}
                    className={`w-full flex items-center justify-between p-2.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-blue-50/80 font-medium"
                        : inStock
                        ? "hover:bg-slate-50"
                        : "opacity-40 cursor-not-allowed bg-slate-50/40"
                    }`}
                  >
                    <div className="min-w-0 flex-1 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-900 truncate">
                          {p.name}
                        </span>
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        SKU: {p.sku} • {p.category}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-bold text-slate-900 font-mono">
                        {formatCurrency(p.promotionalPrice || p.salePrice)}
                      </div>
                      <Badge
                        variant="outline"
                        className={`text-[10px] py-0 px-1.5 font-mono ${
                          inStock
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }`}
                      >
                        Stock: {p.quantity}
                      </Badge>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Selected Product Quantity & Price Adjust */}
          {selectedProduct && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">
                    {selectedProduct.name}
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono">
                    {t(
                      `Stock magasin disponible : ${selectedProduct.quantity} unité(s)`,
                      `الستوك المتوفر ف المحل: ${selectedProduct.quantity} وحدة`
                    )}
                  </span>
                </div>
                <Badge className="bg-blue-600 text-white text-[10px]">
                  {t("Sélectionné", "مختارة")}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1 border-t border-slate-200">
                <div>
                  <Label className="text-[11px] text-slate-600 font-semibold">
                    {t("Quantité à affecter :", "شحال من وحدة:")}
                  </Label>
                  <Input
                    type="number"
                    min={1}
                    max={selectedProduct.quantity}
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                    className="h-8 text-xs font-mono bg-white mt-1"
                  />
                </div>

                <div>
                  <Label className="text-[11px] text-slate-600 font-semibold">
                    {t(
                      "Prix facturé au client (TTC en DH) :",
                      "بشحال غادي تبيعها ليه (DH):"
                    )}
                  </Label>
                  <Input
                    type="number"
                    min={0}
                    value={customPrice}
                    onChange={(e) => setCustomPrice(e.target.value)}
                    className="h-8 text-xs font-mono bg-white mt-1"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="text-xs h-9"
          >
            {t("Annuler", "خرج")}
          </Button>
          <Button
            type="button"
            onClick={handleConfirmAdd}
            disabled={!selectedProduct}
            className="text-xs h-9 bg-blue-600 hover:bg-blue-700 text-white gap-1.5"
          >
            <Plus className="h-4 w-4" />
            {t("Ajouter au dossier (Pièce prévue)", "زيدها ف الدوسي")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
