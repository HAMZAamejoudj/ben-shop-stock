"use client";

import { useState } from "react";
import Image from "next/image";
import { SlidersHorizontal, Loader2, ArrowRight } from "lucide-react";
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
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import type { Product } from "@/types/product";

interface StockAdjustmentModalProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function StockAdjustmentModal({
  product,
  open,
  onOpenChange,
  onSuccess,
}: StockAdjustmentModalProps) {
  const { t } = useLocale();
  const recordAdjustment = useInventoryStore((state) => state.recordAdjustment);
  const [newStock, setNewStock] = useState(product?.quantity ?? 0);
  const [reason, setReason] = useState("Inventaire physique / Régularisation");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!product) return null;

  const currentStock = product.quantity;
  const targetStock = Number(newStock ?? 0);
  const delta = targetStock - currentStock;
  const unitCost = product.purchasePrice || 0;
  const financialImpact = delta * unitCost;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (targetStock < 0) {
      toast.error(
        t("Le stock ajusté ne peut pas être inférieur à zéro.", "الستوك ما يقدرش يكون ناقص على صفر.")
      );
      return;
    }

    if (delta === 0) {
      toast.info(
        t(
          "Le stock renseigné est identique au stock actuel. Aucun ajustement nécessaire.",
          "نفس الرقم اللي كاين — ما خاص حتى تصحيح."
        )
      );
      onOpenChange(false);
      return;
    }

    setIsSubmitting(true);
    const result = recordAdjustment({
      productId: product.id,
      newQuantity: targetStock,
      reason,
      reference: reference.trim() || undefined,
      notes: notes.trim() || undefined,
      user: "Yassine B.",
    });

    setIsSubmitting(false);

    if (result.success) {
      toast.success(
        `Ajustement réussi pour ${product.name} : stock mis à jour de ${currentStock} à ${targetStock} (${delta > 0 ? "+" : ""}${delta}).`,
        { description: "Mouvement d'ajustement enregistré (mode démo)." }
      );
      onOpenChange(false);
      onSuccess?.();
    } else {
      toast.error(result.error || "Une erreur est survenue.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <div className="flex items-center gap-2 text-indigo-600">
              <SlidersHorizontal className="h-5 w-5" />
              <DialogTitle className="text-xl">{t("Ajuster le stock", "صحّح الستوك")}</DialogTitle>
            </div>
            <DialogDescription>
              Alignez le stock informatique sur la réalité constatée en magasin.
            </DialogDescription>
          </DialogHeader>

          <div className="my-4 space-y-4">
            {/* Product recap box */}
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                <Image
                  src={product.images[0] || "/images/products/placeholder.svg"}
                  alt={product.name}
                  fill
                  className="object-contain p-1"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="truncate text-sm font-semibold text-slate-900">
                  {product.name}
                </h4>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>SKU: {product.sku}</span>
                  <span>•</span>
                  <span>
                    {t(
                      `Coût d'achat: ${formatCurrency(unitCost)} HT`,
                      `ثمن الشرا: ${formatCurrency(unitCost)}`
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Impact Calculation Preview */}
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3">
              <div className="grid grid-cols-3 items-center gap-2 text-center">
                <div>
                  <p className="text-xs text-slate-500">Stock théorique</p>
                  <p className="text-lg font-bold text-slate-700">{currentStock}</p>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600">
                    {t("Ajustement", "التصحيح")}
                  </span>
                  <div className="flex items-center gap-1 font-bold text-base text-indigo-700">
                    <ArrowRight className="h-4 w-4" />
                    <span>
                      {delta > 0 ? `+${delta}` : delta < 0 ? `${delta}` : "0"}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Nouveau stock réel</p>
                  <p className="text-lg font-bold text-indigo-900">{targetStock}</p>
                </div>
              </div>

              {delta !== 0 && (
                <div className="mt-3 border-t border-indigo-100 pt-2 flex items-center justify-between text-xs">
                  <span className="text-slate-600">Impact valorisation (HT) :</span>
                  <span
                    className={`font-bold ${
                      financialImpact > 0
                        ? "text-emerald-700"
                        : "text-rose-700"
                    }`}
                  >
                    {financialImpact > 0 ? "+" : ""}
                    {formatCurrency(financialImpact)}
                  </span>
                </div>
              )}
            </div>

            {/* Form Fields */}
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="adjust-quantity" className="text-xs font-semibold">
                    Nouveau stock réel en magasin *
                  </Label>
                  <Input
                    id="adjust-quantity"
                    type="number"
                    min="0"
                    value={newStock}
                    onChange={(e) => setNewStock(parseInt(e.target.value) || 0)}
                    className="h-10 text-base font-semibold"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="adjust-ref" className="text-xs font-semibold">
                    {t("Référence document", "رقم الوثيقة (اختياري)")}
                  </Label>
                  <Input
                    id="adjust-ref"
                    placeholder="Ex: AJU-2025-014"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className="h-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="adjust-reason" className="text-xs font-semibold">
                  Motif de l&apos;ajustement *
                </Label>
                <Select value={reason} onValueChange={setReason}>
                  <SelectTrigger id="adjust-reason" className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Inventaire physique / Régularisation">
                      {t("Inventaire physique / Régularisation", "حسبتها ف المحل")}
                    </SelectItem>
                    <SelectItem value="Erreur de saisie précédente">
                      {t("Erreur de saisie précédente", "غلطة ف الكتابة من قبل")}
                    </SelectItem>
                    <SelectItem value="Casse / Dégradation constatée">
                      {t("Casse / Dégradation constatée", "تهرسات ولا تخسرات")}
                    </SelectItem>
                    <SelectItem value="Retrouvé en rayon">
                      {t("Retrouvé en rayon", "لقيتها ف الرايون")}
                    </SelectItem>
                    <SelectItem value="Déstockage / Mise au rebut">
                      {t("Déstockage / Mise au rebut", "رميتها، ما بقاتش صالحة")}
                    </SelectItem>
                    <SelectItem value="Autre justification">
                      {t("Autre justification", "سبب آخر")}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="adjust-notes" className="text-xs font-semibold">
                  {t("Notes explicatives", "الشرح")}
                </Label>
                <Textarea
                  id="adjust-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t(
                    "Expliquez la cause de cet écart de stock...",
                    "شرح علاش الرقم ماشي هو هذاك..."
                  )}
                  rows={2}
                  className="resize-none text-sm"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              {t("Annuler", "بلاتي")}
            </Button>
            <Button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
              disabled={isSubmitting || targetStock < 0 || delta === 0}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Application...
                </>
              ) : (
                "Appliquer l'ajustement"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
