"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { InventoryNav } from "@/components/inventory/inventory-nav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  OutputProductSelector,
  OutputDetailsSection,
} from "@/components/inventory/output-form-sections";
import {
  OutputSummarySidebar,
  OutputConfirmDialog,
} from "@/components/inventory/output-summary-sidebar";
import { useProductsStore } from "@/stores/products-store";
import { useInventoryStore } from "@/stores/inventory-store";
import { useLocale } from "@/lib/i18n";
import { toast } from "sonner";
import type { ExitReason } from "@/types/inventory";

export default function NewStockOutputPage() {
  const { t } = useLocale();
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
  const [location, setLocation] = useState(t("Magasin Principal", "المحل الكبير"));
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
      toast.error(t("Veuillez sélectionner un article.", "ختار شي سلعة."));
      return;
    }

    if (isInvalidQuantity) {
      toast.error(
        t("La quantité sortie doit être supérieure à zéro.", "الكمية خاصها تكون كثر من صفر.")
      );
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
        {
          description: t(
            "Mouvement enregistré dans le journal d'audit.",
            "تسجلات ف كلشي اللي وقع."
          ),
        }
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
                  {t("Sortie manuelle de stock", "سلعة خارجة")}
                </h1>
                <Badge className="bg-rose-100 text-rose-800 border-rose-200">
                  {t("Déstockage / Transfert", "تحييد من الستوك")}
                </Badge>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {t(
                  "Retirez des marchandises du stock magasin avec justification obligatoire et contrôle de disponibilité.",
                  "حيّد سلعة من الستوك. خاصك تقول علاش، والتطبيق ما يخليكش تحيّد كثر من اللي عندك."
                )}
              </p>
            </div>
          </div>
        </div>

        {/* 2-Column Responsive Layout */}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <OutputProductSelector
              products={products}
              selectedProductId={selectedProductId}
              selectedProduct={selectedProduct}
              currentStock={currentStock}
              unitCost={unitCost}
              onSelectProduct={(val) => {
                setSelectedProductId(val);
                setQuantity(1);
              }}
            />

            <OutputDetailsSection
              quantity={quantity}
              currentStock={currentStock}
              reference={reference}
              reason={reason}
              location={location}
              notes={notes}
              onQuantityChange={setQuantity}
              onReferenceChange={setReference}
              onReasonChange={setReason}
              onLocationChange={setLocation}
              onNotesChange={setNotes}
            />
          </div>

          <OutputSummarySidebar
            currentStock={currentStock}
            numQuantity={numQuantity}
            remainingStock={remainingStock}
            financialCost={financialCost}
            isStockInsufficient={isStockInsufficient}
            isInvalidQuantity={isInvalidQuantity}
            isSubmitting={isSubmitting}
            hasProduct={Boolean(selectedProduct)}
            reason={reason}
            reference={reference}
          />
        </form>
      </PageContainer>

      <OutputConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        selectedProduct={selectedProduct}
        numQuantity={numQuantity}
        reason={reason}
        currentStock={currentStock}
        remainingStock={remainingStock}
        isSubmitting={isSubmitting}
        onConfirm={handleConfirmExit}
      />
    </div>
  );
}
