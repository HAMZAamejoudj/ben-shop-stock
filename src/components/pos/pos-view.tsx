"use client";

import * as React from "react";
import { useRef, useEffect } from "react";
import { ShoppingCart, ArrowDown } from "lucide-react";
import { PosHeader } from "./pos-header";
import { ProductGrid } from "./product-grid";
import { PosCartPanel } from "./pos-cart-panel";
import { PosShortcutsBar } from "./pos-shortcuts-bar";
import { usePosStore } from "@/stores/pos-store";
import { calculateCartTotals } from "@/lib/pricing";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { useRouter } from "next/navigation";

export function PosView() {
  const { t } = useLocale();
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const barcodeInputRef = useRef<HTMLInputElement>(null);
  const cartSectionRef = useRef<HTMLDivElement>(null);

  const {
    cart,
    cartDiscount,
    checkoutSale,
    lastCompletedSale,
    isProcessingSale,
  } = usePosStore();

  const totals = calculateCartTotals(cart, cartDiscount ?? undefined);
  const cartCount = totals.totalQuantity;

  const jumpToCart = () => {
    cartSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // Global Keyboard Shortcuts (F3, F4, F7, F12)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // F3: Focus Search
      if (e.key === "F3") {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }

      // F4: Focus Barcode Scanner
      if (e.key === "F4") {
        e.preventDefault();
        barcodeInputRef.current?.focus();
        barcodeInputRef.current?.select();
      }

      // F7: View or Print Last Ticket
      if (e.key === "F7") {
        e.preventDefault();
        if (lastCompletedSale) {
          router.push(`/sales/${lastCompletedSale.id}/receipt`);
        }
      }

      // F12: Checkout Finalization
      if (e.key === "F12" && !isProcessingSale && cart.length > 0) {
        e.preventDefault();
        void checkoutSale();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cart, isProcessingSale, lastCompletedSale, checkoutSale, router]);

  return (
    <div className="space-y-4">
      {/* 2-Column Desktop POS Layout (65% / 35%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Discovery Column (approx 65% -> 8 of 12 cols on lg) */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          <PosHeader
            searchInputRef={searchInputRef}
            barcodeInputRef={barcodeInputRef}
          />
          <ProductGrid />
        </div>

        {/* Right Checkout Panel (approx 35% -> 5 of 12 cols on lg) */}
        <div
          id="pos-cart"
          ref={cartSectionRef}
          className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20 scroll-mt-20"
        >
          <PosCartPanel
            onFocusSearch={() => searchInputRef.current?.focus()}
          />
        </div>
      </div>

      {/* Bottom Shortcuts Info Bar */}
      <PosShortcutsBar />

      {/* Mobile Floating Draggable Cart Jump Panel */}
      <FloatingCartButton
        cartCount={cartCount}
        totalLabel={formatCurrency(totals.totalTTC, { showDecimals: false })}
        ariaLabel={t("Aller au panier", "سير للتيكي")}
        label={t("Panier", "التيكي")}
        onJump={jumpToCart}
      />
    </div>
  );
}

function FloatingCartButton({
  cartCount,
  totalLabel,
  ariaLabel,
  label,
  onJump,
}: {
  cartCount: number;
  totalLabel: string;
  ariaLabel: string;
  label: string;
  onJump: () => void;
}) {
  const btnRef = React.useRef<HTMLButtonElement | null>(null);
  const [pos, setPos] = React.useState<{ x: number; y: number } | null>(null);
  const dragRef = React.useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left,
      originY: rect.top,
      moved: false,
    };
    el.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    const el = btnRef.current;
    if (!drag || drag.pointerId !== e.pointerId || !el) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;

    const maxX = Math.max(8, window.innerWidth - el.offsetWidth - 8);
    const maxY = Math.max(8, window.innerHeight - el.offsetHeight - 8);
    setPos({
      x: Math.min(maxX, Math.max(8, drag.originX + dx)),
      y: Math.min(maxY, Math.max(8, drag.originY + dy)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;
    if (!drag.moved) {
      onJump();
    }
  };

  return (
    <button
      ref={btnRef}
      type="button"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        dragRef.current = null;
      }}
      style={pos ? { left: pos.x, top: pos.y, right: "auto", bottom: "auto" } : undefined}
      aria-label={ariaLabel}
      className="lg:hidden fixed bottom-5 right-4 z-40 flex items-center gap-2.5 rounded-2xl bg-[#155DFC] px-4 py-3 text-white shadow-xl ring-2 ring-white/90 touch-none select-none cursor-grab active:cursor-grabbing active:scale-95 hover:bg-blue-700"
    >
      <div className="relative flex items-center justify-center">
        <ShoppingCart className="h-5 w-5" />
        <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] font-extrabold tabular-nums text-white shadow-xs">
          {cartCount}
        </span>
      </div>
      <div className="text-left leading-tight">
        <p className="text-[11px] font-medium text-blue-100">{label}</p>
        <p className="text-sm font-extrabold tabular-nums">{totalLabel}</p>
      </div>
      <ArrowDown className="h-4 w-4 text-blue-100" />
    </button>
  );
}
