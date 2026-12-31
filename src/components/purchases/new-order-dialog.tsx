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
import { SearchableSelect } from "@/components/ui/searchable-select";
import { usePurchasesStore } from "@/stores/purchases-store";
import { useCatalogStore } from "@/stores/catalog-store";
import { useProductsStore } from "@/stores/products-store";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import type { PurchaseOrder } from "@/types/purchases";

interface NewOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order?: PurchaseOrder | null;
}

interface DraftLine {
  key: string;
  productId: string;
  quantity: string;
  unitCost: string;
}

export function NewOrderDialog({ open, onOpenChange, order }: NewOrderDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        {open && <NewOrderBody order={order} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function NewOrderBody({
  order,
  onDone,
}: {
  order?: PurchaseOrder | null;
  onDone: () => void;
}) {
  const { t } = useLocale();
  const createOrder = usePurchasesStore((s) => s.createOrder);
  const updateOrder = usePurchasesStore((s) => s.updateOrder);
  const suppliers = useCatalogStore((s) => s.suppliers);
  const products = useProductsStore((s) => s.products);

  const activeSuppliers = suppliers.filter((s) => s.isActive);
  const isEdit = Boolean(order);

  const [supplierName, setSupplierName] = React.useState(
    order?.supplierName ?? activeSuppliers[0]?.name ?? ""
  );
  const [expectedDate, setExpectedDate] = React.useState(
    order?.expectedDate ? order.expectedDate.slice(0, 10) : ""
  );
  const [shippingCost, setShippingCost] = React.useState(
    order ? String(order.shippingCost) : "0"
  );
  const [notes, setNotes] = React.useState(order?.notes ?? "");
  const [lines, setLines] = React.useState<DraftLine[]>(() =>
    order && order.lines.length > 0
      ? order.lines.map((l, idx) => ({
          key: l.id || `l${idx}`,
          productId: l.productId,
          quantity: String(l.quantityOrdered),
          unitCost: String(l.unitCost),
        }))
      : [{ key: "l0", productId: "", quantity: "1", unitCost: "" }]
  );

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

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();

    const payload = lines
      .filter((l) => l.productId)
      .map((l) => ({
        productId: l.productId,
        quantityOrdered: Math.floor(Number(l.quantity) || 0),
        unitCost: Number(l.unitCost) || 0,
      }));

    if (isEdit && order) {
      const result = updateOrder(order.id, {
        supplierName,
        expectedDate: expectedDate
          ? new Date(expectedDate).toISOString()
          : undefined,
        shippingCost: shipping,
        vatRate: order.vatRate || 20,
        notes,
        lines: payload,
      });

      if (!result.success) {
        toast.error(result.error ?? t("Modification impossible.", "ما قدرناش نبدّلو الكوموند."));
        return;
      }

      toast.success(
        t(
          `Commande ${order.reference} modifiée.`,
          `الكوموند ${order.reference} تبدّل.`
        )
      );
      onDone();
      return;
    }

    const result = await createOrder({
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
      toast.error(result.error ?? t("Création impossible.", "ما قدرناش نصاوبو الكوموند."));
      return;
    }

    toast.success(
      t(
        `Commande ${result.order?.reference} créée.`,
        `الكوموند ${result.order?.reference} تصاوب.`
      ),
      {
        description: t(
          "Le stock montera à la réception de la livraison.",
          "الستوك ما غاديش يتبدّل دابا — غادي يزيد ملي توصل السلعة."
        ),
      }
    );
    onDone();
  };

  return (
    <form onSubmit={submit}>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <ShoppingBag className="h-5 w-5 text-[#155DFC]" />
          {isEdit
            ? t(`Modifier ${order?.reference}`, `بدّل الكوموند ${order?.reference}`)
            : t("Nouvelle commande fournisseur", "كوموند جديد عند فورنيسور")}
        </DialogTitle>
        <DialogDescription>
          {t(
            "Ce que vous commandez, et à quel prix. Le stock ne bouge pas maintenant : il montera quand la marchandise arrivera.",
            "كتب شنو كتكوماندي وبشحال. الستوك ما غاديش يتحرّك دابا: غادي يزيد غير ملي توصلك السلعة وتقول ليا وصلات."
          )}
        </DialogDescription>
      </DialogHeader>

      <div className="max-h-[55vh] space-y-5 overflow-y-auto py-5 pr-1">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="po-supplier">{t("Fournisseur", "الفورنيسور")}</Label>
            <SearchableSelect
              id="po-supplier"
              value={supplierName}
              onValueChange={setSupplierName}
              placeholder={t("Choisir un fournisseur", "ختار فورنيسور")}
              searchPlaceholder={t("Chercher un fournisseur...", "قلّب على فورنيسور...")}
              emptyText={t("Aucun fournisseur", "ما لقينا والو")}
              className="h-11"
              options={activeSuppliers.map((s) => ({
                value: s.name,
                label: s.name,
                subLabel: s.city,
              }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="po-expected">
              {t("Livraison annoncée", "إمتا قال ليك غادي توصل")}
            </Label>
            <Input
              id="po-expected"
              type="date"
              value={expectedDate}
              onChange={(e) => setExpectedDate(e.target.value)}
              dir="ltr"
              className="h-11 text-start"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>{t("Articles commandés", "السلعة اللي كتكوماندي")}</Label>

          <div className="space-y-2">
            {lines.map((line) => (
              <div
                key={line.key}
                className="flex flex-col gap-2 rounded-xl border border-slate-200 p-3 sm:flex-row sm:items-end"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <span className="text-sm text-slate-500">
                    {t("Article", "السلعة")}
                  </span>
                  <SearchableSelect
                    value={line.productId}
                    onValueChange={(v) => pickProduct(line.key, v)}
                    placeholder={t("Choisir un article", "ختار سلعة")}
                    searchPlaceholder={t("Chercher par nom, SKU...", "قلّب بالسمية ولا الكود...")}
                    emptyText={t("Aucun article", "ما لقينا حتى سلعة")}
                    className="h-11"
                    options={sortedProducts.map((p) => ({
                      value: p.id,
                      label: p.name,
                      subLabel: `SKU: ${p.sku} • ${t("Stock", "الستوك")}: ${p.quantity}`,
                      keywords: `${p.sku} ${p.barcode} ${p.brand}`,
                    }))}
                  />
                </div>

                <div className="w-full space-y-1.5 sm:w-24">
                  <span className="text-sm text-slate-500">{t("Qté", "شحال")}</span>
                  <Input
                    type="number"
                    min={1}
                    value={line.quantity}
                    onChange={(e) => setLine(line.key, { quantity: e.target.value })}
                    dir="ltr"
                    className="h-11 text-center tabular-nums"
                  />
                </div>

                <div className="w-full space-y-1.5 sm:w-32">
                  <span className="text-sm text-slate-500">
                    {t("Prix HT", "الثمن بلا ضريبة")}
                  </span>
                  <Input
                    type="number"
                    min={0}
                    step="0.01"
                    value={line.unitCost}
                    onChange={(e) => setLine(line.key, { unitCost: e.target.value })}
                    dir="ltr"
                    className="h-11 text-start tabular-nums"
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
                  aria-label={t("Retirer cette ligne", "حيّد هاد السطر")}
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
            {t("Ajouter un article", "زيد سلعة أخرى")}
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="po-shipping">
              {t("Transport et frais (HT)", "النقل والمصاريف (بلا ضريبة)")}
            </Label>
            <Input
              id="po-shipping"
              type="number"
              min={0}
              step="0.01"
              value={shippingCost}
              onChange={(e) => setShippingCost(e.target.value)}
              dir="ltr"
              className="h-11 text-start tabular-nums"
            />
            <p className="text-sm text-slate-500">
              {t(
                "Réparti sur les articles au moment de la réception.",
                "غادي يتقسم على السلعة ملي توصل، باش تعرف شحال كتكلّفك كل وحدة بصح."
              )}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="po-notes">{t("Notes", "ملاحظات")}</Label>
            <Textarea
              id="po-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder={t(
                "Conditions négociées, reliquat attendu...",
                "مثلا: تفاهمنا على الثمن، باقي عندو عشرة كيصيفطهم من بعد…"
              )}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between text-sm text-slate-600">
            <span>{t("Marchandise HT", "السلعة بلا ضريبة")}</span>
            <span className="tabular-nums">{formatCurrency(goodsHT)}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-sm text-slate-600">
            <span>{t("Transport HT", "النقل بلا ضريبة")}</span>
            <span className="tabular-nums">{formatCurrency(shipping)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 text-base font-bold text-[#111B35]">
            <span>{t("Total TTC (TVA 20 %)", "المجموع بالضريبة (TVA 20%)")}</span>
            <span className="tabular-nums">{formatCurrency(totalTTC)}</span>
          </div>
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" className="h-11" onClick={onDone}>
          {t("Annuler", "سمح")}
        </Button>
        <Button
          type="submit"
          className="h-11 bg-[#155DFC] text-white hover:bg-[#1150DC]"
        >
          {t("Créer la commande", "صاوب الكوموند")}
        </Button>
      </DialogFooter>
    </form>
  );
}
