"use client";

import * as React from "react";
import Link from "next/link";
import { Plus, Upload, Download, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useProductsStore } from "@/stores/products-store";
import { useLocale } from "@/lib/i18n";
import { ImportProductsModal } from "./import-products-modal";
import { BarcodePrintModal } from "./barcode-print-modal";

export function ProductsHeader() {
  const { t } = useLocale();
  const { products } = useProductsStore();
  const [importOpen, setImportOpen] = React.useState(false);
  const [bulkPrintOpen, setBulkPrintOpen] = React.useState(false);

  // Functional CSV export of all current catalog products
  const handleExportCSV = () => {
    if (products.length === 0) {
      toast.error(t("Aucun produit à exporter.", "ما كاينة حتى سلعة باش تخرجها."));
      return;
    }

    const headers = t(
      "SKU,Nom,Marque,Catégorie,Sous-catégorie,Prix Achat HT,Prix Vente TTC,Quantite,Seuil,Garantie,Fournisseur,Statut\n",
      "الكود,السمية,الماركة,النوع,النوع الصغير,ثمن الشرا,ثمن البيع,الكمية,حد التنبيه,الݣارونتي,الفورنيسور,الحالة\n"
    );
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
    toast.success(
      t(
        `${products.length} produit(s) exporté(s) en CSV.`,
        `خرجنا ${products.length} ديال السلع ف فيشي Excel.`
      )
    );
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Title and Subtitle */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111B35] dark:text-white">
              {t("Produits", "السلعة ديالك")}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400">
            {t(
              "Gérez votre catalogue, vos prix et vos articles en stock.",
              "هنا كاينة كاع السلعة اللي عندك ف المحل: الأثمنة، شحال باقي ف الستوك، وزيادة سلعة جديدة."
            )}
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
            <span className="hidden sm:inline">{t("Imprimer des étiquettes", "طبع ليتيكيت")}</span>
            <span className="sm:hidden">{t("Étiquettes", "ليتيكيت")}</span>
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
            <span className="hidden sm:inline">{t("Exporter CSV", "خرّج الليستة (Excel)")}</span>
            <span className="sm:hidden">{t("Export", "خرّج")}</span>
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
            <span className="hidden sm:inline">{t("Importer des produits", "دخّل سلعة من فيشي")}</span>
            <span className="sm:hidden">{t("Import", "دخّل")}</span>
          </Button>

          {/* Ajouter un produit */}
          <Button
            asChild
            size="sm"
            className="h-9 rounded-xl bg-[#155DFC] hover:bg-[#1047c7] text-white shadow-sm shadow-blue-500/20 text-xs gap-1.5 font-semibold"
          >
            <Link href="/products/new">
              <Plus className="h-4 w-4" />
              <span>{t("Ajouter un produit", "زيد سلعة جديدة")}</span>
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
