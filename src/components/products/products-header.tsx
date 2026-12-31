"use client";

import * as React from "react";
import Link from "next/link";
import { Plus, Upload, Download, Printer, Package, MoreVertical } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useProductsStore } from "@/stores/products-store";
import { useLocale } from "@/lib/i18n";
import { ImportProductsModal } from "./import-products-modal";
import { BarcodePrintModal } from "./barcode-print-modal";

export function ProductsHeader() {
  const { t } = useLocale();
  const { products } = useProductsStore();
  const [importOpen, setImportOpen] = React.useState(false);
  const [bulkPrintOpen, setBulkPrintOpen] = React.useState(false);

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Title and Subtitle */}
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-blue-50 text-[#155DFC] flex items-center justify-center shrink-0 dark:bg-blue-950/60 dark:text-blue-400">
              <Package className="h-4.5 w-4.5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111B35] dark:text-white truncate">
              {t("Produits", "السلعة ديالك")}
            </h1>
          </div>
          <p className="text-xs text-[#64748B] dark:text-slate-400 hidden sm:block">
            {t(
              "Gérez votre catalogue, vos prix et vos articles en stock.",
              "تسيير جميع السلع، الكميات، الأثمنة والمعلومات التقنية."
            )}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Desktop 1280px+ Full Secondary Buttons */}
          <div className="hidden xl:flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setBulkPrintOpen(true)}
              className="h-9 rounded-xl text-xs gap-1.5 font-medium"
            >
              <Printer className="h-3.5 w-3.5 text-slate-500" />
              <span>{t("Imprimer", "طباعة")}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              className="h-9 rounded-xl text-xs gap-1.5 font-medium"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" />
              <span>{t("Exporter (Excel)", "استيراد / تصدير (Excel)")}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setImportOpen(true)}
              className="h-9 rounded-xl text-xs gap-1.5 font-medium"
            >
              <Upload className="h-3.5 w-3.5 text-slate-500" />
              <span>{t("Importer", "إدخال Excel")}</span>
            </Button>
          </div>

          {/* Below 1280px: Compact Secondary Actions Menu */}
          <div className="xl:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 w-11 md:h-9 md:w-9 p-0 rounded-xl"
                  aria-label={t("Plus d'actions", "خيارات أخرى")}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-lg">
                <DropdownMenuItem
                  onClick={() => setBulkPrintOpen(true)}
                  className="flex items-center gap-2 cursor-pointer text-xs py-2.5"
                >
                  <Printer className="h-4 w-4 text-slate-400" />
                  <span>{t("Imprimer étiquettes", "طباعة ليتيكيت")}</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleExportCSV}
                  className="flex items-center gap-2 cursor-pointer text-xs py-2.5"
                >
                  <Download className="h-4 w-4 text-slate-400" />
                  <span>{t("Exporter CSV", "تصدير Excel")}</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setImportOpen(true)}
                  className="flex items-center gap-2 cursor-pointer text-xs py-2.5"
                >
                  <Upload className="h-4 w-4 text-slate-400" />
                  <span>{t("Importer des produits", "استيراد من Excel")}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Primary Add Product Button (44px height on mobile) */}
          <Button
            asChild
            className="h-11 md:h-9 rounded-xl bg-[#155DFC] hover:bg-[#1047c7] text-white shadow-sm shadow-blue-500/20 text-xs px-3.5 sm:px-4 gap-1.5 font-semibold"
          >
            <Link href="/products/new">
              <Plus className="h-4 w-4" />
              <span>{t("Ajouter un produit", "إضافة سلعة")}</span>
            </Link>
          </Button>
        </div>
      </div>

      <ImportProductsModal open={importOpen} onOpenChange={setImportOpen} />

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
