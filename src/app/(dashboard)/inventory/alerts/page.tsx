"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  PackageX,
  ShoppingCart,
  Download,
  TrendingUp,
} from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { InventoryNav } from "@/components/inventory/inventory-nav";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useProductsStore } from "@/stores/products-store";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { QuickEntryModal } from "@/components/inventory/quick-entry-modal";
import { AlertsTable } from "@/components/inventory/alerts-table";
import { useLocale } from "@/lib/i18n";
import { toast } from "sonner";
import type { Product } from "@/types/product";

export default function StockAlertsPage() {
  const { t } = useLocale();
  const products = useProductsStore((state) => state.products);

  // Selected product for quick replenishment
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [entryModalOpen, setEntryModalOpen] = useState(false);

  // Identify low stock and out of stock items
  const alertProducts = useMemo(() => {
    return products
      .filter((p) => (p.quantity ?? 0) <= (p.alertThreshold ?? 3))
      .sort((a, b) => {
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
        t("Nom de l'article", "سمية السلعة"),
        t("SKU", "الكود"),
        t("Code-barres", "الكود بار"),
        t("Catégorie", "النوع"),
        t("Stock actuel", "شحال باقي"),
        t("Seuil mini", "حد التنبيه"),
        t("Quantité suggérée", "الكمية المقترحة"),
        t("Fournisseur", "الفورنيسور"),
        t("Prix d'achat HT (DH)", "ثمن الشرا (DH)"),
        t("Budget estimé HT (DH)", "الفلوس المقدرة (DH)"),
        t("Degré d'urgence", "درجة الاستعجال"),
      ];

      const rows = alertProducts.map((p) => {
        const suggested = Math.max(1, p.alertThreshold * 2 - p.quantity);
        const estCost = suggested * (p.purchasePrice || 0);
        const urgency = p.quantity === 0 ? t("Rupture critique", "سالات") : t("Stock faible", "قريبة تسالي");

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

      toast.success(t("Liste de commande fournisseur exportée en CSV.", "خرجنا ليك ليستة الكوموند ف فيشي Excel."));
    } catch {
      toast.error(t("Échec de l'export.", "ما قدرناش نخرجو الفيشي."));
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
                {t("Alertes & Réapprovisionnement", "خاصك تكومندي")}
              </h1>
              <Badge className="bg-amber-100 text-amber-900 border-amber-300">
                {t(
                  `${alertProducts.length} article(s) à réapprovisionner`,
                  `${alertProducts.length} سلعة خاصها كوموند`
                )}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {t(
                "Articles dont le niveau de stock a franchi le seuil de sécurité ou est totalement épuisé.",
                "السلع اللي قريبة تسالي ولا ديجا سالات. كومندي هادو قبل ما يطلبهم الكليان وما تلقاهومش."
              )}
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
              {t("Exporter le bon de commande (CSV)", "خرّج ليستة الكوموند (Excel)")}
            </Button>

            <Button asChild className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs text-xs">
              <Link href="/inventory/receipts/new">
                <ShoppingCart className="h-4 w-4" />
                <span>{t("Créer une réception", "سجّل سلعة داخلة")}</span>
              </Link>
            </Button>
          </div>
        </div>

        {/* 3 Metric Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-rose-800 uppercase tracking-wider">
                {t("Ruptures critiques", "سالات نهائياً")}
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
                <PackageX className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl font-bold tracking-tight text-rose-950 mt-2">
              {formatNumber(outOfStockCount)} {t("articles", "سلعة")}
            </p>
            <p className="text-xs text-rose-700 mt-0.5">
              {t("Articles épuisés (stock = 0)", "ما بقا منهم حتى وحدة")}
            </p>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-800 uppercase tracking-wider">
                {t("Stocks faibles", "قريبة تسالي")}
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                <AlertTriangle className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl font-bold tracking-tight text-amber-950 mt-2">
              {formatNumber(lowStockCount)} {t("articles", "سلعة")}
            </p>
            <p className="text-xs text-amber-700 mt-0.5">
              {t("Articles sous le seuil d'alerte", "نقصو على حد التنبيه ديالهم")}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                {t("Budget réassort suggéré", "شحال خاصك ديال الفلوس")}
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl font-bold tracking-tight text-slate-900 mt-2">
              {formatCurrency(totalEstimatedCostHT)}{" "}
              <span className="text-xs font-normal text-slate-400">{t("HT", "بلا ضريبة")}</span>
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {t(
                `Pour ${totalSuggestedUnits} unités recommandées`,
                `باش تجيب ${totalSuggestedUnits} وحدة`
              )}
            </p>
          </div>
        </div>

        {/* Alerts Table */}
        <AlertsTable
          alertProducts={alertProducts}
          onQuickEntry={(p) => {
            setSelectedProduct(p);
            setEntryModalOpen(true);
          }}
        />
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
