"use client";

import Link from "next/link";
import {
  ScanLine,
  ArrowDownToLine,
  ArrowUpFromLine,
  Download,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useInventoryStore } from "@/stores/inventory-store";
import { useProductsStore } from "@/stores/products-store";
import { toast } from "sonner";

export function InventoryHeader() {
  const setScannerOpen = useInventoryStore((state) => state.setScannerOpen);
  const products = useProductsStore((state) => state.products);

  const handleExportCSV = () => {
    try {
      const headers = [
        "ID",
        "Nom du produit",
        "SKU",
        "Code-barres",
        "Catégorie",
        "Emplacement",
        "Stock actuel",
        "Seuil alerte",
        "Prix achat HT (DH)",
        "Valeur stock HT (DH)",
        "Statut stock",
      ];

      const rows = products.map((p) => {
        const status =
          p.quantity === 0
            ? "Rupture"
            : p.quantity <= p.alertThreshold
            ? "Stock faible"
            : "En stock";
        const valHT = p.quantity * (p.purchasePrice || 0);

        return [
          p.id,
          `"${p.name.replace(/"/g, '""')}"`,
          p.sku,
          p.barcode,
          `"${p.category}"`,
          `"${p.location}"`,
          p.quantity,
          p.alertThreshold,
          p.purchasePrice || 0,
          valHT,
          status,
        ].join(";");
      });

      const csvContent =
        "data:text/csv;charset=utf-8,\uFEFF" + [headers.join(";"), ...rows].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute(
        "download",
        `etat_stock_benalla_${new Date().toISOString().slice(0, 10)}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("État du stock exporté au format CSV (séparateur point-virgule).");
    } catch {
      toast.error("Échec de l'export CSV.");
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Banner: In-memory demo disclaimer */}
      <div className="flex items-center gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-900 shadow-xs">
        <Info className="h-4 w-4 shrink-0 text-amber-700" />
        <p className="flex-1">
          <span className="font-semibold">Mode Démonstration :</span> Les mouvements, réceptions et ajustements de stock sont enregistrés en mémoire et synchronisés en direct avec le catalogue produits et la valorisation du magasin.
        </p>
      </div>

      {/* Main Header Flex */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Gestion du stock
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Suivez les entrées, sorties et mouvements de marchandises de votre magasin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Scanner Button */}
          <Button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="gap-2 bg-[#155DFC] hover:bg-blue-700 text-white shadow-xs cursor-pointer"
          >
            <ScanLine className="h-4 w-4" />
            <span>Scanner un code</span>
          </Button>

          {/* New Receipt */}
          <Button asChild variant="outline" className="gap-2 border-slate-200 text-slate-700 hover:bg-slate-50">
            <Link href="/inventory/receipts/new">
              <ArrowDownToLine className="h-4 w-4 text-emerald-600" />
              <span>Réception de stock</span>
            </Link>
          </Button>

          {/* Manual Exit */}
          <Button asChild variant="outline" className="gap-2 border-slate-200 text-slate-700 hover:bg-slate-50">
            <Link href="/inventory/outputs/new">
              <ArrowUpFromLine className="h-4 w-4 text-rose-600" />
              <span>Sortie manuelle</span>
            </Link>
          </Button>

          {/* Export CSV */}
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleExportCSV}
            title="Exporter l'état du stock en CSV"
            className="border-slate-200 text-slate-600 hover:text-slate-900"
          >
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
