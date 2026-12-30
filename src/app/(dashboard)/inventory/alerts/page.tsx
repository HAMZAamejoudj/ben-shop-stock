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
        "سمية السلعة",
        "الكود",
        "الكود بار",
        "النوع",
        "شحال باقي",
        "حد التنبيه",
        "الكمية المقترحة",
        "الفورنيسور",
        "ثمن الشرا (DH)",
        "الفلوس المقدرة (DH)",
        "درجة الاستعجال",
      ];

      const rows = alertProducts.map((p) => {
        const suggested = Math.max(1, p.alertThreshold * 2 - p.quantity);
        const estCost = suggested * (p.purchasePrice || 0);
        const urgency = p.quantity === 0 ? "سالات" : "قريبة تسالي";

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

      toast.success("خرجنا ليك ليستة الكوموند ف فيشي Excel.");
    } catch {
      toast.error("ما قدرناش نخرجو الفيشي.");
    }
  };

  return (
    <div>
      <InventoryNav />

      <PageContainer dir="rtl" className="space-y-6 pt-6">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                خاصك تكومندي
              </h1>
              <Badge className="bg-amber-100 text-amber-900 border-amber-300">
                {alertProducts.length} سلعة خاصها كوموند
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              السلع اللي قريبة تسالي ولا ديجا سالات. كومندي هادو قبل ما يطلبهم الكليان وما تلقاهومش.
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
              خرّج ليستة الكوموند (Excel)
            </Button>

            <Button asChild className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs text-xs">
              <Link href="/inventory/receipts/new">
                <ShoppingCart className="h-4 w-4" />
                <span>سجّل سلعة داخلة</span>
              </Link>
            </Button>
          </div>
        </div>

        {/* 3 Metric Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-rose-800 uppercase tracking-wider">
                سالات نهائياً
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
                <PackageX className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl font-bold tracking-tight text-rose-950 mt-2">
              {formatNumber(outOfStockCount)} سلعة
            </p>
            <p className="text-xs text-rose-700 mt-0.5">
              ما بقا منهم حتى وحدة
            </p>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-800 uppercase tracking-wider">
                قريبة تسالي
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                <AlertTriangle className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl font-bold tracking-tight text-amber-950 mt-2">
              {formatNumber(lowStockCount)} سلعة
            </p>
            <p className="text-xs text-amber-700 mt-0.5">
              نقصو على حد التنبيه ديالهم
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                شحال خاصك ديال الفلوس
              </span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl font-bold tracking-tight text-slate-900 mt-2">
              {formatCurrency(totalEstimatedCostHT)} <span className="text-xs font-normal text-slate-400">بلا ضريبة</span>
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              باش تجيب {totalSuggestedUnits} وحدة
            </p>
          </div>
        </div>

        {/* Alerts Table */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 text-sm">
              السلع اللي خاصها كوموند ({alertProducts.length})
            </h3>
            <span className="text-xs text-slate-500">
              محسوب على اللي باقي ف الستوك وحد التنبيه اللي حطيتي لكل سلعة.
            </span>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/80">
                <TableRow>
                  <TableHead className="w-[300px]">السلعة</TableHead>
                  <TableHead className="w-[150px]">الكود / الكود بار</TableHead>
                  <TableHead className="w-[110px] text-center">شحال باقي</TableHead>
                  <TableHead className="w-[90px] text-center">حد التنبيه</TableHead>
                  <TableHead className="w-[130px] text-center">كومندي شحال</TableHead>
                  <TableHead className="w-[170px]">الفورنيسور</TableHead>
                  <TableHead className="w-[130px] text-right">شحال غتخسّر</TableHead>
                  <TableHead className="w-[130px] text-center">مستعجل؟</TableHead>
                  <TableHead className="w-[120px] text-right">خدمات</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {alertProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-44 text-center">
                      <div className="flex flex-col items-center justify-center space-y-2 text-slate-400">
                        <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                        <p className="text-sm font-semibold text-slate-700">
                          كلشي مزيان، ما خاصك تكومندي والو!
                        </p>
                        <p className="text-xs text-slate-500">
                          ما كاينة حتى سلعة نقصات على حد التنبيه.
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
                            <div dir="auto" className="min-w-0 flex-1">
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
                            +{suggestedQty}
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
                              سالات
                            </Badge>
                          ) : (
                            <Badge className="bg-amber-100 text-amber-800 border-amber-200 text-[10px] font-semibold">
                              قريبة تسالي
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
                              title="كومندي دابا"
                            >
                              <PlusCircle className="h-3.5 w-3.5 mr-1" />
                              زيد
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
