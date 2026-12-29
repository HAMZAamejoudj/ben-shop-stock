"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MinusCircle,
  Tag,
  MapPin,
  FileText,
  Loader2,
  ArrowLeft,
  ShieldAlert,
} from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { InventoryNav } from "@/components/inventory/inventory-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
import { useProductsStore } from "@/stores/products-store";
import { useInventoryStore } from "@/stores/inventory-store";
import { formatCurrency } from "@/lib/formatters";
import { toast } from "sonner";
import type { ExitReason } from "@/types/inventory";

const EXIT_REASONS: { value: ExitReason; label: string; desc: string }[] = [
  {
    value: "Produit endommagé",
    label: "Produit endommagé / SAV",
    desc: "Dégradation, casse ou panne constatée en rayon",
  },
  {
    value: "Usage interne magasin",
    label: "Usage interne magasin",
    desc: "Matériel utilisé pour l'exploitation (poste de caisse, bureau)",
  },
  {
    value: "Transfert / retrait manuel",
    label: "Transfert / retrait manuel",
    desc: "Déplacement vers un autre point de vente ou dépôt",
  },
  {
    value: "Perte / vol",
    label: "Perte / démarque inconnue",
    desc: "Article manquant constaté lors d'un contrôle",
  },
  {
    value: "Retour fournisseur",
    label: "Retour fournisseur",
    desc: "Renvoi pour avoir ou échange constructeur",
  },
  {
    value: "Autre",
    label: "Autre justification",
    desc: "Motif exceptionnel avec justification obligatoire",
  },
];

