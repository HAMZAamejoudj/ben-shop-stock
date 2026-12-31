"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { PlusCircle, Loader2 } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useInventoryStore } from "@/stores/inventory-store";
import { useLocale } from "@/lib/i18n";
import { formatCurrency } from "@/lib/formatters";
import {
  computeWeightedAverageCost,
  resolveUpdatedPurchasePrice,
  type CostUpdateStrategy,
} from "@/lib/pricing";
import { QuickEntryCostPreview } from "./quick-entry-cost-preview";
import type { Product } from "@/types/product";

interface QuickEntryModalProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function QuickEntryModal({
  product,
  open,
  onOpenChange,
  onSuccess,
}: QuickEntryModalProps) {
  const { t } = useLocale();
  const recordMovement = useInventoryStore((state) => state.recordMovement);
  const [quantity, setQuantity] = useState(1);
  const [unitCost, setUnitCost] = useState<string>(
    product ? String(product.purchasePrice || 0) : "0"
  );
  const [costStrategy, setCostStrategy] = useState<CostUpdateStrategy>("cump");
  const [reason, setReason] = useState("Réception marchandise ponctuelle");
  const [location, setLocation] = useState(product?.location || t("Magasin Principal", "المحل الكبير"));
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (product && open) {
      setUnitCost(String(product.purchasePrice || 0));
      setCostStrategy("cump");
      setLocation(product.location || t("Magasin Principal", "المحل الكبير"));
    }
  }, [product, open]);

  if (!product) return null;

  const currentStock = product.quantity;
  const qtyNum = Math.max(0, Number(quantity || 0));
  const newStock = currentStock + qtyNum;
  const oldPurchasePrice = product.purchasePrice || 0;
  const parsedUnitCost = Math.max(0, Number(unitCost) || 0);
  const hasPriceChange =
    unitCost.trim() !== "" && Math.abs(parsedUnitCost - oldPurchasePrice) > 0.009;
  const cumpPreview = computeWeightedAverageCost(
    currentStock,
    oldPurchasePrice,
    qtyNum,
    parsedUnitCost
  );
  const resultingPurchasePrice = hasPriceChange
    ? resolveUpdatedPurchasePrice(
        currentStock,
        oldPurchasePrice,
        qtyNum,
        parsedUnitCost,
        costStrategy
      )
    : oldPurchasePrice;
  const resultingMargin = product.salePrice - resultingPurchasePrice;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0) {
      toast.error(
        t("La quantité ajoutée doit être supérieure à zéro.", "الكمية خاصها تكون كثر من صفر.")
      );
      return;
    }

    setIsSubmitting(true);
    const result = recordMovement({
      productId: product.id,
      type: "MANUAL_IN",
      typeLabel: t("Entrée manuelle", "زدتيها بيدك"),
      quantityDelta: Number(quantity),
      unitCost: parsedUnitCost,
      costStrategy,
      reason,
      reference: reference || `ENT-${Date.now().toString().slice(-4)}`,
      location: location || product.location,
      notes: notes.trim() || undefined,
      user: "Yassine B.",
    });

    setIsSubmitting(false);

    if (result.success) {
      const priceNote = hasPriceChange
        ? t(
            ` Nouveau coût unitaire : ${formatCurrency(resultingPurchasePrice)}.`,
            ` ثمن التكلفة الجديد: ${formatCurrency(resultingPurchasePrice)}.`
          )
        : "";
      toast.success(
        t(
          `Entrée de +${quantity} unité(s) enregistrée pour ${product.name}. Nouveau stock: ${newStock}.${priceNote}`,
          `زدنا ${quantity} ف "${product.name}". دابا عندك ${newStock}.${priceNote}`
        ),
        {
          description: t(
            "Mouvement consigné dans l'historique (mode démo).",
            "تسجلات ف الستوك وف جورنال الحركات."
          ),
        }
      );
      onOpenChange(false);
      setQuantity(1);
      setNotes("");
      setReference("");
      onSuccess?.();
    } else {
      toast.error(result.error || t("Une erreur est survenue.", "وقع شي مشكل."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader className="text-left space-y-1">
            <div className="flex items-center gap-2 text-emerald-600">
              <PlusCircle className="h-5 w-5 shrink-0" />
              <DialogTitle className="text-lg font-bold text-slate-900">
                {t("Entrée rapide de stock", "زيد سلعة ف الستوك")}
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-slate-500">
              {t(
                "Ajoutez des unités au stock magasin avec traçabilité immédiate.",
                "زيد وحدات ف الستوك. كل زيادة كتتسجل باش تعرف منين جات."
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Product recap box */}
            <div className="flex items-center gap-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-50/80 p-3">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                <Image
                  src={product.images[0] || "/images/products/legion-y540.jpg"}
                  alt={product.name}
                  fill
                  className="object-contain p-1"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900">
                  {product.name}
                </h4>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                  <span className="font-mono">SKU: {product.sku}</span>
                  <span className="text-slate-300">•</span>
                  <span className="font-mono">{product.barcode}</span>
                </div>
              </div>
            </div>

            {/* Calculation Card */}
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-emerald-50/70 border border-emerald-200/60 p-3 text-center">
              <div>
                <p className="text-xs text-slate-500">{t("Stock actuel", "الستوك الحالي")}</p>
                <p className="text-lg font-bold tabular-nums text-slate-800">{currentStock}</p>
              </div>
              <div>
                <p className="text-xs text-emerald-700 font-medium">{t("Ajout", "الزيادة")}</p>
                <p className="text-lg font-bold tabular-nums text-emerald-600">+{Number(quantity || 0)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">{t("Nouveau stock", "الستوك الجديد")}</p>
                <p className="text-lg font-bold tabular-nums text-slate-900">{newStock}</p>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="entry-quantity" className="text-xs font-semibold text-slate-700">
                    {t("Quantité à ajouter", "شحال باغي تزيد")}{" "}
                    <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    id="entry-quantity"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 0))}
                    className="h-10 text-base font-semibold tabular-nums"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="entry-cost" className="text-xs font-semibold text-slate-700">
                    {t("Prix d'achat (DH)", "ثمن الشرا (DH)")}
                  </Label>
                  <Input
                    id="entry-cost"
                    type="number"
                    min="0"
                    step="0.01"
                    value={unitCost}
                    onChange={(e) => setUnitCost(e.target.value)}
                    className="h-10 text-base font-semibold tabular-nums"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="entry-ref" className="text-xs font-semibold text-slate-700">
                    {t("Référence bon", "رقم البون")}
                  </Label>
                  <Input
                    id="entry-ref"
                    placeholder="BL-2025-089"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className="h-10 font-mono text-sm"
                  />
                </div>
              </div>

              {hasPriceChange && (
                <QuickEntryCostPreview
                  currentStock={currentStock}
                  oldPurchasePrice={oldPurchasePrice}
                  qtyNum={qtyNum}
                  parsedUnitCost={parsedUnitCost}
                  cumpPreview={cumpPreview}
                  salePrice={product.salePrice}
                  resultingMargin={resultingMargin}
                  costStrategy={costStrategy}
                  onChangeStrategy={setCostStrategy}
                />
              )}

              <div className="space-y-1.5">
                <Label htmlFor="entry-reason" className="text-xs font-semibold text-slate-700">
                  {t("Motif de l'entrée", "علاش كتزيدها")}{" "}
                  <span className="text-rose-500">*</span>
                </Label>
                <Select value={reason} onValueChange={setReason}>
                  <SelectTrigger id="entry-reason" className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Réception marchandise ponctuelle">
                      {t("Réception marchandise ponctuelle", "سلعة وصلات من الفورنيسور")}
                    </SelectItem>
                    <SelectItem value="Retour client">
                      {t("Retour client / Échange", "كليان رجّعها ولا بدّلها")}
                    </SelectItem>
                    <SelectItem value="Correction suite à comptage">
                      {t("Correction suite à comptage", "تصحيح من بعد الحسبان")}
                    </SelectItem>
                    <SelectItem value="Transfert depuis autre dépôt">
                      {t("Transfert depuis autre dépôt", "جات من محل آخر")}
                    </SelectItem>
                    <SelectItem value="Autre entrée manuelle">
                      {t("Autre entrée manuelle", "سبب آخر")}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="entry-location" className="text-xs font-semibold">
                  {t("Emplacement de stockage", "فين غادي تحطها")}
                </Label>
                <Input
                  id="entry-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={t("Ex: Rayon PC-02 / Vitrine A", "مثلا: رايون PC-02 / الفيترين A")}
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="entry-notes" className="text-xs font-semibold text-slate-700">
                  {t("Commentaire / Justification", "شي ملاحظة (اختياري)")}
                </Label>
                <Textarea
                  id="entry-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t("Précisions sur cette entrée (facultatif)", "كتب شي ملاحظة على هاد الزيادة")}
                  rows={2}
                  className="resize-none text-sm"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="rounded-xl"
            >
              {t("Annuler", "بلاتي")}
            </Button>
            <Button
              type="submit"
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("Enregistrement...", "كيتسجل...")}
                </>
              ) : (
                t("Confirmer l'entrée", "زيدها ف الستوك")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
