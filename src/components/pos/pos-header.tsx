"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  ScanLine,
  Camera,
  Headphones,
  Smartphone,
  Laptop,
  Gamepad2,
  Cpu,
  Layers,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { usePosStore } from "@/stores/pos-store";
import { useProductsStore } from "@/stores/products-store";
import { useLocale } from "@/lib/i18n";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CameraScannerDialog } from "@/components/shared/camera-scanner-dialog";

interface PosHeaderProps {
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  barcodeInputRef: React.RefObject<HTMLInputElement | null>;
}

const CATEGORY_SHORTCUTS = [
  {
    id: "all",
    labelFr: "Tous les produits",
    labelDarija: "كلشي",
    category: "all",
    icon: Layers,
    color: "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100",
    activeColor: "bg-blue-600 text-white border-blue-600 shadow-sm",
  },
  {
    id: "peripheriques",
    labelFr: "Périphériques",
    labelDarija: "أكسيسوار",
    category: "Périphériques",
    icon: Headphones,
    color: "bg-blue-50/80 text-blue-700 border-blue-200 hover:bg-blue-100/80",
    activeColor: "bg-blue-600 text-white border-blue-600 shadow-sm",
  },
  {
    id: "smartphones",
    labelFr: "Smartphones",
    labelDarija: "تيليفونات",
    category: "Smartphones & Tablettes",
    icon: Smartphone,
    color: "bg-purple-50/80 text-purple-700 border-purple-200 hover:bg-purple-100/80",
    activeColor: "bg-purple-600 text-white border-purple-600 shadow-sm",
  },
  {
    id: "pc-portables",
    labelFr: "PC Portables",
    labelDarija: "بورطابلات",
    category: "PC Portables",
    icon: Laptop,
    color: "bg-emerald-50/80 text-emerald-700 border-emerald-200 hover:bg-emerald-100/80",
    activeColor: "bg-emerald-600 text-white border-emerald-600 shadow-sm",
  },
  {
    id: "pc-bureau-gamer",
    labelFr: "PC Bureau & Gamer",
    labelDarija: "بيسي ݣامر",
    category: "PC Bureau & Gamer",
    icon: Gamepad2,
    color: "bg-orange-50/80 text-orange-700 border-orange-200 hover:bg-orange-100/80",
    activeColor: "bg-orange-600 text-white border-orange-600 shadow-sm",
  },
  {
    id: "composants",
    labelFr: "Composants PC",
    labelDarija: "قطع PC",
    category: "Composants PC",
    icon: Cpu,
    color: "bg-cyan-50/80 text-cyan-700 border-cyan-200 hover:bg-cyan-100/80",
    activeColor: "bg-cyan-600 text-white border-cyan-600 shadow-sm",
  },
];