export default function NewStockOutputPage() {
  const router = useRouter();
  const products = useProductsStore((state) => state.products);
  const recordManualExit = useInventoryStore((state) => state.recordManualExit);

  // Form State
  const [selectedProductId, setSelectedProductId] = useState<string>(
    products[0]?.id || ""
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [reason, setReason] = useState<ExitReason>("Transfert / retrait manuel");
  const [reference, setReference] = useState(() => "SRT-2025-0042");
  const [location, setLocation] = useState("Magasin Principal");
  const [notes, setNotes] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedProduct = products.find((p) => p.id === selectedProductId);

  const currentStock = selectedProduct?.quantity ?? 0;
  const numQuantity = Number(quantity || 0);
  const remainingStock = currentStock - numQuantity;
  const isStockInsufficient = numQuantity > currentStock;
  const isInvalidQuantity = numQuantity <= 0;
  const unitCost = selectedProduct?.purchasePrice || 0;
  const financialCost = numQuantity * unitCost;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedProduct) {
      toast.error("Veuillez sélectionner un article.");
      return;
    }

    if (isInvalidQuantity) {
      toast.error("La quantité sortie doit être supérieure à zéro.");
      return;
    }

    if (isStockInsufficient) {
      toast.error(
        `Opération impossible : le stock disponible (${currentStock}) est insuffisant pour déduire ${numQuantity} unité(s). Le stock négatif est strictement interdit.`
      );
      return;
    }

    if (!notes.trim() && (reason === "Perte / vol" || reason === "Autre")) {
      toast.error("Une note explicative est requise pour ce motif de sortie.");
      return;
    }

    setConfirmOpen(true);
  };

  const handleConfirmExit = () => {
    if (!selectedProduct) return;

    setIsSubmitting(true);
    const result = recordManualExit({
      productId: selectedProduct.id,
      quantity: numQuantity,
      reason,
      location: location || selectedProduct.location,
      reference,
      notes: notes.trim() || undefined,
      user: "Yassine B.",
    });

    setIsSubmitting(false);
    setConfirmOpen(false);

    if (result.success) {
      toast.success(
        `Sortie de -${numQuantity} unité(s) validée pour ${selectedProduct.name}. Nouveau stock: ${remainingStock}.`,
        { description: "Mouvement enregistré dans le journal d'audit." }
      );
      router.push("/inventory");
    } else {
      toast.error(result.error || "Une erreur est survenue lors de la sortie.");
    }
  };

  return (
    <div>
      <InventoryNav />

      <PageContainer className="space-y-6 pt-6">
        {/* Breadcrumb & Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Button asChild variant="outline" size="icon" className="h-9 w-9 border-slate-200">
              <Link href="/inventory">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  Sortie manuelle de stock
                </h1>
                <Badge className="bg-rose-100 text-rose-800 border-rose-200">
                  Déstockage / Transfert
                </Badge>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Retirez des marchandises du stock magasin avec justification obligatoire et contrôle de disponibilité.
              </p>
            </div>
          </div>
        </div>

        {/* 2-Column Responsive Layout */}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Area: Section A & B (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* SECTION A: Choix du produit */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Tag className="h-4 w-4 text-blue-600" />
                <h3 className="font-semibold text-slate-900 text-sm">
                  1. Article concerné par la sortie
                </h3>
              </div>

              <div className="space-y-2">
                <Label htmlFor="exit-product" className="text-xs font-semibold">
                  Sélectionnez le produit dans le catalogue *
                </Label>
                <Select
                  value={selectedProductId}
                  onValueChange={(val) => {
                    setSelectedProductId(val);
                    setQuantity(1);
                  }}
                >
                  <SelectTrigger id="exit-product" className="h-11">
                    <SelectValue placeholder="Choisir un produit..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-64">
                    {products.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name} — Stock disponible: {p.quantity} (SKU: {p.sku})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Product Card Preview */}
              {selectedProduct && (
                <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-1">
                    <Image
                      src={selectedProduct.images[0] || "/images/products/placeholder.svg"}
                      alt={selectedProduct.name}
                      fill
                      className="object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500 font-medium">
                        {selectedProduct.category}
                      </span>
                      <Badge
                        className={
                          currentStock === 0
                            ? "bg-rose-100 text-rose-800 border-rose-200"
                            : currentStock <= selectedProduct.alertThreshold
                            ? "bg-amber-100 text-amber-800 border-amber-200"
                            : "bg-emerald-100 text-emerald-800 border-emerald-200"
                        }
                      >
                        {currentStock === 0
                          ? "Rupture (0)"
                          : currentStock <= selectedProduct.alertThreshold
                          ? `Stock faible (${currentStock})`
                          : `En stock (${currentStock})`}
                      </Badge>
                    </div>

                    <h4 className="mt-1 font-semibold text-slate-900 text-sm line-clamp-1">
                      {selectedProduct.name}
                    </h4>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-600 font-mono">
                      <span>SKU: {selectedProduct.sku}</span>
                      <span>•</span>
                      <span>Code-barres: {selectedProduct.barcode}</span>
                      <span>•</span>
                      <span>Coût unitaire: {formatCurrency(unitCost)} HT</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* SECTION B: Détails de l'opération */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <MinusCircle className="h-4 w-4 text-rose-600" />
                <h3 className="font-semibold text-slate-900 text-sm">
                  2. Paramètres de sortie et motif obligatoire
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="exit-qty" className="text-xs font-semibold">
                    Quantité à déduire *
                  </Label>
                  <Input
                    id="exit-qty"
                    type="number"
                    min="1"
                    max={currentStock > 0 ? currentStock : 1}
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                    className="h-10 text-base font-bold"
                    required
                  />
                  <p className="text-[11px] text-slate-500">
                    Maximum déductible : {currentStock} unité(s)
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="exit-ref-field" className="text-xs font-semibold">
                    Référence bon de sortie *
                  </Label>
                  <Input
                    id="exit-ref-field"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="Ex: SRT-2025-0042"
                    className="h-10 font-mono"
                    required
                  />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <Label htmlFor="exit-reason-select" className="text-xs font-semibold">
                    Motif de la sortie *
                  </Label>
                  <Select
                    value={reason}
                    onValueChange={(val) => setReason(val as ExitReason)}
                  >
                    <SelectTrigger id="exit-reason-select" className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EXIT_REASONS.map((r) => (
                        <SelectItem key={r.value} value={r.value}>
                          <div className="flex flex-col text-left py-0.5">
                            <span className="font-medium text-slate-900">{r.label}</span>
                            <span className="text-[11px] text-slate-500">{r.desc}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <Label htmlFor="exit-loc" className="text-xs font-semibold">
                    Emplacement d&apos;origine du prélèvement
                  </Label>
                  <div className="relative">
                    <Input
                      id="exit-loc"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Ex: Magasin Principal - Rayon PC-02"
                      className="h-10"
                    />
                    <MapPin className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  </div>
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <Label htmlFor="exit-justification" className="text-xs font-semibold">
                    Justification détaillée / Rapport d&apos;incident
                  </Label>
                  <Textarea
                    id="exit-justification"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Précisez la cause exacte, le numéro de ticket SAV, ou la référence du sinistre..."
                    rows={3}
                    className="resize-none text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar: SECTION C & D (Preview & Validation) */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5 sticky top-20">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <FileText className="h-4 w-4 text-rose-600" />
                <h3 className="font-semibold text-slate-900 text-sm">
                  Contrôle & Synthèse
                </h3>
              </div>

              {/* 3-Box Calculation Preview */}
              <div
                className={`rounded-xl border p-3 text-center transition-colors ${
                  isStockInsufficient
                    ? "bg-rose-50 border-rose-300"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <div className="grid grid-cols-3 items-center gap-2">
                  <div>
                    <span className="text-[11px] text-slate-500 font-medium">Actuel</span>
                    <p className="text-lg font-bold text-slate-800">{currentStock}</p>
                  </div>
                  <div>
                    <span className="text-[11px] text-rose-600 font-medium">Déduction</span>
                    <p className="text-lg font-bold text-rose-600">-{numQuantity}</p>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 font-medium">Restant</span>
                    <p
                      className={`text-lg font-bold ${
                        isStockInsufficient
                          ? "text-rose-600 underline"
                          : remainingStock === 0
                          ? "text-amber-600"
                          : "text-slate-900"
                      }`}
                    >
                      {remainingStock}
                    </p>
                  </div>
                </div>

                {financialCost > 0 && (
                  <div className="mt-3 border-t border-slate-200/80 pt-2 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Coût d&apos;acquisition retiré :</span>
                    <span className="font-bold text-slate-900">
                      {formatCurrency(financialCost)} HT
                    </span>
                  </div>
                )}
              </div>

              {/* Negative Stock Warning Banner */}
              {isStockInsufficient && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                  <div>
                    <p className="font-bold">Stock insuffisant</p>
                    <p className="mt-0.5 text-rose-700">
                      La quantité demandée ({numQuantity}) est supérieure au stock disponible ({currentStock}). Le système interdit tout stock négatif.
                    </p>
                  </div>
                </div>
              )}

              {/* Operation details */}
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Opérateur :</span>
                  <span className="font-semibold text-slate-800">Yassine B.</span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Motif :</span>
                  <span className="font-semibold text-slate-800 text-right truncate max-w-[170px]">
                    {reason}
                  </span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Réf. Bon de sortie :</span>
                  <span className="font-mono font-medium text-slate-800">
                    {reference}
                  </span>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={
                    isSubmitting ||
                    !selectedProduct ||
                    isStockInsufficient ||
                    isInvalidQuantity ||
                    currentStock === 0
                  }
                  className="w-full h-11 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm shadow-md shadow-rose-900/10 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Traitement...
                    </>
                  ) : (
                    "Confirmer et valider la sortie"
                  )}
                </Button>
              </div>
            </div>
          </div>
        </form>
      </PageContainer>

      {/* Confirmation Dialog */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex items-center gap-2 text-rose-600">
              <MinusCircle className="h-5 w-5" />
              <AlertDialogTitle>Confirmer la sortie de stock</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="space-y-2 text-xs text-slate-600">
              <p>
                Vous confirmez le retrait manuel de <strong>{numQuantity} unité(s)</strong> de{" "}
                <strong>{selectedProduct?.name}</strong> pour le motif &quot;{reason}&quot;.
              </p>
              <p>
                Le stock magasin passera immédiatement de <strong>{currentStock}</strong> à{" "}
                <strong>{remainingStock}</strong> unité(s). Cette opération sera tracée dans le journal d&apos;audit.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmExit}
              disabled={isSubmitting}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              Confirmer la sortie
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
