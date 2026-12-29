"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Copy,
  Edit2,
  Trash2,
  Printer,
  CheckCircle2,
  Barcode as BarcodeIcon,
  Minus,
  Plus,
  Package,
  Clock,
  ExternalLink,
  ShoppingCart,
  Boxes,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { formatCurrency, formatPercent } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { useProductsStore } from "@/stores/products-store";
import { useInventoryStore } from "@/stores/inventory-store";
import { formatDateTime } from "@/lib/formatters";
import { BarcodeLabel, type LabelSize } from "./barcode-label";
import { BarcodePrintModal } from "./barcode-print-modal";
import { MOCK_MOVEMENTS } from "@/data/mock/products-data";

interface ProductDetailViewProps {
  productId: string;
}

export function ProductDetailView({ productId }: ProductDetailViewProps) {
  const router = useRouter();
  const { getProduct, deleteProduct, duplicateProduct, products } = useProductsStore();
  const allInventoryMovements = useInventoryStore((state) => state.movements);

  const product = getProduct(productId);

  const [activeImageIndex, setActiveImageIndex] = React.useState<number>(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState<boolean>(false);
  const [printModalOpen, setPrintModalOpen] = React.useState<boolean>(false);

  // Label inline controls
  const [labelQty, setLabelQty] = React.useState<number>(12);
  const [labelSize, setLabelSize] = React.useState<LabelSize>("58x40");

  if (!product) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center max-w-md mx-auto space-y-4 dark:border-slate-800 dark:bg-[#0B1528]">
        <Package className="h-10 w-10 text-amber-500 mx-auto" />
        <h2 className="text-lg font-bold text-[#111B35] dark:text-white">
          Produit introuvable
        </h2>
        <p className="text-xs text-slate-500">
          Cette référence n&apos;existe plus ou le catalogue a été réinitialisé.
        </p>
        <Button asChild variant="outline" className="rounded-xl text-xs">
          <Link href="/products">
            <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
            Retour à la liste des produits
          </Link>
        </Button>
      </div>
    );
  }

  // Stock movements from live inventory store with fallback
  const storeMovementsForProduct = allInventoryMovements.filter(
    (m) => m.productId === product.id
  );

  const movements =
    storeMovementsForProduct.length > 0
      ? storeMovementsForProduct.map((m) => ({
          id: m.id,
          productId: m.productId,
          date: formatDateTime(m.createdAt),
          type: m.quantityDelta > 0 ? "reception" : "sale",
          typeLabel: m.typeLabel,
          quantity: m.quantityDelta,
          stockAfter: m.newQuantity,
          reference: m.reference,
          user: m.user,
        }))
      : MOCK_MOVEMENTS[product.id] || [
          {
            id: "mov-def-1",
            productId: product.id,
            date: "28 janv. 2025 à 10:24",
            type: "reception",
            typeLabel: "Stock initial",
            quantity: product.quantity,
            stockAfter: product.quantity,
            reference: "INV-INIT-2025",
            user: "Yassine B.",
          },
        ];

  // Financial calculations
  const effectivePrice = product.promotionalPrice || product.salePrice;
  const salePriceHT = effectivePrice / (1 + product.vatRate / 100);
  const marginDH = salePriceHT - product.purchasePrice;
  const marginRate = salePriceHT > 0 ? (marginDH / salePriceHT) * 100 : 0;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copié dans le presse-papier.`);
  };

  const handleDuplicate = () => {
    const dup = duplicateProduct(product.id);
    if (dup) {
      toast.success(`Produit dupliqué avec succès : "${dup.name}"`, {
        description: `Nouveau SKU généré : ${dup.sku}`,
      });
      router.push(`/products/${dup.id}`);
    }
  };

  const handleDelete = () => {
    deleteProduct(product.id);
    toast.success(`Le produit "${product.name}" a été supprimé.`);
    router.push("/products");
  };

  // Associated accessories (other accessories from catalog)
  const accessories = products
    .filter((p) => p.id !== product.id && (p.type === "accessory" || p.category.includes("Accessoires")))
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link
              href="/products"
              className="inline-flex items-center gap-1 hover:text-[#155DFC] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Produits</span>
            </Link>
            <span>&gt;</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300 truncate max-w-xs">
              {product.name}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111B35] dark:text-white">
            Fiche produit
          </h1>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDuplicate}
            className="h-9 rounded-xl text-xs gap-1.5 font-medium"
          >
            <Copy className="h-3.5 w-3.5 text-slate-500" />
            <span>Dupliquer</span>
          </Button>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-9 rounded-xl text-xs gap-1.5 font-medium"
          >
            <Link href={`/products/${product.id}/edit`}>
              <Edit2 className="h-3.5 w-3.5 text-slate-500" />
              <span>Modifier</span>
            </Link>
          </Button>

          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setDeleteDialogOpen(true)}
            className="h-9 rounded-xl text-xs gap-1.5 font-medium"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Supprimer</span>
          </Button>
        </div>
      </div>

      {/* Top Grid: Gallery & Main Info (Left) + Pricing Card (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Gallery & General Info (8 cols) */}
        <Card className="lg:col-span-8 rounded-2xl border-[#E8EEF5] bg-white p-6 shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Gallery: Thumbnails (2 cols) + Large Image (5 cols) */}
            <div className="md:col-span-5 flex gap-3">
              {/* Vertical Thumbnail List */}
              {product.images.length > 1 && (
                <div className="flex flex-col gap-2 shrink-0">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={cn(
                        "h-12 w-12 rounded-xl border-2 p-0.5 overflow-hidden transition-all bg-white dark:bg-slate-900",
                        activeImageIndex === idx
                          ? "border-[#155DFC] ring-2 ring-blue-500/20"
                          : "border-slate-200 hover:border-slate-300 dark:border-slate-800"
                      )}
                    >
                      {/* eslint-disable-next-js/no-img-element */}
                      <img
                        src={img}
                        alt={`Miniature ${idx + 1}`}
                        className="h-full w-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=200&q=80";
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Main Display Image */}
              <div className="relative flex-1 h-64 rounded-2xl border border-slate-100 bg-slate-50/50 p-4 flex items-center justify-center dark:border-slate-800 dark:bg-slate-900/50">
                {/* eslint-disable-next-js/no-img-element */}
                <img
                  src={
                    product.images[activeImageIndex] ||
                    product.images[0] ||
                    "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400&q=80"
                  }
                  alt={product.name}
                  className="h-full w-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400&q=80";
                  }}
                />
              </div>
            </div>

            {/* General Info Details (7 cols) */}
            <div className="md:col-span-7 space-y-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    {product.status === "active" ? "Actif" : "Inactif"}
                  </span>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#155DFC] border border-blue-200/60 dark:bg-blue-950/40 dark:text-blue-300">
                    {product.brand}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {product.subCategory || product.category}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-[#111B35] leading-snug dark:text-white">
                  {product.name}
                </h2>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed dark:text-slate-400">
                  {product.shortDescription}
                </p>
              </div>

              {/* Metadata Key-Value Grid */}
              <div className="space-y-2.5 text-xs border-t border-slate-100 pt-3 dark:border-slate-800">
                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-400">SKU référence :</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      {product.sku}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(product.sku, "SKU")}
                      className="text-slate-400 hover:text-[#155DFC]"
                      title="Copier le SKU"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {product.serialNumber && (
                  <div className="flex items-center justify-between py-1">
                    <span className="text-slate-400">IMEI / N° de série :</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {product.serialNumber}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(product.serialNumber || "", "Numéro de série")}
                        className="text-slate-400 hover:text-[#155DFC]"
                        title="Copier le N° de série"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-400">Catégorie :</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {product.category} &gt; {product.subCategory}
                  </span>
                </div>

                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-400">Fournisseur :</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {product.supplier}
                  </span>
                </div>

                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-400">Stock actuel :</span>
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "font-bold px-2 py-0.5 rounded-full text-[11px] border",
                        product.quantity > product.alertThreshold
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400"
                          : product.quantity > 0
                          ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400"
                          : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400"
                      )}
                    >
                      {product.quantity} unité{product.quantity > 1 ? "s" : ""}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      (Seuil : {product.alertThreshold})
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-400">Emplacement :</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {product.location}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Pricing & Commercial Card (4 cols) */}
        <Card className="lg:col-span-4 rounded-2xl border-[#E8EEF5] bg-white p-5 shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528] space-y-4">
          <CardHeader className="p-0 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
                Données financières
              </CardTitle>
              <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md dark:bg-slate-800">
                DH Maroc
              </span>
            </div>
          </CardHeader>

          <CardContent className="p-0 space-y-3">
            <div className="flex items-center justify-between py-1 text-xs">
              <span className="text-slate-500">Prix d&apos;achat (HT) :</span>
              <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                {formatCurrency(product.purchasePrice)}
              </span>
            </div>

            <div className="flex items-center justify-between py-1 text-xs">
              <span className="text-slate-500">Prix de vente (TTC) :</span>
              <div className="flex flex-col items-end">
                <span className="font-mono font-extrabold text-[#155DFC] text-sm">
                  {formatCurrency(product.promotionalPrice || product.salePrice)}
                </span>
                {product.promotionalPrice && (
                  <span className="font-mono text-[10px] line-through text-slate-400">
                    {formatCurrency(product.salePrice)}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between py-1 text-xs">
              <span className="text-slate-500">Taux de TVA :</span>
              <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
                {product.vatRate} %
              </span>
            </div>

            {/* Margin Calculation Box */}
            <div className="rounded-xl bg-emerald-50/80 border border-emerald-200/80 p-4 space-y-2 dark:bg-emerald-950/30 dark:border-emerald-900 mt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-900 dark:text-emerald-300">
                  Marge brute estimée :
                </span>
                <span className="font-mono text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                  {formatCurrency(marginDH)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-emerald-200/50 dark:border-emerald-900/50">
                <span className="text-emerald-800 dark:text-emerald-300">Taux de marge :</span>
                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  {formatPercent(marginRate, false)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400 pt-2">
              <span>Garantie : {product.warranty}</span>
              <span>Dispo : {product.availability === "in_stock" ? "En stock" : "Sur commande"}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Middle Row: Barcode & Label Print Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Code-barres produit */}
        <Card className="rounded-2xl border-[#E8EEF5] bg-white p-5 shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528] space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <BarcodeIcon className="h-4 w-4 text-[#155DFC]" />
              <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
                Code-barres produit
              </CardTitle>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400">
              <CheckCircle2 className="h-3 w-3" />
              Code-barres valide
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 bg-slate-50/70 rounded-xl border border-slate-100 dark:bg-slate-900/50 dark:border-slate-800">
            <div className="scale-90 origin-left">
              <BarcodeLabel
                name={product.name}
                sku={product.sku}
                barcode={product.barcode || product.sku}
                price={product.salePrice}
                showPrice={true}
                size="40x30"
              />
            </div>

            <div className="space-y-1 text-xs">
              <p className="text-slate-400 text-[11px]">Norme : Code 128 (Standard POS)</p>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-sm text-[#111B35] dark:text-white">
                  {product.barcode}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(product.barcode, "Code-barres")}
                  className="text-slate-400 hover:text-[#155DFC]"
                  title="Copier le code-barres"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </Card>

        {/* Impression d'étiquettes */}
        <Card className="rounded-2xl border-[#E8EEF5] bg-white p-5 shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528] space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Printer className="h-4 w-4 text-[#155DFC]" />
              <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
                Impression d&apos;étiquettes
              </CardTitle>
            </div>
            <span className="text-[10px] text-slate-400">Imprimante thermique</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-500">Quantité</span>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={() => setLabelQty((q) => Math.max(1, q - 1))}
                  className="h-8 w-8 rounded-lg"
                >
                  <Minus className="h-3.5 w-3.5" />
                </Button>
                <span className="w-12 text-center font-bold text-sm">{labelQty}</span>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={() => setLabelQty((q) => q + 1)}
                  className="h-8 w-8 rounded-lg"
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-500">Format étiquette</span>
              <Select
                value={labelSize}
                onValueChange={(val) => setLabelSize(val as LabelSize)}
              >
                <SelectTrigger className="h-8 rounded-lg text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="58x40">Standard (58 × 40 mm)</SelectItem>
                  <SelectItem value="50x30">Compact (50 × 30 mm)</SelectItem>
                  <SelectItem value="40x30">Mini (40 × 30 mm)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <Button
              type="button"
              onClick={() => setPrintModalOpen(true)}
              className="flex-1 h-9 rounded-xl bg-[#155DFC] hover:bg-[#1047c7] text-white text-xs gap-1.5 font-semibold"
            >
              <Printer className="h-3.5 w-3.5" />
              Imprimer l&apos;étiquette ({labelQty})
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => {
                const newCode = `${Math.floor(100000000000 + Math.random() * 900000000000)}`;
                toast.success(`Nouveau code 128 généré : ${newCode}`);
              }}
              className="h-9 rounded-xl text-xs gap-1.5"
            >
              <BarcodeIcon className="h-3.5 w-3.5 text-slate-500" />
              Régénérer
            </Button>
          </div>
        </Card>
      </div>

      {/* Bottom Section: Tabs for Stock History, Sales History, Associated Accessories */}
      <Card className="rounded-2xl border-[#E8EEF5] bg-white p-5 shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
        <Tabs defaultValue="stock-history" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="stock-history" className="gap-2">
              <Boxes className="h-3.5 w-3.5" />
              <span>Historique du stock</span>
            </TabsTrigger>
            <TabsTrigger value="sales-history" className="gap-2">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Historique des ventes</span>
            </TabsTrigger>
            <TabsTrigger value="accessories" className="gap-2">
              <ShoppingCart className="h-3.5 w-3.5" />
              <span>Accessoires associés</span>
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Stock History */}
          <TabsContent value="stock-history" className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-[#111B35] dark:text-white">
                  Mouvements de stock pour ce produit
                </h3>
                <p className="text-xs text-slate-400">
                  Journal des réceptions fournisseurs, ventes caisse POS et ajustements.
                </p>
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl dark:bg-slate-800 dark:text-slate-300">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                <span>30 derniers jours</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-100 overflow-hidden dark:border-slate-800">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-100 dark:bg-slate-900/50 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3 text-left font-semibold">Date</th>
                    <th className="py-2.5 px-3 text-left font-semibold">Type de mouvement</th>
                    <th className="py-2.5 px-3 text-center font-semibold">Quantité</th>
                    <th className="py-2.5 px-3 text-center font-semibold">Stock après</th>
                    <th className="py-2.5 px-3 text-left font-semibold">Référence</th>
                    <th className="py-2.5 px-3 text-left font-semibold">Utilisateur</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {movements.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="py-2.5 px-3 font-medium text-slate-700 dark:text-slate-300">
                        {m.date}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border",
                            m.quantity > 0
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400"
                              : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400"
                          )}
                        >
                          {m.typeLabel}
                        </span>
                      </td>
                      <td
                        className={cn(
                          "py-2.5 px-3 text-center font-mono font-bold",
                          m.quantity > 0 ? "text-emerald-600" : "text-red-600"
                        )}
                      >
                        {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-800 dark:text-slate-200">
                        {m.stockAfter}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-500">
                        {m.reference}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                        {m.user}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          {/* Tab 2: Sales History */}
          <TabsContent value="sales-history" className="space-y-3">
            <div className="space-y-0.5">
              <h3 className="text-sm font-bold text-[#111B35] dark:text-white">
                Historique des transactions
              </h3>
              <p className="text-xs text-slate-400">
                Liste des tickets de caisse POS et factures comprenant cet article.
              </p>
            </div>

            <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center space-y-2 dark:border-slate-800">
              <ShoppingCart className="h-8 w-8 text-slate-300 mx-auto" />
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Transactions de caisse synchronisées
              </p>
              <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                Ce produit a été enregistré dans 18 ventes ce mois-ci. Les détails complets des tickets sont disponibles dans le module Ventes.
              </p>
              <Button asChild variant="outline" size="sm" className="rounded-xl text-xs mt-2">
                <Link href="/sales">Consulter le journal des ventes</Link>
              </Button>
            </div>
          </TabsContent>

          {/* Tab 3: Associated Accessories */}
          <TabsContent value="accessories" className="space-y-4">
            <div className="space-y-0.5">
              <h3 className="text-sm font-bold text-[#111B35] dark:text-white">
                Accessoires compatibles souvent achetés ensemble
              </h3>
              <p className="text-xs text-slate-400">
                Suggestions de vente croisée (cross-selling) pour la caisse POS.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {accessories.map((acc) => (
                <div
                  key={acc.id}
                  className="rounded-xl border border-slate-200 p-3 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/50 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-10 w-10 rounded-lg bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0 dark:bg-slate-800 dark:border-slate-700">
                      {/* eslint-disable-next-js/no-img-element */}
                      <img
                        src={acc.images[0] || "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=200&q=80"}
                        alt={acc.name}
                        className="h-full w-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=200&q=80";
                        }}
                      />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-semibold text-[#111B35] truncate dark:text-white">
                        {acc.name}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {acc.sku} • Stock : {acc.quantity}
                      </span>
                      <span className="text-xs font-extrabold text-[#155DFC] mt-0.5">
                        {formatCurrency(acc.salePrice)}
                      </span>
                    </div>
                  </div>

                  <Button
                    asChild
                    variant="outline"
                    size="icon-sm"
                    className="h-8 w-8 rounded-lg shrink-0"
                    title="Voir l'accessoire"
                  >
                    <Link href={`/products/${acc.id}`}>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </Card>

      {/* Barcode Print Modal */}
      <BarcodePrintModal
        product={product}
        open={printModalOpen}
        onOpenChange={setPrintModalOpen}
      />

      {/* Delete Confirmation Modal */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression du produit</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer définitivement la fiche de{" "}
              <strong className="text-slate-900 dark:text-white">
                &ldquo;{product.name}&rdquo;
              </strong>{" "}
              (SKU: {product.sku}) ?
              <br />
              <span className="text-[11px] text-amber-600 block mt-2">
                * Note démo : cette action supprime l&apos;élément en mémoire pour cette session uniquement.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>
              Supprimer le produit
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
