"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PackageCheck, ArrowLeft } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { InventoryNav } from "@/components/inventory/inventory-nav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  MOROCCAN_SUPPLIERS,
  LOCATIONS_FR,
  LOCATIONS_DARIJA,
  ReceiptGeneralSection,
} from "@/components/inventory/receipt-general-section";
import { ReceiptLinesSection } from "@/components/inventory/receipt-lines-section";
import {
  ReceiptSummarySidebar,
  ReceiptConfirmDialog,
} from "@/components/inventory/receipt-summary-sidebar";
import { useProductsStore } from "@/stores/products-store";
import { useInventoryStore } from "@/stores/inventory-store";
import { SerialNumbersDialog } from "@/components/inventory/serial-numbers-dialog";
import { useLocale } from "@/lib/i18n";
import { toast } from "sonner";
import type { StockReceptionLine } from "@/types/inventory";

export default function NewStockReceiptPage() {
  const { t, isDarija } = useLocale();
  const router = useRouter();
  const products = useProductsStore((state) => state.products);
  const recordReception = useInventoryStore((state) => state.recordReception);
  const locations = isDarija ? LOCATIONS_DARIJA : LOCATIONS_FR;

  // Form State
  const [supplier, setSupplier] = useState(MOROCCAN_SUPPLIERS[0]);
  const [reference, setReference] = useState(() => "BL-2025-0891");
  const [orderReference, setOrderReference] = useState(() => "BC-2025-0142");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [location, setLocation] = useState(locations[0]);
  const [notes, setNotes] = useState("");

  // Reception Lines
  const [lines, setLines] = useState<StockReceptionLine[]>([
    {
      id: "line-1",
      productId: products[0]?.id || "prod-001",
      productName: products[0]?.name || "",
      sku: products[0]?.sku || "",
      barcode: products[0]?.barcode || "",
      quantity: 5,
      unitCost: products[0]?.purchasePrice || 8000,
      totalCost: 5 * (products[0]?.purchasePrice || 8000),
      trackingMode: products[0]?.trackingMode || "quantity",
      serials: [],
    },
  ]);

  const [selectedProductIdToAdd, setSelectedProductIdToAdd] = useState<string>("");
  const [activeSerialLineId, setActiveSerialLineId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalUnits = lines.reduce((sum, line) => sum + (line.quantity || 0), 0);
  const totalValueHT = lines.reduce((sum, line) => sum + (line.totalCost || 0), 0);

  const incompleteSerialLines = lines.filter(
    (line) => line.trackingMode === "serial" && (!line.serials || line.serials.length !== line.quantity)
  );

  const handleAddLine = () => {
    if (!selectedProductIdToAdd) {
      toast.error(
        t(
          "Veuillez sélectionner un produit du catalogue à ajouter.",
          "ختار شي سلعة من الكاطالوݣ."
        )
      );
      return;
    }

    const targetProduct = products.find((p) => p.id === selectedProductIdToAdd);
    if (!targetProduct) return;

    if (lines.some((l) => l.productId === targetProduct.id)) {
      toast.info(`Le produit ${targetProduct.name} est déjà dans la liste de réception.`);
      return;
    }

    const newLine: StockReceptionLine = {
      id: `line-${Date.now()}`,
      productId: targetProduct.id,
      productName: targetProduct.name,
      sku: targetProduct.sku,
      barcode: targetProduct.barcode,
      quantity: 1,
      unitCost: targetProduct.purchasePrice || 0,
      totalCost: targetProduct.purchasePrice || 0,
      trackingMode: targetProduct.trackingMode,
      serials: [],
    };

    setLines([...lines, newLine]);
    setSelectedProductIdToAdd("");
    toast.success(`Article ajouté : ${targetProduct.name}`);
  };

  const handleRemoveLine = (id: string) => {
    if (lines.length <= 1) {
      toast.error(
        t(
          "Une réception doit comporter au moins une ligne d'article.",
          "خاص على الأقل سلعة وحدة."
        )
      );
      return;
    }
    setLines(lines.filter((l) => l.id !== id));
  };

  const handleUpdateLineQuantity = (id: string, qty: number) => {
    const validQty = Math.max(1, qty);
    setLines(
      lines.map((l) => {
        if (l.id !== id) return l;
        const total = validQty * l.unitCost;
        const adjustedSerials = l.trackingMode === "serial" ? l.serials.slice(0, validQty) : [];
        return {
          ...l,
          quantity: validQty,
          totalCost: total,
          serials: adjustedSerials,
        };
      })
    );
  };

  const handleUpdateLineUnitCost = (id: string, cost: number) => {
    const validCost = Math.max(0, cost);
    setLines(
      lines.map((l) =>
        l.id === id
          ? {
              ...l,
              unitCost: validCost,
              totalCost: l.quantity * validCost,
            }
          : l
      )
    );
  };

  const handleSaveSerialsForLine = (lineId: string, serials: string[]) => {
    setLines(lines.map((l) => (l.id === lineId ? { ...l, serials } : l)));
  };

  const activeLine = lines.find((l) => l.id === activeSerialLineId);

  const handleSubmit = () => {
    if (!supplier) {
      toast.error("Le fournisseur est obligatoire.");
      return;
    }
    if (!reference) {
      toast.error(
        t(
          "La référence du bon de livraison (BL) est obligatoire.",
          "رقم البون ديال الليفريزون واجب."
        )
      );
      return;
    }
    if (lines.length === 0) {
      toast.error(
        t(
          "Veuillez ajouter au moins un produit à la réception.",
          "زيد على الأقل سلعة وحدة."
        )
      );
      return;
    }
    if (incompleteSerialLines.length > 0) {
      toast.error(
        t(
          `Veuillez compléter la saisie des numéros de série pour : ${incompleteSerialLines
            .map((l) => l.productName)
            .join(", ")}`,
          `كمّل رقام السيري ديال: ${incompleteSerialLines
            .map((l) => l.productName)
            .join(", ")}`
        )
      );
      return;
    }

    setConfirmOpen(true);
  };

  const handleConfirmReception = () => {
    setIsSubmitting(true);

    const result = recordReception({
      supplier,
      reference,
      orderReference: orderReference || undefined,
      date,
      location,
      notes: notes.trim() || undefined,
      lines,
      user: "Yassine B.",
    });

    setIsSubmitting(false);
    setConfirmOpen(false);

    if (result.success) {
      toast.success(
        `Réception ${reference} validée avec succès ! ${totalUnits} unité(s) ajoutée(s) au stock.`,
        { description: t("Catalogue synchronisé en direct.", "الستوك تبدل دابا نيشان.") }
      );
      router.push("/inventory");
    } else {
      toast.error(
        result.error ||
          t("Une erreur est survenue lors de la réception.", "وقعات شي مشكلة.")
      );
    }
  };

  return (
    <div>
      <InventoryNav />

      <PageContainer className="space-y-6 pt-6">
        {/* Top breadcrumb & header */}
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
                  {t("Réception de stock", "سلعة داخلة")}
                </h1>
                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
                  {t("Entrée fournisseur", "من عند الفورنيسور")}
                </Badge>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {t(
                  "Enregistrez les livraisons, vérifiez les quantités et tracez les numéros de série / IMEI.",
                  "سجّل السلعة اللي وصلاتك، تأكد من الكميات، وكتب رقام السيري / IMEI إلا كانو."
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/inventory")}
              disabled={isSubmitting}
            >
              {t("Annuler", "بلاتي")}
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || lines.length === 0}
              className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
            >
              <PackageCheck className="h-4 w-4" />
              <span>{t("Valider la réception", "دخّلها للستوك")}</span>
            </Button>
          </div>
        </div>

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <ReceiptGeneralSection
              supplier={supplier}
              reference={reference}
              orderReference={orderReference}
              date={date}
              location={location}
              notes={notes}
              locations={locations}
              onSupplierChange={setSupplier}
              onReferenceChange={setReference}
              onOrderReferenceChange={setOrderReference}
              onDateChange={setDate}
              onLocationChange={setLocation}
              onNotesChange={setNotes}
            />

            <ReceiptLinesSection
              lines={lines}
              products={products}
              totalUnits={totalUnits}
              selectedProductIdToAdd={selectedProductIdToAdd}
              onSelectProductToAdd={setSelectedProductIdToAdd}
              onAddLine={handleAddLine}
              onRemoveLine={handleRemoveLine}
              onUpdateQuantity={handleUpdateLineQuantity}
              onUpdateUnitCost={handleUpdateLineUnitCost}
              onOpenSerialDialog={setActiveSerialLineId}
            />
          </div>

          <ReceiptSummarySidebar
            supplier={supplier}
            reference={reference}
            location={location}
            linesCount={lines.length}
            totalUnits={totalUnits}
            totalValueHT={totalValueHT}
            incompleteSerialCount={incompleteSerialLines.length}
            isSubmitting={isSubmitting}
            onSubmit={handleSubmit}
          />
        </div>
      </PageContainer>

      {activeLine && (
        <SerialNumbersDialog
          open={Boolean(activeSerialLineId)}
          onOpenChange={(open) => !open && setActiveSerialLineId(null)}
          productName={activeLine.productName}
          expectedQuantity={activeLine.quantity}
          initialSerials={activeLine.serials || []}
          onSave={(serials) => handleSaveSerialsForLine(activeLine.id, serials)}
        />
      )}

      <ReceiptConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        reference={reference}
        supplier={supplier}
        totalUnits={totalUnits}
        totalValueHT={totalValueHT}
        isSubmitting={isSubmitting}
        onConfirm={handleConfirmReception}
      />
    </div>
  );
}
