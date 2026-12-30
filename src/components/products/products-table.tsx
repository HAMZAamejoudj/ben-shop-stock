"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  MoreVertical,
  Eye,
  Edit2,
  Copy,
  Trash2,
  Printer,
  ArrowUpDown,
  Barcode,
  RotateCcw,
  LayoutGrid,
  List,
  AlertTriangle,
  Download,
} from "lucide-react";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { useProductsStore } from "@/stores/products-store";
import { PRODUCT_CATEGORIES, PRODUCT_BRANDS } from "@/data/mock/products-data";
import { BarcodePrintModal } from "./barcode-print-modal";
import { ProductCardGrid } from "./product-card-grid";
import type { Product } from "@/types/product";

export function ProductsTable() {
  const router = useRouter();
  const {
    products,
    searchQuery,
    selectedCategory,
    selectedBrand,
    selectedStockStatus,
    selectedIds,
    setSearchQuery,
    setSelectedCategory,
    setSelectedBrand,
    setSelectedStockStatus,
    resetFilters,
    toggleRowSelection,
    selectAllRows,
    clearRowSelection,
    deleteProduct,
    deleteProducts,
    duplicateProduct,
  } = useProductsStore();

  // Sorting
  const [sortField, setSortField] = React.useState<keyof Product>("createdAt");
  const [sortDirection, setSortDirection] = React.useState<"asc" | "desc">("desc");

  // Pagination
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(20);

  // Modals state
  /** Cards read better on a phone; the table is for comparing many rows. */
  const [view, setView] = React.useState<"cards" | "list">("cards");

  const [printProduct, setPrintProduct] = React.useState<Product | null>(null);
  const [deleteCandidate, setDeleteCandidate] = React.useState<Product | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = React.useState(false);

  // Filter products
  const filteredProducts = React.useMemo(() => {
    return products.filter((p) => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesSku = p.sku.toLowerCase().includes(q);
        const matchesBarcode = p.barcode.toLowerCase().includes(q);
        const matchesRef = p.internalReference.toLowerCase().includes(q);
        if (!matchesName && !matchesSku && !matchesBarcode && !matchesRef) {
          return false;
        }
      }

      // Category
      if (selectedCategory !== "all" && p.category !== selectedCategory) {
        return false;
      }

      // Brand
      if (selectedBrand !== "all" && p.brand !== selectedBrand) {
        return false;
      }

      // Stock status
      if (selectedStockStatus !== "all") {
        if (selectedStockStatus === "in_stock" && p.quantity <= p.alertThreshold) {
          return false;
        }
        if (
          selectedStockStatus === "low_stock" &&
          (p.quantity > p.alertThreshold || p.quantity === 0)
        ) {
          return false;
        }
        if (selectedStockStatus === "out_of_stock" && p.quantity > 0) {
          return false;
        }
      }

      return true;
    });
  }, [products, searchQuery, selectedCategory, selectedBrand, selectedStockStatus]);

  // Sort
  const sortedProducts = React.useMemo(() => {
    return [...filteredProducts].sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];

      if (typeof valA === "string" && typeof valB === "string") {
        return sortDirection === "asc"
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      }
      if (typeof valA === "number" && typeof valB === "number") {
        return sortDirection === "asc" ? valA - valB : valB - valA;
      }
      return 0;
    });
  }, [filteredProducts, sortField, sortDirection]);

  // Paginate
  const totalPages = Math.ceil(sortedProducts.length / pageSize) || 1;
  const paginatedProducts = React.useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedProducts.slice(start, start + pageSize);
  }, [sortedProducts, page, pageSize]);

  const handleSort = (field: keyof Product) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const isAllSelected =
    paginatedProducts.length > 0 &&
    paginatedProducts.every((p) => selectedIds.includes(p.id));

  const handleSelectAll = () => {
    if (isAllSelected) {
      clearRowSelection();
    } else {
      selectAllRows(paginatedProducts.map((p) => p.id));
    }
  };

  const handleDuplicate = (id: string) => {
    const duplicated = duplicateProduct(id);
    if (duplicated) {
      toast.success(`Produit dupliqué : "${duplicated.name}"`, {
        description: `Nouveau SKU généré : ${duplicated.sku}`,
        action: {
          label: "Modifier",
          onClick: () => router.push(`/products/${duplicated.id}/edit`),
        },
      });
    }
  };

  const handleConfirmDelete = () => {
    if (deleteCandidate) {
      deleteProduct(deleteCandidate.id);
      toast.success(`Produit "${deleteCandidate.name}" supprimé.`);
      setDeleteCandidate(null);
    }
  };

  const handleConfirmBulkDelete = () => {
    const count = selectedIds.length;
    deleteProducts(selectedIds);
    toast.success(`${count} produit(s) supprimé(s).`);
    setBulkDeleteOpen(false);
  };

  // Export selected to CSV
  const handleExportSelected = () => {
    const toExport = products.filter((p) => selectedIds.includes(p.id));
    if (toExport.length === 0) return;

    const headers = "SKU,Nom,Marque,Catégorie,Prix Achat (HT),Prix Vente (TTC),Quantité,Statut\n";
    const rows = toExport
      .map(
        (p) =>
          `"${p.sku}","${p.name}","${p.brand}","${p.category}",${p.purchasePrice},${p.salePrice},${p.quantity},"${p.status}"`
      )
      .join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `produits_selection_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`${toExport.length} produit(s) exporté(s) en CSV.`);
  };

  return (
    <div className="space-y-4">
      {/* Filter and Search Bar */}
      <div className="rounded-2xl border border-[#E8EEF5] bg-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-3 dark:border-[#1A2E54] dark:bg-[#0B1528]">
        {/* Search */}
        <div className="relative min-w-[240px] flex-1 basis-64 md:max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Rechercher par nom, SKU, code-barres..."
            className="pl-9 rounded-xl text-xs"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Category */}
          <Select
            value={selectedCategory}
            onValueChange={(val) => {
              setSelectedCategory(val);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[180px] rounded-xl text-xs h-9">
              <SelectValue placeholder="Catégorie" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les catégories</SelectItem>
              {PRODUCT_CATEGORIES.map((c) => (
                <SelectItem key={c.id} value={c.name}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Brand */}
          <Select
            value={selectedBrand}
            onValueChange={(val) => {
              setSelectedBrand(val);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[140px] rounded-xl text-xs h-9">
              <SelectValue placeholder="Marque" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes les marques</SelectItem>
              {PRODUCT_BRANDS.map((b) => (
                <SelectItem key={b.id} value={b.name}>
                  {b.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Stock Status */}
          <Select
            value={selectedStockStatus}
            onValueChange={(val) => {
              setSelectedStockStatus(val);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[150px] rounded-xl text-xs h-9">
              <SelectValue placeholder="État du stock" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les stocks</SelectItem>
              <SelectItem value="in_stock">En stock normal</SelectItem>
              <SelectItem value="low_stock">Stock faible</SelectItem>
              <SelectItem value="out_of_stock">Rupture de stock</SelectItem>
            </SelectContent>
          </Select>

          {/* Cards or table */}
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-[#1A2E54] dark:bg-slate-900/40">
            <button
              type="button"
              onClick={() => setView("cards")}
              aria-pressed={view === "cards"}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors",
                view === "cards"
                  ? "bg-white text-[#155DFC] shadow-xs dark:bg-slate-800"
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              <LayoutGrid className="h-4 w-4" />
              <span className="hidden sm:inline">Cartes</span>
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              aria-pressed={view === "list"}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors",
                view === "list"
                  ? "bg-white text-[#155DFC] shadow-xs dark:bg-slate-800"
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              <List className="h-4 w-4" />
              <span className="hidden sm:inline">Liste</span>
            </button>
          </div>

          {/* Reset Filters */}
          {(searchQuery ||
            selectedCategory !== "all" ||
            selectedBrand !== "all" ||
            selectedStockStatus !== "all") && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="h-9 px-2.5 text-xs text-slate-500 hover:text-slate-900 gap-1 rounded-xl"
              title="Réinitialiser les filtres"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Effacer</span>
            </Button>
          )}
        </div>
      </div>

      {/* Bulk Action Bar (Visible when rows are selected) */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between rounded-xl bg-[#081A3B] px-4 py-3 text-white shadow-lg animate-in fade-in-0 duration-200">
          <div className="flex items-center gap-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#155DFC] text-xs font-bold">
              {selectedIds.length}
            </span>
            <span className="text-xs font-medium">
              produit{selectedIds.length > 1 ? "s" : ""} sélectionné{selectedIds.length > 1 ? "s" : ""}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="subtle"
              onClick={handleExportSelected}
              className="h-8 rounded-lg text-xs gap-1.5 bg-white/10 hover:bg-white/20 text-white border-none"
            >
              <Download className="h-3.5 w-3.5" />
              Exporter la sélection
            </Button>

            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={() => setBulkDeleteOpen(true)}
              className="h-8 rounded-lg text-xs gap-1.5"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Supprimer
            </Button>

            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={clearRowSelection}
              className="h-8 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/10"
            >
              Désélectionner
            </Button>
          </div>
        </div>
      )}

      {view === "cards" && (
        <ProductCardGrid
          products={paginatedProducts}
          selectedIds={selectedIds}
          onToggleSelect={toggleRowSelection}
          onPrintLabel={setPrintProduct}
          onDuplicate={(product) => handleDuplicate(product.id)}
          onDelete={setDeleteCandidate}
        />
      )}

      {/* Main Table Card — the pagination bar is shared by both views. */}
      <div className="overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
        {view === "list" && (
        <Table>
          <TableHeader className="bg-slate-50/75 dark:bg-slate-900/50">
            <TableRow>
              <TableHead className="w-12 text-center">
                <Checkbox
                  checked={isAllSelected}
                  onCheckedChange={handleSelectAll}
                  aria-label="Sélectionner tous les produits"
                />
              </TableHead>
              <TableHead className="w-16">Visuel</TableHead>
              <TableHead>
                <button
                  type="button"
                  onClick={() => handleSort("name")}
                  className="flex items-center gap-1 font-semibold text-slate-700 hover:text-black dark:text-slate-300"
                >
                  Nom du produit
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Code-barres</TableHead>
              <TableHead>Catégorie</TableHead>
              <TableHead>Marque</TableHead>
              <TableHead className="text-right">Prix d&apos;achat</TableHead>
              <TableHead className="text-right">
                <button
                  type="button"
                  onClick={() => handleSort("salePrice")}
                  className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-black dark:text-slate-300 ml-auto"
                >
                  Prix de vente
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </TableHead>
              <TableHead className="text-center">
                <button
                  type="button"
                  onClick={() => handleSort("quantity")}
                  className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-black dark:text-slate-300 mx-auto"
                >
                  Stock
                  <ArrowUpDown className="h-3 w-3" />
                </button>
              </TableHead>
              <TableHead className="text-center">Statut</TableHead>
              <TableHead className="w-16 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {paginatedProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={12} className="h-44 text-center">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <AlertTriangle className="h-8 w-8 text-slate-300" />
                    <p className="text-sm font-semibold text-[#111B35] dark:text-white">
                      Aucun produit trouvé
                    </p>
                    <p className="text-xs text-slate-400">
                      Essayez d&apos;ajuster vos critères de recherche ou réinitialisez les filtres.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={resetFilters}
                      className="mt-2 text-xs rounded-xl"
                    >
                      Réinitialiser les filtres
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              paginatedProducts.map((p) => {
                const isSelected = selectedIds.includes(p.id);
                const isLowStock = p.quantity <= p.alertThreshold && p.quantity > 0;
                const isOutOfStock = p.quantity === 0;

                return (
                  <TableRow
                    key={p.id}
                    data-state={isSelected ? "selected" : undefined}
                    className="group"
                  >
                    {/* Checkbox */}
                    <TableCell className="text-center">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleRowSelection(p.id)}
                        aria-label={`Sélectionner ${p.name}`}
                      />
                    </TableCell>

                    {/* Image Thumbnail */}
                    <TableCell>
                      <div className="h-10 w-10 rounded-lg overflow-hidden bg-slate-50 border border-slate-200/80 p-0.5 flex items-center justify-center dark:bg-slate-900 dark:border-slate-800">
                        {/* eslint-disable-next-js/no-img-element */}
                        <img
                          src={
                            p.images[p.mainImageIndex] ||
                            p.images[0] ||
                            "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=200&q=80"
                          }
                          alt={p.name}
                          className="h-full w-full object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=200&q=80";
                          }}
                        />
                      </div>
                    </TableCell>

                    {/* Name & link */}
                    <TableCell className="max-w-[280px]">
                      <div className="flex flex-col">
                        <Link
                          href={`/products/${p.id}`}
                          className="font-semibold text-xs text-[#111B35] hover:text-[#155DFC] transition-colors line-clamp-1 dark:text-white dark:hover:text-blue-400"
                        >
                          {p.name}
                        </Link>
                        <span className="text-[11px] text-slate-400 truncate">
                          {p.shortDescription}
                        </span>
                      </div>
                    </TableCell>

                    {/* SKU */}
                    <TableCell className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {p.sku}
                    </TableCell>

                    {/* Barcode */}
                    <TableCell>
                      <div className="inline-flex items-center gap-1 font-mono text-xs text-slate-500">
                        <Barcode className="h-3.5 w-3.5 text-slate-400" />
                        <span>{p.barcode}</span>
                      </div>
                    </TableCell>

                    {/* Category */}
                    <TableCell>
                      <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {p.subCategory || p.category}
                      </span>
                    </TableCell>

                    {/* Brand */}
                    <TableCell className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      {p.brand}
                    </TableCell>

                    {/* Purchase Price (HT) */}
                    <TableCell className="text-right font-mono text-xs text-slate-600 dark:text-slate-400">
                      {formatCurrency(p.purchasePrice)}
                    </TableCell>

                    {/* Sale Price (TTC) */}
                    <TableCell className="text-right">
                      <div className="flex flex-col items-end">
                        <span className="font-mono text-xs font-bold text-[#111B35] dark:text-white">
                          {formatCurrency(p.promotionalPrice || p.salePrice)}
                        </span>
                        {p.promotionalPrice && (
                          <span className="font-mono text-[10px] line-through text-slate-400">
                            {formatCurrency(p.salePrice)}
                          </span>
                        )}
                      </div>
                    </TableCell>

                    {/* Quantity with colored indicator */}
                    <TableCell className="text-center">
                      <span
                        className={cn(
                          "inline-flex items-center justify-center min-w-[28px] px-2 py-0.5 rounded-full text-xs font-bold border",
                          isOutOfStock
                            ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400"
                            : isLowStock
                            ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400"
                        )}
                        title={
                          isOutOfStock
                            ? "Rupture de stock"
                            : isLowStock
                            ? `Stock faible (seuil : ${p.alertThreshold})`
                            : "Stock suffisant"
                        }
                      >
                        {p.quantity}
                      </span>
                    </TableCell>

                    {/* Status */}
                    <TableCell className="text-center">
                      <span
                        className={cn(
                          "inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold border",
                          p.status === "active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400"
                            : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400"
                        )}
                      >
                        {p.status === "active" ? "Actif" : "Inactif"}
                      </span>
                    </TableCell>

                    {/* Actions Menu */}
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="h-8 w-8 rounded-lg text-slate-400 hover:text-slate-700"
                            aria-label={`Actions pour ${p.name}`}
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-lg">
                          <DropdownMenuItem asChild>
                            <Link
                              href={`/products/${p.id}`}
                              className="flex items-center gap-2 cursor-pointer text-xs"
                            >
                              <Eye className="h-3.5 w-3.5 text-slate-400" />
                              <span>Voir le produit</span>
                            </Link>
                          </DropdownMenuItem>

                          <DropdownMenuItem asChild>
                            <Link
                              href={`/products/${p.id}/edit`}
                              className="flex items-center gap-2 cursor-pointer text-xs"
                            >
                              <Edit2 className="h-3.5 w-3.5 text-slate-400" />
                              <span>Modifier</span>
                            </Link>
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() => setPrintProduct(p)}
                            className="flex items-center gap-2 cursor-pointer text-xs"
                          >
                            <Printer className="h-3.5 w-3.5 text-slate-400" />
                            <span>Imprimer étiquette</span>
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() => handleDuplicate(p.id)}
                            className="flex items-center gap-2 cursor-pointer text-xs"
                          >
                            <Copy className="h-3.5 w-3.5 text-slate-400" />
                            <span>Dupliquer</span>
                          </DropdownMenuItem>

                          <DropdownMenuSeparator />

                          <DropdownMenuItem
                            onClick={() => setDeleteCandidate(p)}
                            className="flex items-center gap-2 cursor-pointer text-xs text-red-600 focus:text-red-700 focus:bg-red-50 dark:focus:bg-red-950/30"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Supprimer</span>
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
        )}

        {/* Pagination Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border-t border-slate-100 bg-slate-50/50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/30">
          <div className="flex items-center gap-2">
            <span>
              Affichage de{" "}
              <strong className="text-slate-800 dark:text-slate-200">
                {sortedProducts.length === 0 ? 0 : (page - 1) * pageSize + 1}
              </strong>{" "}
              à{" "}
              <strong className="text-slate-800 dark:text-slate-200">
                {Math.min(page * pageSize, sortedProducts.length)}
              </strong>{" "}
              sur{" "}
              <strong className="text-slate-800 dark:text-slate-200">
                {sortedProducts.length}
              </strong>{" "}
              produit{sortedProducts.length > 1 ? "s" : ""}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span>{view === "cards" ? "Par page :" : "Lignes :"}</span>
              <Select
                value={String(pageSize)}
                onValueChange={(val) => {
                  setPageSize(parseInt(val));
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-8 w-16 rounded-lg text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="40">40</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="h-8 rounded-lg text-xs"
              >
                Précédent
              </Button>
              <span className="px-2 font-medium">
                {page} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="h-8 rounded-lg text-xs"
              >
                Suivant
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Barcode Print Modal */}
      {printProduct && (
        <BarcodePrintModal
          product={printProduct}
          open={Boolean(printProduct)}
          onOpenChange={(open) => !open && setPrintProduct(null)}
        />
      )}

      {/* Single Delete Confirmation Dialog */}
      <AlertDialog
        open={Boolean(deleteCandidate)}
        onOpenChange={(open) => !open && setDeleteCandidate(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression du produit</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer le produit{" "}
              <strong className="text-slate-900 dark:text-white">
                &ldquo;{deleteCandidate?.name}&rdquo;
              </strong>{" "}
              (SKU: {deleteCandidate?.sku}) ?
              <br />
              <span className="text-[11px] text-amber-600 block mt-2">
                * Note démo : cette action supprime l&apos;élément en mémoire pour cette session uniquement.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete}>
              Supprimer le produit
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Delete Confirmation Dialog */}
      <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression groupée</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer les{" "}
              <strong className="text-slate-900 dark:text-white">
                {selectedIds.length} produits sélectionnés
              </strong>{" "}
              ?
              <br />
              <span className="text-[11px] text-amber-600 block mt-2">
                * Note démo : cette action supprime les éléments en mémoire pour cette session uniquement.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmBulkDelete}>
              Supprimer les {selectedIds.length} produits
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
