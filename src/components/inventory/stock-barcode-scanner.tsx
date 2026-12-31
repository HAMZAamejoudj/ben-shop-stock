"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { ScanLine, Search, Camera } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CameraScannerDialog } from "@/components/shared/camera-scanner-dialog";
import { Input } from "@/components/ui/input";
import { useProductsStore } from "@/stores/products-store";
import { useInventoryStore } from "@/stores/inventory-store";
import { QuickEntryModal } from "./quick-entry-modal";
import { QuickExitModal } from "./quick-exit-modal";
import { StockAdjustmentModal } from "./stock-adjustment-modal";
import {
  ScannerMatchedProductCard,
  ScannerNotFoundCard,
  ScannerRecentScans,
} from "./scanner-result-views";
import { useLocale } from "@/lib/i18n";
import type { Product } from "@/types/product";

export function StockBarcodeScanner() {
  const { t } = useLocale();
  const { scannerOpen, setScannerOpen } = useInventoryStore();
  const products = useProductsStore((state) => state.products);

  const [scanQuery, setScanQuery] = useState("");
  const [cameraOpen, setCameraOpen] = useState(false);
  const [matchedProductId, setMatchedProductId] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [recentScans, setRecentScans] = useState<Product[]>([]);

  // Modals triggered from scanner
  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [exitModalOpen, setExitModalOpen] = useState(false);
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  // Automatically derive matched product from active store
  const matchedProduct = matchedProductId
    ? products.find((p) => p.id === matchedProductId) || null
    : null;

  // Focus input automatically when modal opens
  useEffect(() => {
    if (scannerOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [scannerOpen]);

  const handleOpenChange = (open: boolean) => {
    setScannerOpen(open);
    if (!open) {
      setScanQuery("");
      setMatchedProductId(null);
      setHasSearched(false);
    }
  };

  const handleScan = useCallback(
    (code: string) => {
      const cleanCode = code.trim().toLowerCase();
      if (!cleanCode) return;

      setHasSearched(true);

      // Match strictly by barcode, then SKU, then internal reference, then exact/partial name
      const found =
        products.find((p) => p.barcode.toLowerCase() === cleanCode) ||
        products.find((p) => p.sku.toLowerCase() === cleanCode) ||
        products.find((p) => p.internalReference.toLowerCase() === cleanCode) ||
        products.find((p) => p.name.toLowerCase().includes(cleanCode));

      if (found) {
        setMatchedProductId(found.id);
        setRecentScans((prev) => {
          const filtered = prev.filter((p) => p.id !== found.id);
          return [found, ...filtered].slice(0, 4);
        });
      } else {
        setMatchedProductId(null);
      }
    },
    [products]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleScan(scanQuery);
    }
  };

  const handleQuickSelectRecent = (product: Product) => {
    setMatchedProductId(product.id);
    setScanQuery(product.barcode);
    setHasSearched(true);
  };

  const handleReset = () => {
    setScanQuery("");
    setMatchedProductId(null);
    setHasSearched(false);
    inputRef.current?.focus();
  };

  return (
    <>
      <Dialog open={scannerOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-xl p-0 overflow-hidden">
          {/* Header */}
          <div className="bg-slate-900 text-white p-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#155DFC]/20 text-blue-400 border border-blue-500/30">
                <ScanLine className="h-5 w-5 animate-pulse" />
              </span>
              <div>
                <DialogTitle className="text-lg font-bold text-white">
                  {t("Scanner de code-barres magasin", "سكاني الكود بار")}
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-400">
                  {t(
                    "Émulation lecteur optique USB ou saisie manuelle (EAN-13, Code 128, SKU).",
                    "سكاني بالدوشيت، بالكاميرا، ولا كتب الكود بيدك."
                  )}
                </DialogDescription>
              </div>
            </div>

            {/* Scan input bar */}
            <div className="mt-4 relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Search className="h-4 w-4" />
              </div>
              <Input
                ref={inputRef}
                value={scanQuery}
                onChange={(e) => {
                  setScanQuery(e.target.value);
                  if (e.target.value.length >= 8) {
                    handleScan(e.target.value);
                  }
                }}
                onKeyDown={handleKeyDown}
                placeholder={t(
                  "Scannez ou saisissez un code-barres / SKU (ex: 194552593742)...",
                  "سكاني ولا كتب الكود بار / الكود (مثلا: 194552593742)..."
                )}
                className="h-11 bg-slate-800/90 border-slate-700 pl-9 pr-24 text-white placeholder:text-slate-500 font-mono focus-visible:ring-blue-500"
              />
              <div className="absolute inset-y-0 right-1.5 flex items-center gap-1">
                {scanQuery && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleReset}
                    className="h-8 px-2 text-xs text-slate-400 hover:text-white hover:bg-slate-700"
                  >
                    {t("Effacer", "مسح")}
                  </Button>
                )}
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => setCameraOpen(true)}
                  className="h-8 w-8 text-slate-300 hover:bg-slate-700 hover:text-white"
                  aria-label={t("Scanner avec la caméra", "سكاني بالكاميرا")}
                  title={t("Scanner avec la caméra", "سكاني بالكاميرا")}
                >
                  <Camera className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleScan(scanQuery)}
                  className="h-8 px-3 text-xs bg-[#155DFC] hover:bg-[#155DFC]/90 text-white"
                >
                  {t("Scanner", "سكاني")}
                </Button>
              </div>
            </div>

            <CameraScannerDialog
              open={cameraOpen}
              onOpenChange={setCameraOpen}
              onScan={(code) => {
                setScanQuery(code);
                handleScan(code);
              }}
              title={t("Scanner un article du stock", "سكاني سلعة من الستوك")}
              description={t(
                "Visez le code-barres sur l'article ou sur son carton.",
                "وجّه الكاميرا للكود بار اللي على السلعة ولا على الكارطونة."
              )}
            />
          </div>

          <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
            {matchedProduct && (
              <ScannerMatchedProductCard
                product={matchedProduct}
                onEntry={() => setEntryModalOpen(true)}
                onExit={() => setExitModalOpen(true)}
                onAdjust={() => setAdjustModalOpen(true)}
                onCloseScanner={() => setScannerOpen(false)}
              />
            )}

            {hasSearched && !matchedProduct && (
              <ScannerNotFoundCard
                scanQuery={scanQuery}
                onReset={handleReset}
                onCloseScanner={() => setScannerOpen(false)}
              />
            )}

            {recentScans.length > 0 && (
              <ScannerRecentScans
                recentScans={recentScans}
                matchedProductId={matchedProduct?.id}
                onSelect={handleQuickSelectRecent}
              />
            )}
          </div>

          {/* Footer */}
          <div className="bg-slate-50 border-t border-slate-200 p-3.5 flex items-center justify-between text-xs text-slate-500">
            <span>
              {t(
                "Astuce : appuyez sur 'Entrée' ou scannez directement au lecteur USB.",
                "نصيحة: دوس Entrée، ولا سكاني نيشان بالدوشيت USB."
              )}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleOpenChange(false)}
            >
              {t("Fermer", "سدّ")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Sub-modals launched from scanner */}
      <QuickEntryModal
        product={matchedProduct}
        open={entryModalOpen}
        onOpenChange={setEntryModalOpen}
      />

      <QuickExitModal
        product={matchedProduct}
        open={exitModalOpen}
        onOpenChange={setExitModalOpen}
      />

      <StockAdjustmentModal
        product={matchedProduct}
        open={adjustModalOpen}
        onOpenChange={setAdjustModalOpen}
      />
    </>
  );
}