export function PosHeader({ searchInputRef, barcodeInputRef }: PosHeaderProps) {
  const { t } = useLocale();
  const router = useRouter();
  const [cameraOpen, setCameraOpen] = React.useState(false);
  const {
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    barcodeScanInput,
    setBarcodeScanInput,
    addToCart,
  } = usePosStore();

  const products = useProductsStore((state) => state.products);

  /**
   * Handles one scanned code, whatever read it: the USB wand typing into
   * the field, or the camera.
   *
   * An unknown code is not a dead end. It is almost always an article the
   * shop has not entered yet, so the toast offers to open the product form
   * with the code already filled in.
   */
  const handleScannedCode = React.useCallback(
    (raw: string) => {
      const query = raw.trim().toLowerCase();
      if (!query) return;

      const found =
        products.find((p) => p.barcode.toLowerCase() === query) ||
        products.find((p) => p.sku.toLowerCase() === query) ||
        products.find((p) => p.internalReference.toLowerCase() === query);

      if (found) {
        const res = addToCart(found);
        if (res.success) {
          toast.success(
            t(`Ajouté au panier : ${found.name}`, `تزادت للتيكي: ${found.name}`),
            {
              description: t(
                `SKU : ${found.sku} • Prix : ${found.salePrice} DH`,
                `الكود: ${found.sku} • الثمن: ${found.salePrice} DH`
              ),
            }
          );
        } else {
          toast.error(
            res.error || t("Impossible d'ajouter cet article.", "ما قدرناش نزيدو هاد السلعة.")
          );
        }
      } else {
        toast.error(
          t(
            `Aucun article avec le code ${raw.trim()}`,
            `ما كاينة حتى سلعة بهاد الكود ${raw.trim()}`
          ),
          {
            description: t(
              "Cet article n'est pas encore dans votre catalogue.",
              "هاد السلعة مازال ما كايناش ف الكاطالوݣ ديالك."
            ),
            duration: 8000,
            action: {
              label: t("Créer l'article", "زيدها دابا"),
              onClick: () =>
                router.push(`/products/new?barcode=${encodeURIComponent(raw.trim())}`),
            },
          }
        );
      }

      setBarcodeScanInput("");
      barcodeInputRef.current?.focus();
    },
    [products, addToCart, setBarcodeScanInput, barcodeInputRef, router, t]
  );

  const handleBarcodeSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    handleScannedCode(barcodeScanInput);
  };

  return (
    <div className="space-y-4">
      {/* Page Title & Subtitle */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t("Vente POS", "الكيس")}
          </h1>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
            {t("Caisse Ouverte", "الكيس محلول")}
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          {t(
            "Encaissez une vente rapidement, par recherche, scan de code-barres ou sélection rapide.",
            "بيع بسرعة: قلّب على السلعة، ولا سكاني الكود بار، ولا كليكي عليها نيشان."
          )}
        </p>
      </div>

      {/* Two Search Inputs Row: Product Search + Dedicated Barcode Scanner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Search Input (F3) */}
        <div className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            ref={searchInputRef}
            placeholder={t(
              "Rechercher un produit (nom, référence, marque...)",
              "قلّب على سلعة (السمية، الكود، الماركة…)"
            )}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="ps-9 pe-14 h-11 bg-white border-slate-200 text-sm shadow-xs"
          />
          <div className="pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2">
            <kbd className="rounded bg-slate-100 border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500 shadow-2xs">
              F3
            </kbd>
          </div>
        </div>

        {/* Barcode Scanner Input (F4) */}
        <form onSubmit={handleBarcodeSubmit} className="relative">
          <ScanLine className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-blue-600 animate-pulse" />
          <Input
            ref={barcodeInputRef}
            placeholder={t(
              "Scanner un code-barres / Scannez avec votre douchette...",
              "سكاني الكود بار بالدوشيت ولا بالكاميرا…"
            )}
            value={barcodeScanInput}
            onChange={(e) => setBarcodeScanInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleBarcodeSubmit();
              }
            }}
            className="h-11 border-blue-200 bg-blue-50/40 ps-9 pe-24 font-mono text-sm shadow-xs placeholder:text-slate-400 focus-visible:ring-blue-500"
          />
          <div className="absolute end-2 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
            <kbd className="pointer-events-none hidden rounded border border-blue-300 bg-blue-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-blue-700 shadow-2xs sm:inline-block">
              F4
            </kbd>
            {/* No USB wand on a phone: use its camera. */}
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-8 w-8 shrink-0 text-blue-700 hover:bg-blue-100"
              onClick={() => setCameraOpen(true)}
              aria-label={t("Scanner avec la caméra", "سكاني بالكاميرا")}
              title={t("Scanner avec la caméra", "سكاني بالكاميرا")}
            >
              <Camera className="h-4.5 w-4.5" />
            </Button>
          </div>
        </form>

        <CameraScannerDialog
          open={cameraOpen}
          onOpenChange={setCameraOpen}
          onScan={handleScannedCode}
          title={t("Scanner un article", "سكاني سلعة")}
          description={t(
            "Visez le code-barres sur l'article ou son carton.",
            "وجّه الكاميرا للكود بار اللي على السلعة ولا على الكارطونة."
          )}
        />
      </div>

      {/* Category Shortcut Badges */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {CATEGORY_SHORTCUTS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.category === "all"
              ? categoryFilter === "all"
              : categoryFilter === item.category;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategoryFilter(item.category)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                isActive ? item.activeColor : item.color
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{t(item.labelFr, item.labelDarija)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
