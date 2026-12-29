"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  PackageX,
  ShoppingCart,
  PlusCircle,
  ExternalLink,
  Download,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { InventoryNav } from "@/components/inventory/inventory-nav";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useProductsStore } from "@/stores/products-store";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { QuickEntryModal } from "@/components/inventory/quick-entry-modal";
import { toast } from "sonner";
import type { Product } from "@/types/product";

export default function StockAlertsPage() {
  const products = useProductsStore((state) => state.products);

  // Selected product for quick replenishment
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [entryModalOpen, setEntryModalOpen] = useState(false);

  // Identify low stock and out of stock items
  const alertProducts = useMemo(() => {
    return products
      .filter((p) => (p.quantity ?? 0) <= (p.alertThreshold ?? 3))
      .sort((a, b) => {
        // Out of stock first, then by lowest quantity
        if (a.quantity === 0 && b.quantity !== 0) return -1;
        if (b.quantity === 0 && a.quantity !== 0) return 1;
        return a.quantity - b.quantity;
      });
  }, [products]);

  const outOfStockCount = alertProducts.filter((p) => p.quantity === 0).length;
  const lowStockCount = alertProducts.filter((p) => p.quantity > 0).length;

  const totalSuggestedUnits = alertProducts.reduce((sum, p) => {
    const suggested = Math.max(1, p.alertThreshold * 2 - p.quantity);
    return sum + suggested;
  }, 0);

  const totalEstimatedCostHT = alertProducts.reduce((sum, p) => {
    const suggested = Math.max(1, p.alertThreshold * 2 - p.quantity);
    return sum + suggested * (p.purchasePrice || 0);
  }, 0);

  const handleExportReorderList = () => {
    try {
      const headers = [
        "Nom de l'article",
        "SKU",
        "Code-barres",
        "Catégorie",
        "Stock actuel",
        "Seuil mini",
        "Quantité suggérée",
        "Fournisseur",
        "Prix d'achat HT (DH)",
        "Budget estimé HT (DH)",
        "Degré d'urgence",
      ];

      const rows = alertProducts.map((p) => {
        const suggested = Math.max(1, p.alertThreshold * 2 - p.quantity);
        const estCost = suggested * (p.purchasePrice || 0);
        const urgency = p.quantity === 0 ? "Rupture critique" : "Stock faible";

        return [
          `"${p.name.replace(/"/g, '""')}"`,
          p.sku,
          p.barcode,
          `"${p.category}"`,
          p.quantity,
          p.alertThreshold,
          suggested,
          `"${p.supplier || "Distributeur"}"`,
          p.purchasePrice || 0,
          estCost,
          urgency,
        ].join(";");
      });

      const csvContent =
        "data:text/csv;charset=utf-8,\uFEFF" + [headers.join(";"), ...rows].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute(
        "download",
        `liste_reapprovisionnement_benalla_${new Date().toISOString().slice(0, 10)}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Liste de commande fournisseur exportée en CSV.");
    } catch {
      toast.error("Échec de l'export.");
    }
  };

  return (
    <div>
      <InventoryNav />

      <PageContainer className="space-y-6 pt-6">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Alertes & Réapprovisionnement
              </h1>
              <Badge className="bg-amber-100 text-amber-900 border-amber-300">
                {alertProducts.length} article(s) à réapprovisionner
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Articles dont le niveau de stock a franchi le seuil de sécurité ou est totalement épuisé.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleExportReorderList}
              className="gap-2 border-slate-200 text-slate-700 hover:bg-slate-50 text-xs"
            >
              <Download className="h-4 w-4" />
              Exporter le bon de commande (CSV)
            </Button>

            <Button asChild className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs text-xs">
              <Link href="/inventory/receipts/new">
                <ShoppingCart className="h-4 w-4" />
                <span>Créer une réception</span>
              </Link>
            </Button>
          </div>
        </div>

        {/* 3 Metric Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-rose-800 uppercase tracking-wider">
                Ruptures critiques
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
                <PackageX className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl font-bold tracking-tight text-rose-950 mt-2">
              {formatNumber(outOfStockCount)} articles
            </p>
            <p className="text-xs text-rose-700 mt-0.5">
              Articles épuisés (stock = 0)
            </p>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-800 uppercase tracking-wider">
                Stocks faibles
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                <AlertTriangle className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl font-bold tracking-tight text-amber-950 mt-2">
              {formatNumber(lowStockCount)} articles
            </p>
            <p className="text-xs text-amber-700 mt-0.5">
              Articles sous le seuil d&apos;alerte
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Budget réassort suggéré
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl font-bold tracking-tight text-slate-900 mt-2">
              {formatCurrency(totalEstimatedCostHT)} <span className="text-xs font-normal text-slate-400">HT</span>
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Pour {totalSuggestedUnits} unités recommandées
            </p>
          </div>
        </div>

        {/* Alerts Table */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 text-sm">
              Articles nécessitant une commande ({alertProducts.length})
            </h3>
            <span className="text-xs text-slate-500">
              Calculé à partir du stock actuel et des seuils de réapprovisionnement configurés.
            </span>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/80">
                <TableRow>
                  <TableHead className="w-[300px]">Article</TableHead>
                  <TableHead className="w-[150px]">SKU / Code-barres</TableHead>
                  <TableHead className="w-[110px] text-center">Niveau actuel</TableHead>
                  <TableHead className="w-[90px] text-center">Seuil mini</TableHead>
                  <TableHead className="w-[130px] text-center">Quantité suggérée</TableHead>
                  <TableHead className="w-[170px]">Fournisseur habituel</TableHead>
                  <TableHead className="w-[130px] text-right">Budget estimé (HT)</TableHead>
                  <TableHead className="w-[130px] text-center">Urgence</TableHead>
                  <TableHead className="w-[120px] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {alertProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-44 text-center">
                      <div className="flex flex-col items-center justify-center space-y-2 text-slate-400">
                        <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                        <p className="text-sm font-semibold text-slate-700">
                          Tous vos stocks sont à des niveaux optimaux !
                        </p>
                        <p className="text-xs text-slate-500">
                          Aucun article sous le seuil d&apos;alerte pour le moment.
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  alertProducts.map((p) => {
                    const isZero = p.quantity === 0;
                    const suggestedQty = Math.max(1, p.alertThreshold * 2 - p.quantity);
                    const estimatedCost = suggestedQty * (p.purchasePrice || 0);

                    return (
                      <TableRow
                        key={p.id}
                        className={`transition-colors ${
                          isZero ? "bg-rose-50/25 hover:bg-rose-50/40" : "hover:bg-slate-50/60"
                        }`}
                      >
                        {/* Article */}
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-1">
                              <Image
                                src={p.images[0] || "/images/products/placeholder.svg"}
                                alt={p.name}
                                fill
                                className="object-contain"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <Link
                                href={`/products/${p.id}`}
                                className="font-semibold text-slate-900 hover:text-[#155DFC] line-clamp-1 text-xs transition-colors"
                              >
                                {p.name}
                              </Link>
                              <span className="text-[11px] text-slate-400 block truncate">
                                {p.category}
                              </span>
                            </div>
                          </div>
                        </TableCell>

                        {/* SKU / Barcode */}
                        <TableCell>
                          <div className="font-mono text-xs">
                            <span className="font-semibold text-slate-800">{p.sku}</span>
                            <span className="block text-[11px] text-slate-400">{p.barcode}</span>
                          </div>
                        </TableCell>

                        {/* Stock actuel */}
                        <TableCell className="text-center font-bold">
                          <span
                            className={
                              isZero
                                ? "text-rose-600 font-extrabold text-sm"
                                : "text-amber-600 text-sm"
                            }
                          >
                            {p.quantity}
                          </span>
                          <span className="text-xs text-slate-400 ml-1 font-normal">u.</span>
                        </TableCell>

                        {/* Alert Threshold */}
                        <TableCell className="text-center font-mono text-xs text-slate-600">
                          {p.alertThreshold}
                        </TableCell>

                        {/* Suggested Quantity */}
                        <TableCell className="text-center">
                          <span className="inline-flex items-center justify-center font-bold font-mono text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded px-2.5 py-0.5">
                            +{suggestedQty} u.
                          </span>
                        </TableCell>

                        {/* Supplier */}
                        <TableCell className="text-xs text-slate-700">
                          <span className="truncate block max-w-[170px]" title={p.supplier || "Disty Technologies Maroc"}>
                            {p.supplier || "Disty Technologies Maroc"}
                          </span>
                        </TableCell>

                        {/* Estimated Cost */}
                        <TableCell className="text-right font-medium text-xs text-slate-900">
                          {formatCurrency(estimatedCost)}
                        </TableCell>

                        {/* Urgency Badge */}
                        <TableCell className="text-center">
                          {isZero ? (
                            <Badge className="bg-rose-100 text-rose-800 border-rose-200 text-[10px] font-bold">
                              Rupture critique
                            </Badge>
                          ) : (
                            <Badge className="bg-amber-100 text-amber-800 border-amber-200 text-[10px] font-semibold">
                              Stock faible
                            </Badge>
                          )}
                        </TableCell>

                        {/* Quick Action */}
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedProduct(p);
                                setEntryModalOpen(true);
                              }}
                              className="h-7 px-2 text-xs border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                              title="Réapprovisionner immédiatement"
                            >
                              <PlusCircle className="h-3.5 w-3.5 mr-1" />
                              Entrée
                            </Button>

                            <Button
                              asChild
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 text-slate-400 hover:text-slate-700"
                              title="Fiche produit"
                            >
                              <Link href={`/products/${p.id}`}>
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Link>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </PageContainer>

      {/* Quick Entry Replenishment Modal */}
      <QuickEntryModal
        product={selectedProduct}
        open={entryModalOpen}
        onOpenChange={setEntryModalOpen}
      />
    </div>
  );
}
