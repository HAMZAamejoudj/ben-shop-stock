"use client";

import { useState } from "react";
import Image from "next/image";
import { MinusCircle, AlertCircle, Loader2 } from "lucide-react";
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
import type { Product } from "@/types/product";
import type { ExitReason } from "@/types/inventory";

interface QuickExitModalProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

const EXIT_REASONS: ExitReason[] = [
  "Produit endommagé",
  "Usage interne magasin",
  "Transfert / retrait manuel",
  "Perte / vol",
  "Retour fournisseur",
  "Autre",
];

export function QuickExitModal({
  product,
  open,
  onOpenChange,
  onSuccess,
}: QuickExitModalProps) {
  const recordManualExit = useInventoryStore((state) => state.recordManualExit);
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState<ExitReason>("Transfert / retrait manuel");
  const [location, setLocation] = useState(product?.location || "Magasin Principal");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!product) return null;

  const currentStock = product.quantity;
  const numQuantity = Number(quantity || 0);
  const remainingStock = currentStock - numQuantity;
  const isStockInsufficient = numQuantity > currentStock;
  const isInvalidQuantity = numQuantity <= 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isInvalidQuantity) {
      toast.error("La quantité sortie doit être supérieure à zéro.");
      return;
    }

    if (isStockInsufficient) {
      toast.error(
        `Opération bloquée : le stock disponible (${currentStock}) est insuffisant pour sortir ${numQuantity} unité(s). Le stock ne peut pas être négatif.`
      );
      return;
    }

    setIsSubmitting(true);
    const result = recordManualExit({
      productId: product.id,
      quantity: numQuantity,
      reason,
      location: location || product.location,
      reference: reference.trim() || undefined,
      notes: notes.trim() || undefined,
      user: "Yassine B.",
    });

    setIsSubmitting(false);

    if (result.success) {
      toast.success(
        `Sortie de -${numQuantity} unité(s) enregistrée pour ${product.name}. Stock restant: ${remainingStock}.`,
        { description: "Mouvement consigné dans l'historique (mode démo)." }
      );
      onOpenChange(false);
      setQuantity(1);
      setNotes("");
      setReference("");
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
            <div className="flex items-center gap-2 text-rose-600">
              <MinusCircle className="h-5 w-5" />
              <DialogTitle className="text-xl">Sortie manuelle de stock</DialogTitle>
            </div>
            <DialogDescription>
              Déduisez des articles du stock avec motif obligatoire et contrôle de disponibilité.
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
                  <span>Code-barres: {product.barcode}</span>
                </div>
              </div>
            </div>

            {/* Calculation Card */}
            <div
              className={`grid grid-cols-3 gap-2 rounded-xl border p-3 text-center transition-colors ${
                isStockInsufficient
                  ? "bg-rose-50/70 border-rose-300"
                  : "bg-slate-50 border-slate-200"
              }`}
            >
              <div>
                <p className="text-xs text-slate-500">Stock actuel</p>
                <p className="text-lg font-bold text-slate-800">{currentStock}</p>
              </div>
              <div>
                <p className="text-xs text-rose-600 font-medium">Déduction</p>
                <p className="text-lg font-bold text-rose-600">-{numQuantity}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Stock restant</p>
                <p
                  className={`text-lg font-bold ${
                    isStockInsufficient
                      ? "text-rose-600 underline"
                      : remainingStock === 0
                      ? "text-amber-600"
                      : "text-slate-900"
                  }`}
                >
                  {remainingStock}
                </p>
              </div>
            </div>

            {/* Error banner if insufficient */}
            {isStockInsufficient && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-800 text-xs">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                <div>
                  <p className="font-semibold">Stock insuffisant</p>
                  <p className="text-rose-700">
                    Vous ne pouvez pas sortir plus d&apos;articles que le stock disponible ({currentStock} en magasin). Le stock négatif est strictement interdit.
                  </p>
                </div>
              </div>
            )}

            {/* Form Fields */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="exit-quantity" className="text-xs font-semibold">
                    Quantité à déduire *
                  </Label>
                  <Input
                    id="exit-quantity"
                    type="number"
                    min="1"
                    max={currentStock > 0 ? currentStock : 1}
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                    className="h-10 text-base font-semibold"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="exit-ref" className="text-xs font-semibold">
                    Référence bon de sortie
                  </Label>
                  <Input
                    id="exit-ref"
                    placeholder="Ex: SRT-2025-0042"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className="h-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="exit-reason" className="text-xs font-semibold">
                  Motif de la sortie *
                </Label>
                <Select
                  value={reason}
                  onValueChange={(val) => setReason(val as ExitReason)}
                >
                  <SelectTrigger id="exit-reason" className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EXIT_REASONS.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="exit-location" className="text-xs font-semibold">
                  Emplacement d&apos;origine
                </Label>
                <Input
                  id="exit-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Ex: Magasin Principal"
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="exit-notes" className="text-xs font-semibold">
                  Justification détaillée
                </Label>
                <Textarea
                  id="exit-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Détaillez la raison de cette sortie manuelle..."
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
              Annuler
            </Button>
            <Button
              type="submit"
              className="bg-rose-600 hover:bg-rose-700 text-white"
              disabled={isSubmitting || isStockInsufficient || isInvalidQuantity || currentStock === 0}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Traitement...
                </>
              ) : (
                "Confirmer la sortie"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
