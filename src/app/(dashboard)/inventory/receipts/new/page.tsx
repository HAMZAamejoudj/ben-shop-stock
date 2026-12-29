"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownToLine,
  Plus,
  Trash2,
  Barcode,
  Calendar,
  Building2,
  FileCheck2,
  AlertCircle,
  CheckCircle2,
  PackageCheck,
  Loader2,
  ArrowLeft,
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
import { SerialNumbersDialog } from "@/components/inventory/serial-numbers-dialog";
import { toast } from "sonner";
import type { StockReceptionLine } from "@/types/inventory";

const MOROCCAN_SUPPLIERS = [
  "Disty Technologies Maroc",
  "Disway Maroc",
  "Apple Distributeur FR",
  "Lenovo Maroc",
  "Logicom Maroc",
  "DabaDoc Tech Supply",
  "Ingram Micro North Africa",
  "Autre fournisseur",
];

const LOCATIONS = [
  "Magasin Principal",
  "Magasin Principal - Rayon PC-01",
  "Magasin Principal - Rayon PC-02",
  "Vitrine Sécurisée - Rayon A1",
  "Vitrine Sécurisée - Rayon A2",
  "Réserve Centrale - Étagère 1",
  "Réserve Centrale - Étagère 2",
];

export default function NewStockReceiptPage() {
  const router = useRouter();
  const products = useProductsStore((state) => state.products);
  const recordReception = useInventoryStore((state) => state.recordReception);

  // Form State
  const [supplier, setSupplier] = useState(MOROCCAN_SUPPLIERS[0]);
  const [reference, setReference] = useState(() => "BL-2025-0891");
  const [orderReference, setOrderReference] = useState(() => "BC-2025-0142");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [location, setLocation] = useState(LOCATIONS[0]);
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

  // Product Selection for adding a new line
  const [selectedProductIdToAdd, setSelectedProductIdToAdd] = useState<string>("");

  // Serial Number Modal for specific line
  const [activeSerialLineId, setActiveSerialLineId] = useState<string | null>(null);

  // Confirmation dialog
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Totals calculations
  const totalUnits = lines.reduce((sum, line) => sum + (line.quantity || 0), 0);
  const totalValueHT = lines.reduce((sum, line) => sum + (line.totalCost || 0), 0);

  // Check if any serial-tracked line has missing serials
  const incompleteSerialLines = lines.filter(
    (line) => line.trackingMode === "serial" && (!line.serials || line.serials.length !== line.quantity)
  );

  const handleAddLine = () => {
    if (!selectedProductIdToAdd) {
      toast.error("Veuillez sélectionner un produit du catalogue à ajouter.");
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
      toast.error("Une réception doit comporter au moins une ligne d'article.");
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
        // if quantity changes, adjust or reset serials if trackingMode === "serial"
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
    setLines(
      lines.map((l) => (l.id === lineId ? { ...l, serials } : l))
    );
  };

  const activeLine = lines.find((l) => l.id === activeSerialLineId);

  const handleSubmit = () => {
    if (!supplier) {
      toast.error("Le fournisseur est obligatoire.");
      return;
    }
    if (!reference) {
      toast.error("La référence du bon de livraison (BL) est obligatoire.");
      return;
    }
    if (lines.length === 0) {
      toast.error("Veuillez ajouter au moins un produit à la réception.");
      return;
    }
    if (incompleteSerialLines.length > 0) {
      toast.error(
        `Veuillez compléter la saisie des numéros de série pour : ${incompleteSerialLines
          .map((l) => l.productName)
          .join(", ")}`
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
        { description: "Catalogue synchronisé en direct." }
      );
      router.push("/inventory");
    } else {
      toast.error(result.error || "Une erreur est survenue lors de la réception.");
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
                  Réception de stock
                </h1>
                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
                  Entrée fournisseur
                </Badge>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Enregistrez les livraisons, vérifiez les quantités et tracez les numéros de série / IMEI.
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
              Annuler
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || lines.length === 0}
              className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
            >
              <PackageCheck className="h-4 w-4" />
              <span>Valider la réception</span>
            </Button>
          </div>
        </div>

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Left Area: Sections A & B (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* SECTION A: Informations générales */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Building2 className="h-4 w-4 text-blue-600" />
                <h3 className="font-semibold text-slate-900 text-sm">
                  1. Informations du bon de livraison & fournisseur
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="rec-supplier" className="text-xs font-semibold">
                    Fournisseur *
                  </Label>
                  <Select value={supplier} onValueChange={setSupplier}>
                    <SelectTrigger id="rec-supplier" className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {MOROCCAN_SUPPLIERS.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="rec-ref" className="text-xs font-semibold">
                    Réf. Bon de livraison (BL) *
                  </Label>
                  <Input
                    id="rec-ref"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="Ex: BL-2025-0891"
                    className="h-10 font-mono"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="rec-order" className="text-xs font-semibold">
                    Réf. Bon de commande (BC)
                  </Label>
                  <Input
                    id="rec-order"
                    value={orderReference}
                    onChange={(e) => setOrderReference(e.target.value)}
                    placeholder="Ex: BC-2025-0142"
                    className="h-10 font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="rec-date" className="text-xs font-semibold">
                    Date de réception *
                  </Label>
                  <div className="relative">
                    <Input
                      id="rec-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="h-10"
                    />
                    <Calendar className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  </div>
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <Label htmlFor="rec-location" className="text-xs font-semibold">
                    Emplacement de destination en magasin
                  </Label>
                  <Select value={location} onValueChange={setLocation}>
                    <SelectTrigger id="rec-location" className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LOCATIONS.map((loc) => (
                        <SelectItem key={loc} value={loc}>
                          {loc}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <Label htmlFor="rec-notes" className="text-xs font-semibold">
                    Observations / Notes de livraison
                  </Label>
                  <Textarea
                    id="rec-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex: Colis intacts, contrôlé sous scellé avec le transporteur..."
                    rows={2}
                    className="resize-none text-xs"
                  />
                </div>
              </div>
            </div>

            {/* SECTION B: Lignes de réception */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <ArrowDownToLine className="h-4 w-4 text-emerald-600" />
                  <h3 className="font-semibold text-slate-900 text-sm">
                    2. Articles reçus ({lines.length} ligne{lines.length > 1 ? "s" : ""})
                  </h3>
                </div>
                <span className="text-xs text-slate-500 font-medium">
                  {totalUnits} unité(s) au total
                </span>
              </div>

              {/* Add Product Line Bar */}
              <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-2 border border-slate-200">
                <div className="flex-1">
                  <Select
                    value={selectedProductIdToAdd}
                    onValueChange={setSelectedProductIdToAdd}
                  >
                    <SelectTrigger className="h-10 bg-white border-slate-200">
                      <SelectValue placeholder="Sélectionnez un produit du catalogue à ajouter..." />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                      {products.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name} ({p.sku}) — Stock actuel: {p.quantity}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  type="button"
                  onClick={handleAddLine}
                  disabled={!selectedProductIdToAdd}
                  className="h-10 bg-[#155DFC] hover:bg-blue-700 text-white gap-1.5 shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  Ajouter
                </Button>
              </div>

              {/* Lines list */}
              <div className="space-y-3">
                {lines.map((line, index) => {
                  const product = products.find((p) => p.id === line.productId);
                  const isSerial = line.trackingMode === "serial";
                  const serialsCount = line.serials ? line.serials.length : 0;
                  const isSerialComplete = isSerial && serialsCount === line.quantity;

                  return (
                    <div
                      key={line.id}
                      className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3 transition-colors hover:border-slate-300"
                    >
                      {/* Line header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                            {index + 1}
                          </span>
                          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded border border-slate-200 bg-slate-50 p-1">
                            <Image
                              src={product?.images[0] || "/images/products/placeholder.svg"}
                              alt={line.productName}
                              fill
                              className="object-contain"
                            />
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-slate-900 line-clamp-1">
                              {line.productName}
                            </h4>
                            <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                              <span>SKU: {line.sku}</span>
                              <span>•</span>
                              <span>Stock actuel: {product?.quantity ?? 0}</span>
                            </div>
                          </div>
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveLine(line.id)}
                          className="h-8 w-8 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      {/* Line values grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-slate-100 pt-2.5">
                        <div className="space-y-1">
                          <Label className="text-[11px] font-semibold text-slate-500">
                            Quantité livrée *
                          </Label>
                          <Input
                            type="number"
                            min="1"
                            value={line.quantity}
                            onChange={(e) =>
                              handleUpdateLineQuantity(
                                line.id,
                                parseInt(e.target.value) || 1
                              )
                            }
                            className="h-9 font-semibold text-sm"
                          />
                        </div>

                        <div className="space-y-1">
                          <Label className="text-[11px] font-semibold text-slate-500">
                            Prix d&apos;achat unitaire (HT en DH) *
                          </Label>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={line.unitCost}
                            onChange={(e) =>
                              handleUpdateLineUnitCost(
                                line.id,
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className="h-9 font-mono text-sm"
                          />
                        </div>

                        <div className="space-y-1 flex flex-col justify-end">
                          <Label className="text-[11px] font-semibold text-slate-500">
                            Total ligne (HT)
                          </Label>
                          <div className="h-9 flex items-center justify-end px-3 rounded-md bg-slate-50 border border-slate-200 font-bold text-sm text-slate-900">
                            {formatCurrency(line.totalCost)}
                          </div>
                        </div>
                      </div>

                      {/* SECTION C: Serial number trigger if serial-tracked */}
                      {isSerial && (
                        <div className="flex items-center justify-between rounded-lg bg-blue-50/70 border border-blue-200/70 p-2.5 text-xs">
                          <div className="flex items-center gap-2">
                            <Barcode className="h-4 w-4 text-blue-600" />
                            <span className="font-medium text-blue-900">
                              Traçabilité unitaire requise :
                            </span>
                            <Badge
                              className={
                                isSerialComplete
                                  ? "bg-emerald-100 text-emerald-800 border-emerald-300 font-semibold"
                                  : "bg-amber-100 text-amber-800 border-amber-300 font-semibold"
                              }
                            >
                              {serialsCount} / {line.quantity} numéros saisis
                            </Badge>
                          </div>

                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setActiveSerialLineId(line.id)}
                            className="h-7 text-xs bg-white text-blue-700 border-blue-300 hover:bg-blue-50"
                          >
                            {isSerialComplete ? "Modifier séries" : "Saisir les séries"}
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Sidebar: SECTION D (Synthesis & Validation) */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-5 sticky top-20">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <FileCheck2 className="h-4 w-4 text-emerald-600" />
                <h3 className="font-semibold text-slate-900 text-sm">
                  Synthèse de la réception
                </h3>
              </div>

              {/* Key numbers */}
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between py-1 border-b border-slate-100 text-xs">
                  <span className="text-slate-500">Fournisseur :</span>
                  <span className="font-semibold text-slate-800 truncate max-w-[170px]">
                    {supplier}
                  </span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-slate-100 text-xs">
                  <span className="text-slate-500">Réf. Bon de livraison :</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {reference}
                  </span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-slate-100 text-xs">
                  <span className="text-slate-500">Emplacement :</span>
                  <span className="font-medium text-slate-800 truncate max-w-[170px]">
                    {location}
                  </span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-slate-100 text-xs">
                  <span className="text-slate-500">Nombre de références :</span>
                  <span className="font-bold text-slate-800">{lines.length}</span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-600 font-medium">Total articles reçus :</span>
                  <span className="text-base font-bold text-slate-900">
                    {totalUnits} unités
                  </span>
                </div>

                <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200">
                  <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
                    Valeur totale de l&apos;arrivage (HT)
                  </span>
                  <p className="text-2xl font-bold text-emerald-600 mt-1">
                    {formatCurrency(totalValueHT)}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    TVA applicable selon réglementation marocaine
                  </p>
                </div>
              </div>

              {/* Status checklist */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Fournisseur et document renseignés</span>
                </div>

                <div className="flex items-center gap-2 text-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Lignes de produits vérifiées ({lines.length})</span>
                </div>

                <div className="flex items-center gap-2 text-slate-700">
                  {incompleteSerialLines.length === 0 ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
                  )}
                  <span
                    className={
                      incompleteSerialLines.length > 0
                        ? "text-amber-800 font-medium"
                        : "text-slate-700"
                    }
                  >
                    {incompleteSerialLines.length === 0
                      ? "Tous les numéros de série sont complets"
                      : `${incompleteSerialLines.length} article(s) en attente de numéros`}
                  </span>
                </div>
              </div>

              {/* Validation Action */}
              <div className="pt-2">
                <Button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting || lines.length === 0 || incompleteSerialLines.length > 0}
                  className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md shadow-emerald-900/10 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Traitement en cours...
                    </>
                  ) : (
                    "Valider et intégrer au stock"
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </PageContainer>

      {/* Serial numbers dialog for active line */}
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

      {/* Confirmation Alert Dialog */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex items-center gap-2 text-emerald-600">
              <PackageCheck className="h-5 w-5" />
              <AlertDialogTitle>Confirmer la réception de marchandise</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="space-y-2 text-xs text-slate-600">
              <p>
                Vous êtes sur le point d&apos;enregistrer la réception <strong>{reference}</strong> de{" "}
                <strong>{supplier}</strong> pour un total de <strong>{totalUnits} article(s)</strong> d&apos;une valeur de{" "}
                <strong>{formatCurrency(totalValueHT)} HT</strong>.
              </p>
              <p>
                Ces articles seront immédiatement ajoutés au stock actif de vos magasins et répercutés dans les fiches produits.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmReception}
              disabled={isSubmitting}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Confirmer et mettre à jour le stock
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
