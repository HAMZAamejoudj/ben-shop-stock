"use client";

import { useState } from "react";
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
  const recordMovement = useInventoryStore((state) => state.recordMovement);
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState("Réception marchandise ponctuelle");
  const [location, setLocation] = useState(product?.location || "Magasin Principal");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!product) return null;

  const currentStock = product.quantity;
  const newStock = currentStock + Number(quantity || 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0) {
      toast.error("La quantité ajoutée doit être supérieure à zéro.");
      return;
    }

    setIsSubmitting(true);
    const result = recordMovement({
      productId: product.id,
      type: "MANUAL_IN",
      typeLabel: "Entrée manuelle",
      quantityDelta: Number(quantity),
      reason,
      reference: reference || `ENT-${Date.now().toString().slice(-4)}`,
      location: location || product.location,
      notes: notes.trim() || undefined,
      user: "Yassine B.",
    });

    setIsSubmitting(false);

    if (result.success) {
      toast.success(
        `Entrée de +${quantity} unité(s) enregistrée pour ${product.name}. Nouveau stock: ${newStock}.`,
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
            <div className="flex items-center gap-2 text-emerald-600">
              <PlusCircle className="h-5 w-5" />
              <DialogTitle className="text-xl">Entrée rapide de stock</DialogTitle>
            </div>
            <DialogDescription>
              Ajoutez des unités au stock magasin avec traçabilité immédiate.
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
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-emerald-50/70 border border-emerald-200/60 p-3 text-center">
              <div>
                <p className="text-xs text-slate-500">Stock actuel</p>
                <p className="text-lg font-bold text-slate-800">{currentStock}</p>
              </div>
              <div>
                <p className="text-xs text-emerald-700 font-medium">Ajout</p>
                <p className="text-lg font-bold text-emerald-600">+{Number(quantity || 0)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Nouveau stock</p>
                <p className="text-lg font-bold text-slate-900">{newStock}</p>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="entry-quantity" className="text-xs font-semibold">
                    Quantité à ajouter *
                  </Label>
                  <Input
                    id="entry-quantity"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 0))}
                    className="h-10 text-base font-semibold"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="entry-ref" className="text-xs font-semibold">
                    Référence bon / document
                  </Label>
                  <Input
                    id="entry-ref"
                    placeholder="Ex: BL-2025-089"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className="h-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="entry-reason" className="text-xs font-semibold">
                  Motif de l&apos;entrée *
                </Label>
                <Select value={reason} onValueChange={setReason}>
                  <SelectTrigger id="entry-reason" className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Réception marchandise ponctuelle">
                      Réception marchandise ponctuelle
                    </SelectItem>
                    <SelectItem value="Retour client">Retour client / Échange</SelectItem>
                    <SelectItem value="Correction suite à comptage">
                      Correction suite à comptage
                    </SelectItem>
                    <SelectItem value="Transfert depuis autre dépôt">
                      Transfert depuis autre dépôt
                    </SelectItem>
                    <SelectItem value="Autre entrée manuelle">Autre entrée manuelle</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="entry-location" className="text-xs font-semibold">
                  Emplacement de stockage
                </Label>
                <Input
                  id="entry-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Ex: Rayon PC-02 / Vitrine A"
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="entry-notes" className="text-xs font-semibold">
                  Commentaire / Justification
                </Label>
                <Textarea
                  id="entry-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Précisions sur cette entrée (facultatif)..."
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
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Enregistrement...
                </>
              ) : (
                "Confirmer l'entrée"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
