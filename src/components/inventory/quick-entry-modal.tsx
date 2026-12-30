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
  const [reason, setReason] = useState("سلعة وصلات من الفورنيسور");
  const [location, setLocation] = useState(product?.location || "المحل الكبير");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!product) return null;

  const currentStock = product.quantity;
  const newStock = currentStock + Number(quantity || 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quantity <= 0) {
      toast.error("الكمية خاصها تكون كثر من صفر.");
      return;
    }

    setIsSubmitting(true);
    const result = recordMovement({
      productId: product.id,
      type: "MANUAL_IN",
      typeLabel: "زدتيها بيدك",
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
        `زدنا ${quantity} ف "${product.name}". دابا عندك ${newStock}.`,
        { description: "تسجلات ف كلشي اللي وقع. ⚠ باقي بلا باز دوني." }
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
      <DialogContent dir="rtl" className="max-w-lg">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <div className="flex items-center gap-2 text-emerald-600">
              <PlusCircle className="h-5 w-5" />
              <DialogTitle className="text-xl">زيد سلعة ف الستوك</DialogTitle>
            </div>
            <DialogDescription>
              زيد وحدات ف الستوك. كل زيادة كتتسجل باش تعرف منين جات.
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
                  <span>الكود بار: {product.barcode}</span>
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
                    شحال باغي تزيد ⭐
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
                    رقم البون (اختياري)
                  </Label>
                  <Input
                    id="entry-ref"
                    placeholder="مثلا: BL-2025-089"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className="h-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="entry-reason" className="text-xs font-semibold">
                  علاش كتزيدها ⭐
                </Label>
                <Select value={reason} onValueChange={setReason}>
                  <SelectTrigger id="entry-reason" className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Réception marchandise ponctuelle">
                      سلعة وصلات من الفورنيسور
                    </SelectItem>
                    <SelectItem value="Retour client">كليان رجّعها ولا بدّلها</SelectItem>
                    <SelectItem value="Correction suite à comptage">
                      تصحيح من بعد الحسبان
                    </SelectItem>
                    <SelectItem value="Transfert depuis autre dépôt">
                      جات من محل آخر
                    </SelectItem>
                    <SelectItem value="Autre entrée manuelle">سبب آخر</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="entry-location" className="text-xs font-semibold">
                  فين غادي تحطها
                </Label>
                <Input
                  id="entry-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="مثلا: رايون PC-02 / الفيترين A"
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="entry-notes" className="text-xs font-semibold">
                  شي ملاحظة (اختياري)
                </Label>
                <Textarea
                  id="entry-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="كتب شي حاجة على هاد الزيادة..."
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
              بلاتي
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
                "زيدها ف الستوك"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
