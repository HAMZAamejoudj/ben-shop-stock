"use client";

import { useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Filter,
  Download,
  ArrowUpRight,
  ArrowDownLeft,
  SlidersHorizontal,
  RotateCcw,
  Eye,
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
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useInventoryStore } from "@/stores/inventory-store";
import { useProductsStore } from "@/stores/products-store";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import { MovementDetailDialog } from "@/components/inventory/movement-detail-dialog";
import { toast } from "sonner";
import type { StockMovement } from "@/types/inventory";

function MovementsContent() {
  const searchParams = useSearchParams();
  const initialProductParam = searchParams.get("product") || "all";

  const movements = useInventoryStore((state) => state.movements);
  const products = useProductsStore((state) => state.products);

  // Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [productFilter, setProductFilter] = useState<string>(initialProductParam);
  const [periodFilter, setPeriodFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Selected movement for inspection dialog
  const [selectedMovement, setSelectedMovement] = useState<StockMovement | null>(null);

  // Filter movements
  const filteredMovements = useMemo(() => {
    const now = new Date().getTime();

    return movements.filter((mov) => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchRef = mov.reference.toLowerCase().includes(q);
        const matchName = mov.productName.toLowerCase().includes(q);
        const matchSku = mov.sku.toLowerCase().includes(q);
        const matchReason = mov.reason.toLowerCase().includes(q);
        const matchUser = mov.user.toLowerCase().includes(q);
        if (!matchRef && !matchName && !matchSku && !matchReason && !matchUser) {
          return false;
        }
      }

      // Movement Type
      if (typeFilter !== "all" && mov.type !== typeFilter) {
        return false;
      }

      // Product
      if (productFilter !== "all" && mov.productId !== productFilter) {
        return false;
      }

      // Period
      if (periodFilter !== "all") {
        const movTime = new Date(mov.createdAt).getTime();
        const diffDays = (now - movTime) / (1000 * 60 * 60 * 24);

        if (periodFilter === "today" && diffDays > 1) return false;
        if (periodFilter === "7d" && diffDays > 7) return false;
        if (periodFilter === "30d" && diffDays > 30) return false;
      }

      return true;
    });
  }, [movements, searchQuery, typeFilter, productFilter, periodFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredMovements.length / itemsPerPage) || 1;
  const paginatedMovements = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredMovements.slice(start, start + itemsPerPage);
  }, [filteredMovements, currentPage, itemsPerPage]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setTypeFilter("all");
    setProductFilter("all");
    setPeriodFilter("all");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    typeFilter !== "all" ||
    productFilter !== "all" ||
    periodFilter !== "all";

  const handleExportCSV = () => {
    try {
      const headers = [
        "Date",
        "Référence",
        "Type",
        "Produit",
        "SKU",
        "Variation",
        "Stock Avant",
        "Stock Après",
        "Prix Achat HT",
        "Impact Total HT",
        "Motif",
        "Emplacement",
        "Utilisateur",
      ];

      const rows = filteredMovements.map((m) => [
        `"${m.createdAt}"`,
        m.reference,
        m.typeLabel,
        `"${m.productName.replace(/"/g, '""')}"`,
        m.sku,
        m.quantityDelta,
        m.previousQuantity,
        m.newQuantity,
        m.unitCost,
        m.totalCostDelta,
        `"${m.reason.replace(/"/g, '""')}"`,
        `"${m.location}"`,
        m.user,
      ].join(";"));

      const csvContent =
        "data:text/csv;charset=utf-8,\uFEFF" + [headers.join(";"), ...rows].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute(
        "download",
        `journal_mouvements_stock_${new Date().toISOString().slice(0, 10)}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("Journal des mouvements exporté au format CSV.");
    } catch {
      toast.error("Échec de l'export.");
    }
  };

  return (
    <PageContainer className="space-y-6 pt-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Journal des mouvements
            </h1>
            <Badge className="bg-blue-100 text-blue-800 border-blue-200">
              {filteredMovements.length} opérations
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Historique immuable de toutes les réceptions, sorties manuelles, ajustements et stocks initiaux.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleExportCSV}
            className="gap-2 border-slate-200 text-slate-700 hover:bg-slate-50 text-xs"
          >
            <Download className="h-4 w-4" />
            Exporter CSV
          </Button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Filtrer par réf., produit, SKU, motif, utilisateur..."
              className="pl-9 h-10 border-slate-200 text-sm"
            />
          </div>

          {/* Selectors */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Period */}
            <div className="w-36">
              <Select
                value={periodFilter}
                onValueChange={(val) => {
                  setPeriodFilter(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="h-10 border-slate-200 text-xs">
                  <SelectValue placeholder="Période" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes dates</SelectItem>
                  <SelectItem value="today">Aujourd&apos;hui</SelectItem>
                  <SelectItem value="7d">7 derniers jours</SelectItem>
                  <SelectItem value="30d">30 derniers jours</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Type */}
            <div className="w-44">
              <Select
                value={typeFilter}
                onValueChange={(val) => {
                  setTypeFilter(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="h-10 border-slate-200 text-xs">
                  <SelectValue placeholder="Type de mouvement" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les types</SelectItem>
                  <SelectItem value="PURCHASE_RECEIPT">Réception fournisseur</SelectItem>
                  <SelectItem value="MANUAL_IN">Entrée manuelle</SelectItem>
                  <SelectItem value="MANUAL_OUT">Sortie manuelle</SelectItem>
                  <SelectItem value="DAMAGE_OUT">Sortie dommage / SAV</SelectItem>
                  <SelectItem value="REPAIR_PART">Pièce atelier réparation</SelectItem>
                  <SelectItem value="ADJUSTMENT">Ajustement d&apos;inventaire</SelectItem>
                  <SelectItem value="INITIAL_STOCK">Stock initial</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Product */}
            <div className="w-52">
              <Select
                value={productFilter}
                onValueChange={(val) => {
                  setProductFilter(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="h-10 border-slate-200 text-xs">
                  <SelectValue placeholder="Produit" />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  <SelectItem value="all">Tous les articles</SelectItem>
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                className="h-10 gap-1.5 text-xs text-slate-600 hover:text-slate-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Réinitialiser
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Movement Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/80">
              <TableRow>
                <TableHead className="w-[130px]">Date & Heure</TableHead>
                <TableHead className="w-[130px]">Référence</TableHead>
                <TableHead className="w-[140px]">Type d&apos;opération</TableHead>
                <TableHead className="w-[200px]">Article</TableHead>
                <TableHead className="w-[80px] text-right">Variation</TableHead>
                <TableHead className="w-[100px] text-center">Stock (Av. → Ap.)</TableHead>
                <TableHead className="w-[110px] text-right">Impact valeur (HT)</TableHead>
                <TableHead className="w-[150px]">Motif / Justification</TableHead>
                <TableHead className="w-[90px]">Utilisateur</TableHead>
                <TableHead className="w-[70px] text-right">Détail</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {paginatedMovements.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="h-44 text-center">
                    <div className="flex flex-col items-center justify-center space-y-2 text-slate-400">
                      <Filter className="h-8 w-8 text-slate-300" />
                      <p className="text-sm font-medium text-slate-600">
                        Aucun mouvement ne correspond aux filtres appliqués
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleResetFilters}
                        className="text-xs"
                      >
                        Réinitialiser les filtres
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedMovements.map((m) => {
                  const isEntry = m.quantityDelta > 0;
                  const isExit = m.quantityDelta < 0;

                  return (
                    <TableRow
                      key={m.id}
                      className="hover:bg-slate-50/60 transition-colors"
                    >
                      {/* Date */}
                      <TableCell className="text-xs text-slate-600 whitespace-nowrap">
                        {formatDateTime(m.createdAt)}
                      </TableCell>

                      {/* Reference */}
                      <TableCell className="font-mono text-xs font-semibold text-slate-800">
                        {m.reference}
                      </TableCell>

                      {/* Type Badge */}
                      <TableCell>
                        <Badge
                          className={`text-xs font-medium gap-1 inline-flex items-center ${
                            isEntry
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : isExit
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : "bg-indigo-50 text-indigo-700 border-indigo-200"
                          }`}
                        >
                          {isEntry ? (
                            <ArrowUpRight className="h-3 w-3" />
                          ) : isExit ? (
                            <ArrowDownLeft className="h-3 w-3" />
                          ) : (
                            <SlidersHorizontal className="h-3 w-3" />
                          )}
                          <span>{m.typeLabel}</span>
                        </Badge>
                      </TableCell>

                      {/* Product */}
                      <TableCell>
                        <div className="min-w-0">
                          <Link
                            href={`/products/${m.productId}`}
                            className="font-medium text-slate-900 hover:text-[#155DFC] line-clamp-1 text-xs transition-colors"
                          >
                            {m.productName}
                          </Link>
                          <span className="text-[11px] text-slate-400 font-mono">
                            {m.sku}
                          </span>
                        </div>
                      </TableCell>

                      {/* Quantity Delta */}
                      <TableCell className="text-right">
                        <span
                          className={`font-bold text-xs ${
                            isEntry
                              ? "text-emerald-600"
                              : isExit
                              ? "text-rose-600"
                              : "text-indigo-600"
                          }`}
                        >
                          {m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta}
                        </span>
                      </TableCell>

                      {/* Stock Progression */}
                      <TableCell className="text-center font-mono text-xs text-slate-600 whitespace-nowrap">
                        <span className="text-slate-400">{m.previousQuantity}</span>
                        <span className="mx-1 text-slate-300">→</span>
                        <span className="font-bold text-slate-800">{m.newQuantity}</span>
                      </TableCell>

                      {/* Financial Impact */}
                      <TableCell className="text-right font-medium text-xs">
                        <span
                          className={
                            m.totalCostDelta > 0
                              ? "text-emerald-700 font-semibold"
                              : m.totalCostDelta < 0
                              ? "text-rose-700 font-semibold"
                              : "text-slate-500"
                          }
                        >
                          {m.totalCostDelta > 0 ? "+" : ""}
                          {formatCurrency(m.totalCostDelta)}
                        </span>
                      </TableCell>

                      {/* Reason */}
                      <TableCell className="text-xs text-slate-600 truncate max-w-[200px]" title={m.reason}>
                        {m.reason}
                      </TableCell>

                      {/* User */}
                      <TableCell className="text-xs text-slate-600 whitespace-nowrap">
                        {m.user}
                      </TableCell>

                      {/* Action */}
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setSelectedMovement(m)}
                          className="h-8 w-8 text-slate-400 hover:text-slate-700"
                          title="Voir le détail du mouvement"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 bg-white">
            <span className="text-xs text-slate-500">
              Page <strong>{currentPage}</strong> sur <strong>{totalPages}</strong>
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="h-8 text-xs"
              >
                Précédent
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="h-8 text-xs"
              >
                Suivant
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Movement Detail Inspection Modal */}
      <MovementDetailDialog
        movement={selectedMovement}
        open={Boolean(selectedMovement)}
        onOpenChange={(open) => !open && setSelectedMovement(null)}
      />
    </PageContainer>
  );
}

export default function StockMovementsPage() {
  return (
    <div>
      <InventoryNav />
      <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Chargement du journal...</div>}>
        <MovementsContent />
      </Suspense>
    </div>
  );
}
