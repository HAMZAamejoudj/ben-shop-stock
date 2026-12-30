"use client";

import * as React from "react";
import { Plus, X, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePurchasesStore } from "@/stores/purchases-store";
import { useCatalogStore } from "@/stores/catalog-store";
import { useProductsStore } from "@/stores/products-store";
import { formatCurrency } from "@/lib/formatters";

interface NewOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface DraftLine {
  key: string;
  productId: string;
  quantity: string;
  unitCost: string;
}

export function NewOrderDialog({ open, onOpenChange }: NewOrderDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        {open && <NewOrderBody onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function NewOrderBody({ onDone }: { onDone: () => void }) {
  const createOrder = usePurchasesStore((s) => s.createOrder);
  const suppliers = useCatalogStore((s) => s.suppliers);
  const products = useProductsStore((s) => s.products);

  const activeSuppliers = suppliers.filter((s) => s.isActive);

  const [supplierName, setSupplierName] = React.useState(
    activeSuppliers[0]?.name ?? ""
  );
  const [expectedDate, setExpectedDate] = React.useState("");
  const [shippingCost, setShippingCost] = React.useState("0");
  const [notes, setNotes] = React.useState("");
  const [lines, setLines] = React.useState<DraftLine[]>([
    { key: "l0", productId: "", quantity: "1", unitCost: "" },
  ]);

  /** Articles already bought from this supplier come first. */
  const sortedProducts = React.useMemo(
    () =>
      [...products].sort((a, b) => {
        const aMatch = a.supplier === supplierName ? 0 : 1;
        const bMatch = b.supplier === supplierName ? 0 : 1;
        if (aMatch !== bMatch) return aMatch - bMatch;
        return a.name.localeCompare(b.name);
      }),
    [products, supplierName]
  );

  const setLine = (key: string, patch: Partial<DraftLine>) =>
    setLines((prev) => prev.map((l) => (l.key === key ? { ...l, ...patch } : l)));

  /** Picking an article pre-fills the last price paid for it. */
  const pickProduct = (key: string, productId: string) => {
    const product = products.find((p) => p.id === productId);
    setLine(key, {
      productId,
      unitCost: product ? String(product.purchasePrice) : "",
    });
  };

  const goodsHT = lines.reduce((sum, l) => {
    const qty = Number(l.quantity) || 0;
    const cost = Number(l.unitCost) || 0;
    return sum + qty * cost;
  }, 0);
  const shipping = Number(shippingCost) || 0;
  const totalTTC = (goodsHT + shipping) * 1.2;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();

    const payload = lines
      .filter((l) => l.productId)
      .map((l) => ({
        productId: l.productId,
        quantityOrdered: Math.floor(Number(l.quantity) || 0),
        unitCost: Number(l.unitCost) || 0,
      }));

    const result = createOrder({
      supplierName,
      expectedDate: expectedDate
        ? new Date(expectedDate).toISOString()
        : undefined,
      shippingCost: shipping,
      vatRate: 20,
      notes,
      lines: payload,
    });

    if (!result.success) {
      toast.error(result.error ?? "Création impossible.");
      return;
    }

    toast.success(`Commande ${result.order?.reference} créée.`, {
      description: "Le stock montera à la réception de la livraison.",
    });
    onDone();
  };

  return (
    <form onSubmit={submit}>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-[#155DFC]" />
          Nouvelle commande fournisseur
        </DialogTitle>
        <DialogDescription>
          Ce que vous commandez, et à quel prix. Le stock ne bouge pas
          maintenant : il montera quand la marchandise arrivera.
        </DialogDescription>
      </DialogHeader>

      <div className="max-h-[55vh] space-y-5 overflow-y-auto py-5 pr-1">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="po-supplier">Fournisseur</Label>
            <Select value={supplierName} onValueChange={setSupplierName}>
              <SelectTrigger id="po-supplier" className="h-11">
                <SelectValue placeholder="Choisir un fournisseur" />
              </SelectTrigger>
              <SelectContent>
                {activeSuppliers.map((s) => (
                  <SelectItem key={s.id} value={s.name}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="po-expected">Livraison annoncée</Label>
            <Input
              id="po-expected"
              type="date"
              value={expectedDate}
              onChange={(e) => setExpectedDate(e.target.value)}
              className="h-11"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Articles commandés</Label>

          <div className="space-y-2">
            {lines.map((line) => (
              <div
                key={line.key}
                className="flex flex-col gap-2 rounded-xl border border-slate-200 p-3 sm:flex-row sm:items-end"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <span className="text-sm text-slate-500">Article</span>
                  <Select
                    value={line.productId}
                    onValueChange={(v) => pickProduct(line.key, v)}
                  >
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Choisir un article" />
                    </SelectTrigger>
                    <SelectContent>
                      {sortedProducts.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="w-full space-y-1.5 sm:w-24">
                  <span className="text-sm text-slate-500">Qté</span>
                  <Input
                    type="number"
                    min={1}
                    value={line.quantity}
                    onChange={(e) => setLine(line.key, { quantity: e.target.value })}
                    className="h-11 text-center tabular-nums"
                  />
                </div>

                <div className="w-full space-y-1.5 sm:w-32">
                  <span className="text-sm text-slate-500">Prix HT</span>
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    value={line.unitCost}
                    onChange={(e) => setLine(line.key, { unitCost: e.target.value })}
                    className="h-11 text-right tabular-nums"
                  />
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11 shrink-0 text-slate-400 hover:text-rose-600"
                  onClick={() =>
                    setLines((prev) =>
                      prev.length > 1 ? prev.filter((l) => l.key !== line.key) : prev
                    )
                  }
                  aria-label="Retirer cette ligne"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-11 w-full gap-2 rounded-xl"
            onClick={() =>
              setLines((prev) => [
                ...prev,
                {
                  key: `l${Date.now()}`,
                  productId: "",
                  quantity: "1",
                  unitCost: "",
                },
              ])
            }
          >
            <Plus className="h-4 w-4" />
            Ajouter un article
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="po-shipping">Transport et frais (HT)</Label>
            <Input
              id="po-shipping"
              type="number"
              min={0}
              step="0.01"
              value={shippingCost}
              onChange={(e) => setShippingCost(e.target.value)}
              className="h-11 tabular-nums"
            />
            <p className="text-sm text-slate-500">
              Réparti sur les articles au moment de la réception.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="po-notes">Notes</Label>
            <Textarea
              id="po-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Conditions négociées, reliquat attendu..."
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between text-sm text-slate-600">
            <span>Marchandise HT</span>
            <span className="tabular-nums">{formatCurrency(goodsHT)}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-sm text-slate-600">
            <span>Transport HT</span>
            <span className="tabular-nums">{formatCurrency(shipping)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 text-base font-bold text-[#111B35]">
            <span>Total TTC (TVA 20 %)</span>
            <span className="tabular-nums">{formatCurrency(totalTTC)}</span>
          </div>
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" className="h-11" onClick={onDone}>
          Annuler
        </Button>
        <Button
          type="submit"
          className="h-11 bg-[#155DFC] text-white hover:bg-[#1150DC]"
        >
          Créer la commande
        </Button>
      </DialogFooter>
    </form>
  );
}
