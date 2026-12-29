"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  Filter,
  ArrowUpDown,
  MoreVertical,
  PlusCircle,
  MinusCircle,
  SlidersHorizontal,
  ExternalLink,
  History,
  RotateCcw,
  Tag,
  AlertTriangle,
  PackageX,
  CheckCircle2,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { useProductsStore } from "@/stores/products-store";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { QuickEntryModal } from "./quick-entry-modal";
import { QuickExitModal } from "./quick-exit-modal";
import { StockAdjustmentModal } from "./stock-adjustment-modal";
import type { Product } from "@/types/product";

export function InventoryTable() {
  const products = useProductsStore((state) => state.products);

  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockStatusFilter, setStockStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"name" | "stock" | "value">("stock");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Selected product for action modals
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [exitModalOpen, setExitModalOpen] = useState(false);
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);

  // Extract distinct categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set).sort();
  }, [products]);

  // Filtered & Sorted products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Search filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchName = p.name.toLowerCase().includes(q);
          const matchSku = p.sku.toLowerCase().includes(q);
          const matchBarcode = p.barcode.toLowerCase().includes(q);
          const matchRef = p.internalReference.toLowerCase().includes(q);
          if (!matchName && !matchSku && !matchBarcode && !matchRef) return false;
        }

        // Category filter
        if (categoryFilter !== "all" && p.category !== categoryFilter) {
          return false;
        }

        // Stock status filter
        if (stockStatusFilter === "in_stock" && p.quantity <= p.alertThreshold) {
          return false;
        }
        if (
          stockStatusFilter === "low_stock" &&
          (p.quantity === 0 || p.quantity > p.alertThreshold)
        ) {
          return false;
        }
        if (stockStatusFilter === "out_of_stock" && p.quantity !== 0) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "name") {
          const res = a.name.localeCompare(b.name);
          return sortDirection === "asc" ? res : -res;
        }
        if (sortBy === "stock") {
          const res = a.quantity - b.quantity;
          return sortDirection === "asc" ? res : -res;
        }
        if (sortBy === "value") {
          const valA = a.quantity * (a.purchasePrice || 0);
          const valB = b.quantity * (b.purchasePrice || 0);
          const res = valA - valB;
          return sortDirection === "asc" ? res : -res;
        }
        return 0;
      });
  }, [products, searchQuery, categoryFilter, stockStatusFilter, sortBy, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(start, start + itemsPerPage);
  }, [filteredProducts, currentPage, itemsPerPage]);

  const toggleSort = (field: "name" | "stock" | "value") => {
    if (sortBy === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDirection("asc");
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("all");
    setStockStatusFilter("all");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    categoryFilter !== "all" ||
    stockStatusFilter !== "all";

  return (
    <div className="space-y-4">
      {/* Search & Filter Toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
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
              placeholder="Rechercher par nom, SKU, code-barres..."
              className="pl-9 h-10 border-slate-200"
            />
          </div>

          {/* Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Category filter */}
            <div className="w-48">
              <Select
                value={categoryFilter}
                onValueChange={(val) => {
                  setCategoryFilter(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="h-10 border-slate-200">
                  <SelectValue placeholder="Catégorie" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les catégories</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Stock status filter */}
            <div className="w-44">
              <Select
                value={stockStatusFilter}
                onValueChange={(val) => {
                  setStockStatusFilter(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="h-10 border-slate-200">
                  <SelectValue placeholder="Niveau de stock" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les états</SelectItem>
                  <SelectItem value="in_stock">En stock suffisant</SelectItem>
                  <SelectItem value="low_stock">Stock faible</SelectItem>
                  <SelectItem value="out_of_stock">Rupture totale</SelectItem>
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

        {/* Results count counter */}
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span>
            Affichage de <strong>{filteredProducts.length}</strong> produit(s) sur{" "}
            {products.length} au total
          </span>
          {hasActiveFilters && (
            <span className="text-blue-600 font-medium">Filtres actifs</span>
          )}
        </div>
      </div>

      {/* Main Inventory Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/80">
              <TableRow>
                <TableHead className="w-[300px]">
                  <button
                    type="button"
                    onClick={() => toggleSort("name")}
                    className="flex items-center gap-1.5 font-semibold text-slate-700 hover:text-slate-900"
                  >
                    Article
                    <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                </TableHead>
                <TableHead className="w-[170px]">SKU / Code-barres</TableHead>
                <TableHead className="w-[180px]">Emplacement</TableHead>
                <TableHead className="w-[140px] text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort("stock")}
                    className="ml-auto flex items-center gap-1.5 font-semibold text-slate-700 hover:text-slate-900"
                  >
                    Stock actuel
                    <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                </TableHead>
                <TableHead className="w-[100px] text-right">Seuil mini</TableHead>
                <TableHead className="w-[130px] text-right">Prix d&apos;achat (HT)</TableHead>
                <TableHead className="w-[140px] text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort("value")}
                    className="ml-auto flex items-center gap-1.5 font-semibold text-slate-700 hover:text-slate-900"
                  >
                    Valeur stock (HT)
                    <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                </TableHead>
                <TableHead className="w-[130px] text-center">Statut</TableHead>
                <TableHead className="w-[70px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {paginatedProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="h-44 text-center">
                    <div className="flex flex-col items-center justify-center space-y-2 text-slate-400">
                      <Filter className="h-8 w-8 text-slate-300" />
                      <p className="text-sm font-medium text-slate-600">
                        Aucun article ne correspond à votre recherche
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleResetFilters}
                        className="text-xs"
                      >
                        Effacer les critères
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedProducts.map((p) => {
                  const isOutOfStock = p.quantity === 0;
                  const isLowStock = p.quantity > 0 && p.quantity <= p.alertThreshold;
                  const valuationHT = (p.quantity || 0) * (p.purchasePrice || 0);

                  return (
                    <TableRow key={p.id} className="hover:bg-slate-50/60 transition-colors">
                      {/* Product Name & Visual */}
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-1">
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
                              className="font-medium text-slate-900 hover:text-[#155DFC] line-clamp-1 text-sm transition-colors"
                            >
                              {p.name}
                            </Link>
                            <span className="text-xs text-slate-500 block truncate">
                              {p.category} {p.subCategory ? `› ${p.subCategory}` : ""}
                            </span>
                          </div>
                        </div>
                      </TableCell>

                      {/* SKU / Barcode */}
                      <TableCell>
                        <div className="space-y-0.5 font-mono text-xs">
                          <div className="text-slate-800 font-medium">{p.sku}</div>
                          <div className="text-slate-400 flex items-center gap-1">
                            <Tag className="h-3 w-3 shrink-0" />
                            <span>{p.barcode}</span>
                          </div>
                        </div>
                      </TableCell>

                      {/* Location */}
                      <TableCell className="text-xs text-slate-600 truncate max-w-[180px]">
                        {p.location || "Non assigné"}
                      </TableCell>

                      {/* Stock Quantity */}
                      <TableCell className="text-right">
                        <span
                          className={`font-bold text-sm ${
                            isOutOfStock
                              ? "text-rose-600 font-extrabold"
                              : isLowStock
                              ? "text-amber-600"
                              : "text-slate-900"
                          }`}
                        >
                          {formatNumber(p.quantity)}
                        </span>
                        <span className="text-xs text-slate-400 ml-1">unités</span>
                      </TableCell>

                      {/* Alert Threshold */}
                      <TableCell className="text-right text-xs text-slate-600">
                        {p.alertThreshold}
                      </TableCell>

                      {/* Unit Purchase Price HT */}
                      <TableCell className="text-right font-medium text-xs text-slate-700">
                        {formatCurrency(p.purchasePrice || 0)}
                      </TableCell>

                      {/* Total Stock Value HT */}
                      <TableCell className="text-right font-bold text-sm text-slate-900">
                        {formatCurrency(valuationHT)}
                      </TableCell>

                      {/* Status Badge */}
                      <TableCell className="text-center">
                        {isOutOfStock ? (
                          <Badge className="bg-rose-50 text-rose-700 border-rose-200 text-xs font-semibold gap-1 inline-flex items-center">
                            <PackageX className="h-3 w-3" />
                            Rupture
                          </Badge>
                        ) : isLowStock ? (
                          <Badge className="bg-amber-50 text-amber-700 border-amber-200 text-xs font-semibold gap-1 inline-flex items-center">
                            <AlertTriangle className="h-3 w-3" />
                            Stock faible
                          </Badge>
                        ) : (
                          <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs font-semibold gap-1 inline-flex items-center">
                            <CheckCircle2 className="h-3 w-3" />
                            En stock
                          </Badge>
                        )}
                      </TableCell>

                      {/* Actions Menu */}
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-slate-400 hover:text-slate-700"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuLabel className="text-xs text-slate-500">
                              Actions sur le stock
                            </DropdownMenuLabel>

                            <DropdownMenuItem asChild>
                              <Link
                                href={`/products/${p.id}`}
                                className="flex items-center gap-2 text-xs cursor-pointer"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                Voir la fiche produit
                              </Link>
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedProduct(p);
                                setEntryModalOpen(true);
                              }}
                              className="flex items-center gap-2 text-xs text-emerald-700 font-medium cursor-pointer"
                            >
                              <PlusCircle className="h-3.5 w-3.5" />
                              Entrée rapide (+)
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedProduct(p);
                                setExitModalOpen(true);
                              }}
                              disabled={p.quantity <= 0}
                              className="flex items-center gap-2 text-xs text-rose-700 font-medium cursor-pointer"
                            >
                              <MinusCircle className="h-3.5 w-3.5" />
                              Sortie manuelle (-)
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedProduct(p);
                                setAdjustModalOpen(true);
                              }}
                              className="flex items-center gap-2 text-xs text-indigo-700 font-medium cursor-pointer"
                            >
                              <SlidersHorizontal className="h-3.5 w-3.5" />
                              Ajuster le stock (=)
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            <DropdownMenuItem asChild>
                              <Link
                                href={`/inventory/movements?product=${p.id}`}
                                className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer"
                              >
                                <History className="h-3.5 w-3.5" />
                                Historique mouvements
                              </Link>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Bar */}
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

      {/* Reusable Modals */}
      <QuickEntryModal
        product={selectedProduct}
        open={entryModalOpen}
        onOpenChange={setEntryModalOpen}
      />

      <QuickExitModal
        product={selectedProduct}
        open={exitModalOpen}
        onOpenChange={setExitModalOpen}
      />

      <StockAdjustmentModal
        product={selectedProduct}
        open={adjustModalOpen}
        onOpenChange={setAdjustModalOpen}
      />
    </div>
  );
}
