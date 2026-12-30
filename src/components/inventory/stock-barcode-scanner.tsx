"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ScanLine,
  Search,
  PlusCircle,
  MinusCircle,
  SlidersHorizontal,
  ExternalLink,
  PackageX,
  Camera,
  RotateCcw,
  Tag,
  MapPin,
  Clock,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CameraScannerDialog } from "@/components/shared/camera-scanner-dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useProductsStore } from "@/stores/products-store";
import { useInventoryStore } from "@/stores/inventory-store";
import { QuickEntryModal } from "./quick-entry-modal";
import { QuickExitModal } from "./quick-exit-modal";
import { StockAdjustmentModal } from "./stock-adjustment-modal";
import { formatCurrency } from "@/lib/formatters";
import type { Product } from "@/types/product";

export function StockBarcodeScanner() {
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
                  Scanner de code-barres magasin
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-400">
                  Émulation lecteur optique USB ou saisie manuelle (EAN-13, Code 128, SKU).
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
                placeholder="Scannez ou saisissez un code-barres / SKU (ex: 194552593742)..."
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
                    Effacer
                  </Button>
                )}
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => setCameraOpen(true)}
                  className="h-8 w-8 text-slate-300 hover:bg-slate-700 hover:text-white"
                  aria-label="Scanner avec la caméra"
                  title="Scanner avec la caméra"
                >
                  <Camera className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleScan(scanQuery)}
                  className="h-8 px-3 text-xs bg-[#155DFC] hover:bg-[#155DFC]/90 text-white"
                >
                  Scanner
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
              title="Scanner un article du stock"
              description="Visez le code-barres sur l'article ou sur son carton."
            />
          </div>

          <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
            {/* MATCH FOUND */}
            {matchedProduct && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="flex items-start gap-4">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-1">
                    <Image
                      src={matchedProduct.images[0] || "/images/products/placeholder.svg"}
                      alt={matchedProduct.name}
                      fill
                      className="object-contain"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs bg-slate-50 font-normal">
                        {matchedProduct.category}
                      </Badge>
                      <Badge
                        className={`text-xs ${
                          matchedProduct.quantity === 0
                            ? "bg-rose-100 text-rose-800 border-rose-200"
                            : matchedProduct.quantity <= matchedProduct.alertThreshold
                            ? "bg-amber-100 text-amber-800 border-amber-200"
                            : "bg-emerald-100 text-emerald-800 border-emerald-200"
                        }`}
                      >
                        {matchedProduct.quantity === 0
                          ? "Rupture de stock"
                          : matchedProduct.quantity <= matchedProduct.alertThreshold
                          ? `Stock faible (${matchedProduct.quantity})`
                          : `En stock (${matchedProduct.quantity})`}
                      </Badge>
                    </div>

                    <h4 className="mt-1 font-semibold text-slate-900 leading-snug">
                      {matchedProduct.name}
                    </h4>

                    <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5 font-mono">
                        <Tag className="h-3 w-3 text-slate-400" />
                        <span>SKU: {matchedProduct.sku}</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono">
                        <span>Code: {matchedProduct.barcode}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3 w-3 text-slate-400" />
                        <span className="truncate">{matchedProduct.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-medium text-slate-900">
                        <span>Prix vente: {formatCurrency(matchedProduct.salePrice)} TTC</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick actions for this product */}
                <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setEntryModalOpen(true)}
                    className="h-9 gap-1.5 border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    Entrée (+)
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setExitModalOpen(true)}
                    disabled={matchedProduct.quantity <= 0}
                    className="h-9 gap-1.5 border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                  >
                    <MinusCircle className="h-3.5 w-3.5" />
                    Sortie (-)
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setAdjustModalOpen(true)}
                    className="h-9 gap-1.5 border-indigo-200 text-indigo-700 hover:bg-indigo-50 hover:text-indigo-800"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Ajuster (=)
                  </Button>

                  <Button
                    asChild
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-9 gap-1.5 text-slate-600 hover:text-slate-900"
                  >
                    <Link
                      href={`/products/${matchedProduct.id}`}
                      onClick={() => setScannerOpen(false)}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Voir fiche
                    </Link>
                  </Button>
                </div>
              </div>
            )}

            {/* NOT FOUND ALERT */}
            {hasSearched && !matchedProduct && (
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-center">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 text-rose-600 mb-2">
                  <PackageX className="h-5 w-5" />
                </div>
                <h4 className="font-semibold text-rose-900 text-sm">
                  Aucun article trouvé pour &quot;{scanQuery}&quot;
                </h4>
                <p className="mt-1 text-xs text-rose-700 max-w-sm mx-auto">
                  Vérifiez le code-barres scanné ou créez une nouvelle fiche produit dans le catalogue.
                </p>
                <div className="mt-3 flex items-center justify-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleReset}
                    className="h-8 gap-1.5 text-xs bg-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Réessayer
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    className="h-8 gap-1.5 text-xs bg-[#155DFC] hover:bg-blue-700 text-white"
                  >
                    <Link
                      href={`/products/new?barcode=${encodeURIComponent(scanQuery.trim())}`}
                      onClick={() => setScannerOpen(false)}
                    >
                      Créer le produit avec ce code
                    </Link>
                  </Button>
                </div>
              </div>
            )}

            {/* RECENT SCANS LIST */}
            {recentScans.length > 0 && (
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> Scans récents de la session
                  </span>
                  <span>{recentScans.length} article(s)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {recentScans.map((prod) => (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => handleQuickSelectRecent(prod)}
                      className={`flex items-center gap-2.5 rounded-lg border p-2 text-left transition-colors ${
                        matchedProduct?.id === prod.id
                          ? "border-blue-500 bg-blue-50/50"
                          : "border-slate-200 bg-slate-50/50 hover:bg-slate-100/70"
                      }`}
                    >
                      <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded border border-slate-200 bg-white">
                        <Image
                          src={prod.images[0] || "/images/products/placeholder.svg"}
                          alt={prod.name}
                          fill
                          className="object-contain p-0.5"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-slate-900">
                          {prod.name}
                        </p>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500">
                          <span className="font-mono">{prod.sku}</span>
                          <span>•</span>
                          <span className="font-semibold text-slate-700">
                            Stock: {prod.quantity}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-slate-50 border-t border-slate-200 p-3.5 flex items-center justify-between text-xs text-slate-500">
            <span>Astuce : appuyez sur &apos;Entrée&apos; ou scannez directement au lecteur USB.</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleOpenChange(false)}
            >
              Fermer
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
