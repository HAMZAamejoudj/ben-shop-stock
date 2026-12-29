"use client";

import { useRef, useEffect } from "react";
import { PosHeader } from "./pos-header";
import { ProductGrid } from "./product-grid";
import { PosCartPanel } from "./pos-cart-panel";
import { PosShortcutsBar } from "./pos-shortcuts-bar";
import { usePosStore } from "@/stores/pos-store";
import { useRouter } from "next/navigation";

export function PosView() {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const barcodeInputRef = useRef<HTMLInputElement>(null);

  const {
    cart,
    checkoutSale,
    lastCompletedSale,
    isProcessingSale,
  } = usePosStore();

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
        checkoutSale();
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
        <div className="lg:col-span-5 xl:col-span-4 sticky top-4">
          <PosCartPanel
            onFocusSearch={() => searchInputRef.current?.focus()}
          />
        </div>
      </div>

      {/* Bottom Shortcuts Info Bar */}
      <PosShortcutsBar />
    </div>
  );
}
