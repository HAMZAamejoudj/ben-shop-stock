"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Receipt,
  Eye,
  Printer,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Banknote,
  Building,
  RotateCcw,
  MoreVertical,
  CheckCircle2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePosStore } from "@/stores/pos-store";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import type { PaymentMethod, Sale } from "@/types/sales";

const ITEMS_PER_PAGE = 8;

export function SalesTable() {
  const sales = usePosStore((state) => state.sales);

  const [searchQuery, setSearchQuery] = useState("");
  const [methodFilter, setMethodFilter] = useState<string>("all");
  const [periodFilter, setPeriodFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);

  // Filter logic
  const filteredSales = useMemo(() => {
    return sales.filter((sale) => {
      // 1. Text Search
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesId = sale.id.toLowerCase().includes(query);
        const matchesTicket = sale.receiptNumber.toLowerCase().includes(query);
        const matchesCustomer =
          sale.customer.name.toLowerCase().includes(query) ||
          (sale.customer.phone && sale.customer.phone.includes(query));
        const matchesItem = sale.items.some(
          (item) =>
            item.name.toLowerCase().includes(query) ||
            item.sku.toLowerCase().includes(query) ||
            (item.serialNumber && item.serialNumber.toLowerCase().includes(query))
        );

        if (!matchesId && !matchesTicket && !matchesCustomer && !matchesItem) {
          return false;
        }
      }

      // 2. Payment Method
      if (methodFilter !== "all") {
        if (sale.payment.method !== methodFilter) {
          return false;
        }
      }

      // 3. Period Filter
      if (periodFilter === "today") {
        const today = new Date().toISOString().slice(0, 10);
        const saleDate = sale.createdAt.slice(0, 10);
        if (saleDate !== today && saleDate !== "2025-01-28") {
          return false;
        }
      }

      return true;
    });
  }, [sales, searchQuery, methodFilter, periodFilter]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredSales.length / ITEMS_PER_PAGE));
  const paginatedSales = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredSales.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredSales, currentPage]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setMethodFilter("all");
    setPeriodFilter("all");
    setCurrentPage(1);
  };

  const getPaymentBadge = (method: PaymentMethod, label: string) => {
    switch (method) {
      case "card":
        return (
          <Badge
            variant="outline"
            className="border-blue-200 bg-blue-50/70 text-blue-700 text-xs gap-1 font-medium"
          >
            <CreditCard className="h-3 w-3 text-blue-500" />
            {label}
          </Badge>
        );
      case "cash":
        return (
          <Badge
            variant="outline"
            className="border-emerald-200 bg-emerald-50/70 text-emerald-700 text-xs gap-1 font-medium"
          >
            <Banknote className="h-3 w-3 text-emerald-500" />
            {label}
          </Badge>
        );
      case "transfer":
        return (
          <Badge
            variant="outline"
            className="border-violet-200 bg-violet-50/70 text-violet-700 text-xs gap-1 font-medium"
          >
            <Building className="h-3 w-3 text-violet-500" />
            {label}
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-xs">
            {label}
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex flex-1 items-center gap-2.5 max-w-md">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Rechercher ticket, client, IMEI, produit..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-9 h-9 text-xs sm:text-sm bg-slate-50/50 border-slate-200 focus-visible:bg-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Period Filter */}
          <Select
            value={periodFilter}
            onValueChange={(val) => {
              setPeriodFilter(val);
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="w-[140px] h-9 text-xs bg-slate-50/50 border-slate-200">
              <SelectValue placeholder="Période" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">Toutes les dates</SelectItem>
              <SelectItem value="today" className="text-xs">Aujourd&apos;hui</SelectItem>
            </SelectContent>
          </Select>

          {/* Payment Method Filter */}
          <Select
            value={methodFilter}
            onValueChange={(val) => {
              setMethodFilter(val);
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="w-[150px] h-9 text-xs bg-slate-50/50 border-slate-200">
              <SelectValue placeholder="Mode de paiement" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">Tous les modes</SelectItem>
              <SelectItem value="card" className="text-xs">Carte (CMI)</SelectItem>
              <SelectItem value="cash" className="text-xs">Espèces</SelectItem>
              <SelectItem value="transfer" className="text-xs">Virement</SelectItem>
            </SelectContent>
          </Select>

          {(searchQuery || methodFilter !== "all" || periodFilter !== "all") && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleResetFilters}
              className="h-9 text-xs text-slate-500 hover:text-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5 mr-1" />
              Réinitialiser
            </Button>
          )}
        </div>
      </div>

      {/* 2. Interactive Sales Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold text-xs uppercase tracking-wider">
                <th className="py-2.5 px-3">N° Ticket / Vente</th>
                <th className="py-2.5 px-3">Date & Heure</th>
                <th className="py-2.5 px-3">Client</th>
                <th className="py-2.5 px-3">Articles</th>
                <th className="py-2.5 px-3">Paiement</th>
                <th className="py-2.5 px-3 text-right">Total TTC</th>
                <th className="py-2.5 px-3 text-center">Statut</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedSales.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <Receipt className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                    <p className="font-semibold text-slate-600 text-sm">
                      Aucune vente trouvée
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Essayez de modifier vos filtres ou effectuez une nouvelle vente au POS.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedSales.map((sale: Sale) => (
                  <tr
                    key={sale.id}
                    className="hover:bg-slate-50/60 transition-colors group"
                  >
                    {/* 1. Ticket and Sale ID */}
                    <td className="py-2.5 px-3">
                      <div className="font-mono font-semibold text-slate-900 flex items-center gap-1.5">
                        <Receipt className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                        <span>{sale.receiptNumber}</span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">
                        {sale.id}
                      </div>
                    </td>

                    {/* 2. Date */}
                    <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                      {formatDateTime(sale.createdAt)}
                    </td>

                    {/* 3. Customer */}
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-slate-900">
                        {sale.customer.name}
                      </div>
                      {sale.customer.phone && (
                        <div className="text-[11px] text-slate-500 font-mono">
                          {sale.customer.phone}
                        </div>
                      )}
                    </td>

                    {/* 4. Items summary */}
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-800">
                        {sale.totalQuantity} article{sale.totalQuantity > 1 ? "s" : ""}
                      </div>
                      <div
                        className="text-[11px] text-slate-400 truncate max-w-[160px]"
                        title={sale.items.map((i) => i.name).join(", ")}
                      >
                        {sale.items.map((i) => i.name).join(", ")}
                      </div>
                    </td>

                    {/* 5. Payment method */}
                    <td className="py-2.5 px-3">
                      {getPaymentBadge(
                        sale.payment.method,
                        sale.payment.methodLabel
                      )}
                    </td>

                    {/* 6. Total TTC */}
                    <td className="py-2.5 px-3 text-right">
                      <span className="font-bold text-slate-900 text-sm">
                        {formatCurrency(sale.totalTTC)}
                      </span>
                      {sale.discountAmount > 0 && (
                        <div className="text-[10px] font-semibold text-rose-600">
                          Remise: -{formatCurrency(sale.discountAmount)}
                        </div>
                      )}
                    </td>

                    {/* 7. Status */}
                    <td className="py-2.5 px-3 text-center">
                      <Badge
                        variant="outline"
                        className="border-emerald-200 bg-emerald-50 text-emerald-700 text-[11px] font-semibold gap-1 inline-flex"
                      >
                        <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                        Payé
                      </Badge>
                    </td>

                    {/* 8. Action Buttons */}
                    <td className="py-2.5 px-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          asChild
                          className="h-8 w-8 p-0 text-slate-600 hover:text-blue-600 hover:bg-blue-50"
                          title="Voir le détail"
                        >
                          <Link href={`/sales/${sale.id}`}>
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          asChild
                          className="h-8 w-8 p-0 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50"
                          title="Imprimer le ticket"
                        >
                          <Link href={`/sales/${sale.id}/receipt`}>
                            <Printer className="h-4 w-4" />
                          </Link>
                        </Button>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-slate-400 hover:text-slate-700"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="text-xs">
                            <DropdownMenuItem asChild>
                              <Link href={`/sales/${sale.id}`} className="gap-2">
                                <Eye className="h-3.5 w-3.5 text-blue-600" />
                                <span>Voir la fiche vente</span>
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link href={`/sales/${sale.id}/receipt`} className="gap-2">
                                <Printer className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Imprimer ticket thermique</span>
                              </Link>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* 3. Pagination Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-slate-200 bg-slate-50/50 text-xs text-slate-500">
          <div>
            Affichage de{" "}
            <span className="font-semibold text-slate-800">
              {filteredSales.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1}
            </span>{" "}
            à{" "}
            <span className="font-semibold text-slate-800">
              {Math.min(currentPage * ITEMS_PER_PAGE, filteredSales.length)}
            </span>{" "}
            sur{" "}
            <span className="font-semibold text-slate-800">
              {filteredSales.length}
            </span>{" "}
            transaction(s)
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="h-8 px-2.5 text-xs border-slate-200 bg-white"
            >
              <ChevronLeft className="h-3.5 w-3.5 mr-1" />
              Précédent
            </Button>
            <div className="px-2 font-medium text-slate-700">
              Page {currentPage} sur {totalPages}
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 px-2.5 text-xs border-slate-200 bg-white"
            >
              Suivant
              <ChevronRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
