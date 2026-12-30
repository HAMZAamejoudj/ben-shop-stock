"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  X,
  Tag,
  Barcode,
  CreditCard,
  Banknote,
  Building,
  UserPlus,
  Printer,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { calculateCartTotals, calculateChangeDue, roundCurrency } from "@/lib/pricing";
import { formatCurrency } from "@/lib/formatters";
import { QuickCustomerDialog } from "./quick-customer-dialog";
import { ItemDiscountDialog } from "./item-discount-dialog";
import { CheckoutSuccessDialog } from "./checkout-success-dialog";
import { toast } from "sonner";
import type { CartItem } from "@/types/sales";

interface PosCartPanelProps {
  onFocusSearch?: () => void;
}

export function PosCartPanel({ onFocusSearch }: PosCartPanelProps) {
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
    removeCartItem,
    clearCart,
    setCartDiscount,
    setSelectedCustomer,
    setPaymentMethod,
    setCashReceived,
    setPaymentReference,
    checkoutSale,
    lastCompletedSale,
  } = usePosStore();

  const serialUnits = useInventoryStore((state) => state.serialUnits);

  // Modals state
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [discountItem, setDiscountItem] = useState<CartItem | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  // Calculate live totals
  const totals = calculateCartTotals(cart, cartDiscount || undefined);
  const changeDue =
    paymentMethod === "cash"
      ? calculateChangeDue(totals.totalTTC, cashReceived)
      : 0;

  const isCashInsufficient =
    paymentMethod === "cash" && totals.totalTTC > 0 && cashReceived < totals.totalTTC;

  // Coupon code handler
  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = couponCode.trim().toUpperCase();
    if (!cleanCode) return;

    if (cleanCode === "PROMO10" || cleanCode === "BENALLA10") {
      setCartDiscount({
        code: cleanCode,
        type: "percentage",
        value: 10,
        amount: roundCurrency((totals.linesSubtotalTTC * 10) / 100),
      });
      toast.success("الكود تطبّق: -10% على التيكي.");
      setCouponCode("");
    } else if (cleanCode === "REMISE50" || cleanCode === "BENALLA50") {
      setCartDiscount({
        code: cleanCode,
        type: "fixed",
        value: 50,
        amount: 50,
      });
      toast.success("الكود تطبّق: -50 DH على التيكي.");
      setCouponCode("");
    } else {
      toast.error(`كود الريميز "${couponCode}" invalide ou expiré.`);
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error("التيكي خاوي.");
      return;
    }

    if (isCashInsufficient) {
      toast.error(
        `الكاش ما كافيش: عطاك ${cashReceived} DH والمجموع ${totals.totalTTC} DH.`
      );
      return;
    }

    // Check missing serials for serialized devices
    const missingSerial = cart.find(
      (item) => item.trackingMode === "serial" && !item.selectedSerial
    );
    if (missingSerial) {
      toast.error(
        `ختار رقم السيري / IMEI ديال "${missingSerial.name}".`
      );
      return;
    }

    const result = checkoutSale();
    if (result.success && result.sale) {
      setSuccessDialogOpen(true);
      toast.success(
        `البيعة ${result.sale.receiptNumber} سالات. المجموع: ${formatCurrency(result.sale.totalTTC)}.`,
        { description: "الستوك تنقّص دغيا." }
      );
    } else {
      toast.error(result.error || "Échec de l'encaissement.");
    }
  };

  const handleQuickCash = (amount: number) => {
    setCashReceived(amount);
  };

  return (
    <div className="flex flex-col h-full rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      {/* 1. Cart Header */}
      <div className="flex items-center justify-between border-b border-slate-100 p-4 bg-slate-50/60">
        <div className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5 text-blue-600" />
          <h3 className="font-bold text-sm text-slate-900">
            التيكي ({totals.totalQuantity})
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
            <span>خوّي التيكي</span>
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
              التيكي خاوي
            </p>
            <p className="text-[11px] text-slate-400 max-w-[200px] mx-auto">
              سكاني كود بار (F4) ولا كليكي على سلعة من الكاطالوݣ.
            </p>
          </div>
        ) : (
          cart.map((item) => {
            const hasDiscount = Boolean(item.discount && item.discount.value > 0);
            const isSerial = item.trackingMode === "serial";

            // Find available serials for this product
            const availableSerials = serialUnits.filter(
              (u) =>
                u.productId === item.productId &&
                u.status === "in_stock"
            );

            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-2.5 space-y-2 transition-all hover:border-slate-300 shadow-2xs"
              >
                {/* Item Top: Photo, Name, Price, Remove */}
                <div className="flex items-start gap-2.5">
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-1">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-contain"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 dir="auto" className="text-xs font-semibold text-slate-900 line-clamp-1 leading-snug">
                      {item.name}
                    </h4>
                    <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                      الكود: {item.sku}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeCartItem(item.id)}
                    className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                    title="حيّد هاد السطر"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Serial Picker if Serialized Device */}
                {isSerial && (
                  <div className="rounded-lg bg-blue-50/60 border border-blue-200/80 p-2 text-xs space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-blue-900">
                      <span className="flex items-center gap-1">
                        <Barcode className="h-3 w-3 text-blue-600" />
                        رقم السيري / IMEI:
                      </span>
                      <span className="text-[10px] text-blue-600 font-normal">
                        (كاين {availableSerials.length})
                      </span>
                    </div>

                    <Select
                      value={item.selectedSerial || ""}
                      onValueChange={(sn) => setItemSerial(item.id, sn)}
                    >
                      <SelectTrigger className="h-7 text-xs bg-white border-blue-200 font-mono">
                        <SelectValue placeholder="ختار IMEI / S/N…" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableSerials.map((u) => (
                          <SelectItem
                            key={u.serialNumber}
                            value={u.serialNumber}
                            className="font-mono text-xs"
                          >
                            {u.serialNumber} ({u.location})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Item Bottom: Quantity Controls, Discount, Total Price */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 text-xs">
                  {/* Quantity Stepper */}
                  <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                      className="px-2 py-1 text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
                      title="نقّص"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="px-2 font-mono font-bold text-slate-800 text-xs min-w-5 text-center">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                      disabled={isSerial || item.quantity >= item.availableStock}
                      className="px-2 py-1 text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer disabled:opacity-40"
                      title="زيد"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Line Discount Trigger */}
                  <div>
                    {hasDiscount ? (
                      <button
                        type="button"
                        onClick={() => setDiscountItem(item)}
                        className="inline-flex items-center gap-1 rounded bg-rose-50 border border-rose-200 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 hover:bg-rose-100 transition-colors"
                      >
                        <Tag className="h-2.5 w-2.5" />
                        <span>
                          {item.discount?.type === "percentage"
                            ? `-${item.discount.value}%`
                            : `-${item.discount?.value} DH`}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDiscountItem(item)}
                        className="text-[11px] text-slate-400 hover:text-blue-600 transition-colors"
                      >
                        + ريميز
                      </button>
                    )}
                  </div>

                  {/* Line Total in DH */}
                  <div className="text-right">
                    <span className="whitespace-nowrap font-bold text-sm tabular-nums text-emerald-600">
                      {formatCurrency(item.totalTTC)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 3. Discount Code Bar */}
      <div className="border-t border-slate-100 p-3 bg-slate-50/40">
        <form onSubmit={handleApplyCoupon} className="flex items-center gap-1.5">
          <div className="relative flex-1">
            <Tag className="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <Input
              placeholder="كود ديال الريميز (مثلا: PROMO10)…"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="ps-8 h-8 text-xs bg-white border-slate-200"
            />
          </div>
          <Button
            type="submit"
            size="sm"
            disabled={!couponCode.trim()}
            className="h-8 px-2.5 text-xs bg-slate-800 hover:bg-slate-900 text-white"
          >
            طبّق
          </Button>
        </form>

        {cartDiscount && (
          <div className="mt-2 flex items-center justify-between text-xs text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-lg">
            <span>
              ريميز على التيكي كامل ({cartDiscount.code || "بيدك"}):{" "}
              <strong className="tabular-nums">-{formatCurrency(cartDiscount.amount)}</strong>
            </span>
            <button
              type="button"
              onClick={() => setCartDiscount(null)}
              className="text-rose-500 hover:text-rose-800"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* 4. Financial Totals Card */}
      <div className="border-t border-slate-200 p-3.5 space-y-1.5 text-xs bg-white">
        <div className="flex items-center justify-between text-slate-600">
          <span>المجموع ({totals.totalQuantity}):</span>
          <span className="font-medium tabular-nums text-slate-800">
            {formatCurrency(totals.linesSubtotalTTC)}
          </span>
        </div>

        {totals.totalDiscountAmount > 0 && (
          <div className="flex items-center justify-between text-rose-600 font-medium">
            <span>الريميز كامل:</span>
            <span className="tabular-nums">- {formatCurrency(totals.totalDiscountAmount)}</span>
          </div>
        )}

        <div className="flex items-center justify-between text-slate-500 text-[11px]">
          <span>منها ضريبة TVA (20%):</span>
          <span className="tabular-nums">{formatCurrency(totals.totalVAT)}</span>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-200">
          <span className="text-sm font-bold text-slate-900">خاصك تاخد:</span>
          <span className="whitespace-nowrap text-xl font-extrabold tabular-nums text-blue-700 tracking-tight">
            {formatCurrency(totals.totalTTC)}
          </span>
        </div>
      </div>

      {/* 5. Customer Selection Section */}
      <div className="border-t border-slate-200 p-3.5 bg-slate-50/70 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-700">الكليان</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setCustomerModalOpen(true)}
            className="h-6 px-1.5 text-xs text-blue-600 hover:bg-blue-50 gap-1 font-medium"
          >
            <UserPlus className="h-3 w-3" />
            <span>+ جديد</span>
          </Button>
        </div>

        <Select
          value={selectedCustomer?.id || "comptoir"}
          onValueChange={(val) => {
            if (val === "comptoir") {
              setSelectedCustomer(null);
            } else {
              const c = customers.find((cust) => cust.id === val);
              if (c) setSelectedCustomer(c);
            }
          }}
        >
          <SelectTrigger className="h-9 text-xs bg-white border-slate-200">
            <SelectValue placeholder="كليان عابر (بلا كونط)" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="comptoir" className="text-xs font-medium">
              كليان عابر (بلا كونط)
            </SelectItem>
            {customers.map((c) => (
              <SelectItem key={c.id} value={c.id} className="text-xs">
                {c.name} ({c.phone})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* 6. Payment Method Selector */}
      <div className="border-t border-slate-200 p-3.5 space-y-2.5 bg-white">
        <span className="text-xs font-semibold text-slate-700 block">
          كيفاش غادي يخلّص
        </span>

        <div className="grid grid-cols-3 gap-2">
          {/* Card Button */}
          <button
            type="button"
            onClick={() => setPaymentMethod("card")}
            className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
              paymentMethod === "card"
                ? "bg-blue-50 border-blue-600 text-blue-700 shadow-xs"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <CreditCard className="h-4 w-4 mb-1" />
            <span>كارط (CMI)</span>
          </button>

          {/* Cash Button */}
          <button
            type="button"
            onClick={() => {
              setPaymentMethod("cash");
              if (cashReceived === 0) setCashReceived(totals.totalTTC);
            }}
            className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
              paymentMethod === "cash"
                ? "bg-blue-50 border-blue-600 text-blue-700 shadow-xs"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Banknote className="h-4 w-4 mb-1" />
            <span>كاش</span>
          </button>

          {/* Transfer Button */}
          <button
            type="button"
            onClick={() => setPaymentMethod("transfer")}
            className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
              paymentMethod === "transfer"
                ? "bg-blue-50 border-blue-600 text-blue-700 shadow-xs"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Building className="h-4 w-4 mb-1" />
            <span>فيرمون</span>
          </button>
        </div>

        {/* Dynamic Cash Payment Sub-section */}
        {paymentMethod === "cash" && (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600 font-medium">شحال عطاك:</span>
              <div className="w-32">
                <Input
                  type="number"
                  min="0"
                  step="5"
                  value={cashReceived || ""}
                  onChange={(e) => setCashReceived(parseFloat(e.target.value) || 0)}
                  className="h-8 font-mono font-bold text-right text-xs"
                  placeholder="0,00 DH"
                />
              </div>
            </div>

            {/* Quick cash shortcuts */}
            <div className="flex items-center justify-end gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={() => handleQuickCash(totals.totalTTC)}
                className="rounded bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-100"
              >
                بالضبط
              </button>
              <button
                type="button"
                onClick={() => handleQuickCash(Math.ceil(totals.totalTTC / 50) * 50)}
                className="rounded bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-100"
              >
                50
              </button>
              <button
                type="button"
                onClick={() => handleQuickCash(Math.ceil(totals.totalTTC / 100) * 100)}
                className="rounded bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-100"
              >
                100
              </button>
            </div>

            {/* Change due or insufficient warning */}
            {isCashInsufficient ? (
              <div className="flex items-center gap-1.5 text-rose-600 font-medium text-[11px] pt-1">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>
                  الكاش ما كافيش — باقي{" "}
                  <span className="tabular-nums">
                    {formatCurrency(totals.totalTTC - cashReceived)}
                  </span>
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between font-bold text-emerald-700 pt-1 border-t border-slate-200/80">
                <span>الصرف اللي ترد ليه:</span>
                <span className="whitespace-nowrap text-sm font-extrabold tabular-nums">
                  {formatCurrency(changeDue)}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Dynamic Card / Transfer Reference Sub-section */}
        {(paymentMethod === "card" || paymentMethod === "transfer") && (
          <div className="space-y-1">
            <Input
              placeholder={
                paymentMethod === "card"
                  ? "رقم العملية ديال TPE (مثلا: AUTH-8921)"
                  : "رقم الفيرمون (مثلا: VIR-BP-0091)"
              }
              value={paymentReference}
              onChange={(e) => setPaymentReference(e.target.value)}
              className="h-8 text-xs font-mono"
            />
          </div>
        )}
      </div>

      {/* 7. Bottom Checkout & Print Buttons */}
      <div className="border-t border-slate-200 p-3.5 bg-slate-50 flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={!lastCompletedSale}
          onClick={() => {
            if (lastCompletedSale) {
              router.push(`/sales/${lastCompletedSale.id}/receipt`);
            }
          }}
          className="h-11 px-3 text-xs border-slate-200 text-slate-700 hover:bg-white shrink-0"
          title="عاود طبع آخر تشيكي (F7)"
        >
          <Printer className="h-4 w-4 me-1.5" />
          <span>F7</span>
        </Button>

        <Button
          type="button"
          onClick={handleCheckout}
          disabled={
            cart.length === 0 ||
            isProcessingSale ||
            isCashInsufficient
          }
          className="flex-1 h-11 bg-[#155DFC] hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-600/20 cursor-pointer disabled:opacity-50"
        >
          {isProcessingSale ? (
            <>
              <Loader2 className="me-2 h-4 w-4 animate-spin" />
              <span>كنسجّلو…</span>
            </>
          ) : (
            <div className="flex items-center justify-between w-full px-1">
              <span>سالي البيعة</span>
              <kbd className="rounded bg-blue-700/60 px-1.5 py-0.5 text-[10px] font-mono font-medium">
                F12
              </kbd>
            </div>
          )}
        </Button>
      </div>

      {/* Clear Cart Confirmation Dialog */}
      <AlertDialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <div className="flex items-center gap-2 text-rose-600">
              <Trash2 className="h-5 w-5" />
              <AlertDialogTitle>واش بغيتي تخوّي التيكي؟</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-xs text-slate-600">
              Les {totals.totalQuantity} unités ajoutées, les remises et le client sélectionné seront retirés du ticket.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>خرج</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                clearCart();
                toast.info("التيكي تخوّى.");
              }}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              خوّي التيكي
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Customer Quick Registration Modal */}
      <QuickCustomerDialog
        open={customerModalOpen}
        onOpenChange={setCustomerModalOpen}
      />

      {/* Item Discount Modal */}
      <ItemDiscountDialog
        item={discountItem}
        open={Boolean(discountItem)}
        onOpenChange={(open) => !open && setDiscountItem(null)}
      />

      {/* Checkout Success Modal */}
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
