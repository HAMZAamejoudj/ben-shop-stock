"use client";

import * as React from "react";
import Link from "next/link";
import { Plus, Upload, Download, Printer, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useProductsStore } from "@/stores/products-store";
import { ImportProductsModal } from "./import-products-modal";
import { BarcodePrintModal } from "./barcode-print-modal";

export function ProductsHeader() {
  const { products } = useProductsStore();
  const [importOpen, setImportOpen] = React.useState(false);
  const [bulkPrintOpen, setBulkPrintOpen] = React.useState(false);

  // Functional CSV export of all current catalog products
  const handleExportCSV = () => {
    if (products.length === 0) {
      toast.error("Aucun produit à exporter.");
      return;
    }

    const headers =
      "SKU,Nom,Marque,Catégorie,Sous-catégorie,Prix Achat HT,Prix Vente TTC,Quantite,Seuil,Garantie,Fournisseur,Statut\n";
    const rows = products
      .map(
        (p) =>
          `"${p.sku}","${p.name}","${p.brand}","${p.category}","${p.subCategory}",${p.purchasePrice},${p.salePrice},${p.quantity},${p.alertThreshold},"${p.warranty}","${p.supplier}","${p.status}"`
      )
      .join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `catalogue_produits_benallainfo_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`${products.length} produit(s) exporté(s) en CSV.`);
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Title and Subtitle */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111B35] dark:text-white">
              Produits
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-semibold text-[#155DFC] border border-blue-200/60 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900">
              <Sparkles className="h-3 w-3" />
              Catalogue Retail
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400">
            Gérez votre catalogue, vos prix et vos articles en stock.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Imprimer des étiquettes */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setBulkPrintOpen(true)}
            className="h-9 rounded-xl text-xs gap-1.5 font-medium"
          >
            <Printer className="h-3.5 w-3.5 text-slate-500" />
            <span className="hidden sm:inline">Imprimer des étiquettes</span>
            <span className="sm:hidden">Étiquettes</span>
          </Button>

          {/* Exporter CSV */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            className="h-9 rounded-xl text-xs gap-1.5 font-medium"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            <span className="hidden sm:inline">Exporter CSV</span>
            <span className="sm:hidden">Export</span>
          </Button>

          {/* Importer des produits */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setImportOpen(true)}
            className="h-9 rounded-xl text-xs gap-1.5 font-medium"
          >
            <Upload className="h-3.5 w-3.5 text-slate-500" />
            <span className="hidden sm:inline">Importer des produits</span>
            <span className="sm:hidden">Import</span>
          </Button>

          {/* Ajouter un produit */}
          <Button
            asChild
            size="sm"
            className="h-9 rounded-xl bg-[#155DFC] hover:bg-[#1047c7] text-white shadow-sm shadow-blue-500/20 text-xs gap-1.5 font-semibold"
          >
            <Link href="/products/new">
              <Plus className="h-4 w-4" />
              <span>Ajouter un produit</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Import Modal */}
      <ImportProductsModal open={importOpen} onOpenChange={setImportOpen} />

      {/* Bulk Print Modal (First product by default for quick test) */}
      {products.length > 0 && (
        <BarcodePrintModal
          product={products[0]}
          open={bulkPrintOpen}
          onOpenChange={setBulkPrintOpen}
        />
      )}
    </>
  );
}
