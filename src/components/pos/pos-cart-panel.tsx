"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { usePosStore } from "@/stores/pos-store";
import { useInventoryStore } from "@/stores/inventory-store";
import { calculateCartTotals, calculateChangeDue } from "@/lib/pricing";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { QuickCustomerDialog } from "./quick-customer-dialog";
import { ItemDiscountDialog } from "./item-discount-dialog";
import { CheckoutSuccessDialog } from "./checkout-success-dialog";
import { PosCartItemRow } from "./pos-cart-item-row";
import { PosCartPayment } from "./pos-cart-payment";
import { toast } from "sonner";
import type { CartItem } from "@/types/sales";

interface PosCartPanelProps {
  onFocusSearch?: () => void;
}

export function PosCartPanel({ onFocusSearch }: PosCartPanelProps) {
  const { t } = useLocale();
  const router = useRouter();
  const {
    cart,
    cartDiscount,
    selectedCustomer,
    paymentMethod,
    cashReceived,
    paymentReference,
    isProcessingSale,
    customers,
    updateCartQuantity,
    setItemSerial,
    setItemPrice,
    removeCartItem,
    clearCart,
    setSelectedCustomer,
    setPaymentMethod,
    setCashReceived,
    setPaymentReference,
    checkoutSale,
    lastCompletedSale,
  } = usePosStore();

  const serialUnits = useInventoryStore((state) => state.serialUnits);

  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [discountItem, setDiscountItem] = useState<CartItem | null>(null);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingPriceValue, setEditingPriceValue] = useState("");

  const commitPriceEdit = (cartItemId: string) => {
    const parsed = parseFloat(editingPriceValue.replace(",", "."));
    if (!Number.isNaN(parsed) && parsed >= 0) {
      setItemPrice(cartItemId, parsed);
    }
    setEditingPriceId(null);
  };

  const totals = calculateCartTotals(cart, cartDiscount || undefined);
  const changeDue =
    paymentMethod === "cash" && cashReceived > 0
      ? calculateChangeDue(totals.totalTTC, cashReceived)
      : 0;

  const isCashInsufficient =
    paymentMethod === "cash" &&
    totals.totalTTC > 0 &&
    cashReceived > 0 &&
    cashReceived < totals.totalTTC;

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error(t("Votre panier est vide.", "التيكي خاوي."));
      return;
    }

    if (isCashInsufficient) {
      toast.error(
        t(
          `Montant en espèces insuffisant : ${cashReceived} DH reçus pour un total de ${totals.totalTTC} DH.`,
          `الكاش ما كافيش: عطاك ${cashReceived} DH والمجموع ${totals.totalTTC} DH.`
        )
      );
      return;
    }

    const result = await checkoutSale();
    if (result.success && result.sale) {
      setSuccessDialogOpen(true);
      toast.success(
        t(
          `Vente ${result.sale.receiptNumber} validée ! Total : ${formatCurrency(result.sale.totalTTC)}.`,
          `البيعة ${result.sale.receiptNumber} سالات. المجموع: ${formatCurrency(result.sale.totalTTC)}.`
        ),
        {
          description: t(
            "Stock magasin mis à jour immédiatement.",
            "الستوك تنقّص دغيا."
          ),
        }
      );
    } else {
      toast.error(
        result.error || t("Échec de l'encaissement.", "ما تّسجلاتش البيعة.")
      );
    }
  };

  return (
    <div className="flex flex-col h-full rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      {/* 1. Cart Header */}
      <div className="flex items-center justify-between border-b border-slate-100 p-4 bg-slate-50/60">
        <div className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5 text-blue-600" />
          <h3 className="font-bold text-sm text-slate-900">
            {t(
              `Panier (${totals.totalQuantity} article${totals.totalQuantity > 1 ? "s" : ""})`,
              `التيكي (${totals.totalQuantity})`
            )}
          </h3>
        </div>

        {cart.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setClearDialogOpen(true)}
            className="h-8 gap-1 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t("Vider le panier", "خوّي التيكي")}</span>
          </Button>
        )}
      </div>

      {/* 2. Cart Items List (Scrollable) */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 min-h-[220px] max-h-[360px]">
        {cart.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 mx-auto">
              <ShoppingCart className="h-6 w-6" />
            </div>
            <p className="text-xs font-semibold text-slate-600">
              {t("Votre panier est vide", "التيكي خاوي")}
            </p>
            <p className="text-[11px] text-slate-400 max-w-[200px] mx-auto">
              {t(
                "Scannez un code-barres (F4) ou cliquez sur un produit du catalogue.",
                "سكاني كود بار (F4) ولا كليكي على سلعة من الكاطالوݣ."
              )}
            </p>
          </div>
        ) : (
          cart.map((item) => (
            <PosCartItemRow
              key={item.id}
              item={item}
              serialUnits={serialUnits}
              editingPriceId={editingPriceId}
              editingPriceValue={editingPriceValue}
              onStartPriceEdit={(itemId, currentPrice) => {
                setEditingPriceId(itemId);
                setEditingPriceValue(String(currentPrice));
              }}
              onPriceValueChange={setEditingPriceValue}
              onCommitPriceEdit={commitPriceEdit}
              onCancelPriceEdit={() => setEditingPriceId(null)}
              onUpdateQuantity={updateCartQuantity}
              onSetSerial={setItemSerial}
              onRemoveItem={removeCartItem}
              onOpenDiscount={setDiscountItem}
            />
          ))
        )}
      </div>

      <PosCartPayment
        totals={totals}
        cartLength={cart.length}
        customers={customers}
        selectedCustomer={selectedCustomer}
        paymentMethod={paymentMethod}
        cashReceived={cashReceived}
        paymentReference={paymentReference}
        changeDue={changeDue}
        isCashInsufficient={isCashInsufficient}
        isProcessingSale={isProcessingSale}
        lastCompletedSale={lastCompletedSale}
        onOpenCustomerModal={() => setCustomerModalOpen(true)}
        onSelectCustomer={setSelectedCustomer}
        onSelectPaymentMethod={setPaymentMethod}
        onCashReceivedChange={setCashReceived}
        onPaymentReferenceChange={setPaymentReference}
        onReprintLastSale={() => {
          if (lastCompletedSale) {
            router.push(`/sales/${lastCompletedSale.id}/receipt`);
          }
        }}
        onCheckout={handleCheckout}
      />

      {/* Clear Cart Confirmation Dialog */}
      <AlertDialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex items-center gap-2 text-rose-600">
              <Trash2 className="h-5 w-5" />
              <AlertDialogTitle>
                {t("Vider le panier en cours ?", "واش بغيتي تخوّي التيكي؟")}
              </AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-xs text-slate-600">
              {t(
                `Les ${totals.totalQuantity} unités ajoutées, les remises et le client sélectionné seront retirés du ticket.`,
                `غادي يتحيّدو ${totals.totalQuantity} حبات، الريميزات والكليان اللي ختاريتي من التيكي.`
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Annuler", "خرج")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                clearCart();
                toast.info(t("Le panier a été vidé.", "التيكي تخوّى."));
              }}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              {t("Vider le panier", "خوّي التيكي")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <QuickCustomerDialog
        open={customerModalOpen}
        onOpenChange={setCustomerModalOpen}
      />

      <ItemDiscountDialog
        item={discountItem}
        open={Boolean(discountItem)}
        onOpenChange={(open) => !open && setDiscountItem(null)}
      />

      <CheckoutSuccessDialog
        sale={lastCompletedSale}
        open={successDialogOpen}
        onOpenChange={setSuccessDialogOpen}
        onNewSale={() => {
          setSuccessDialogOpen(false);
          clearCart();
          onFocusSearch?.();
        }}
      />
    </div>
  );
}
