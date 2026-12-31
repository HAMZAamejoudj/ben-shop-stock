"use client";

import { useState, useMemo } from "react";
import { Receipt, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import { usePosStore } from "@/stores/pos-store";
import { useLocale } from "@/lib/i18n";
import { type DateRangeValue } from "@/components/ui/date-range-picker";
import { SaleDetailDrawer } from "./sale-detail-drawer";
import { SaleEditDialog } from "./sale-edit-dialog";
import { SalesTableFilters, SalesTableRow } from "./sales-table-parts";
import type { Sale } from "@/types/sales";

const ITEMS_PER_PAGE = 8;

export function SalesTable() {
  const { t } = useLocale();
  const sales = usePosStore((state) => state.sales);
  const deleteSale = usePosStore((state) => state.deleteSale);

  const [searchQuery, setSearchQuery] = useState("");
  const [methodFilter, setMethodFilter] = useState<string>("all");
  const [dateRange, setDateRange] = useState<DateRangeValue | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [editSale, setEditSale] = useState<Sale | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<Sale | null>(null);

  const filteredSales = useMemo(() => {
    return sales.filter((sale) => {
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

      if (methodFilter !== "all" && sale.payment.method !== methodFilter) {
        return false;
      }

      if (dateRange) {
        const saleDate = sale.createdAt.slice(0, 10);
        if (saleDate < dateRange.from || saleDate > dateRange.to) {
          return false;
        }
      }

      return true;
    });
  }, [sales, searchQuery, methodFilter, dateRange]);

  const totalPages = Math.max(1, Math.ceil(filteredSales.length / ITEMS_PER_PAGE));
  const paginatedSales = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredSales.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredSales, currentPage]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setMethodFilter("all");
    setDateRange(null);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-4">
      <SalesTableFilters
        searchQuery={searchQuery}
        methodFilter={methodFilter}
        dateRange={dateRange}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setCurrentPage(1);
        }}
        onMethodChange={(val) => {
          setMethodFilter(val);
          setCurrentPage(1);
        }}
        onDateRangeChange={(val) => {
          setDateRange(val);
          setCurrentPage(1);
        }}
        onReset={handleResetFilters}
      />

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold text-xs uppercase tracking-wider">
                <th className="py-2.5 px-3">{t("N° Ticket / Vente", "رقم التشيكي")}</th>
                <th className="py-2.5 px-3">{t("Date & Heure", "التاريخ والوقت")}</th>
                <th className="py-2.5 px-3">{t("Client", "الكليان")}</th>
                <th className="py-2.5 px-3">{t("Articles", "السلعة")}</th>
                <th className="py-2.5 px-3">{t("Paiement", "كيفاش خلّص")}</th>
                <th className="py-2.5 px-3 text-end">{t("Total TTC", "المجموع")}</th>
                <th className="py-2.5 px-3 text-center">{t("Statut", "الحالة")}</th>
                <th className="py-2.5 px-3 text-end">{t("Actions", "شنو تدير")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedSales.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <Receipt className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                    <p className="font-semibold text-slate-600 text-sm">
                      {t("Aucune vente trouvée", "ما لقينا حتى بيعة")}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {t(
                        "Essayez de modifier vos filtres ou effectuez une nouvelle vente au POS.",
                        "بدّل الفيلتر ولا حيّدو، ولا سير دير بيعة جديدة ف الكيس."
                      )}
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedSales.map((sale: Sale) => (
                  <SalesTableRow
                    key={sale.id}
                    sale={sale}
                    onSelect={setSelectedSale}
                    onEdit={setEditSale}
                    onDelete={setDeleteCandidate}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-slate-200 bg-slate-50/50 text-xs text-slate-500">
          <div>
            {t("Affichage de", "كنوريو من")}{" "}
            <span className="font-semibold tabular-nums text-slate-800">
              {filteredSales.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1}
            </span>{" "}
            {t("à", "حتى")}{" "}
            <span className="font-semibold tabular-nums text-slate-800">
              {Math.min(currentPage * ITEMS_PER_PAGE, filteredSales.length)}
            </span>{" "}
            {t("sur", "من")}{" "}
            <span className="font-semibold tabular-nums text-slate-800">
              {filteredSales.length}
            </span>{" "}
            {t("transaction(s)", "بيعة")}
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="h-8 px-2.5 text-xs border-slate-200 bg-white"
            >
              <ChevronLeft className="h-3.5 w-3.5 me-1" />
              {t("Précédent", "اللي قبل")}
            </Button>
            <div className="px-2 font-medium text-slate-700">
              {t("Page", "صفحة")} <span className="tabular-nums">{currentPage}</span>{" "}
              {t("sur", "من")} <span className="tabular-nums">{totalPages}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 px-2.5 text-xs border-slate-200 bg-white"
            >
              {t("Suivant", "اللي من بعد")}
              <ChevronRight className="h-3.5 w-3.5 ms-1" />
            </Button>
          </div>
        </div>
      </div>

      <SaleDetailDrawer
        sale={selectedSale}
        open={selectedSale !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedSale(null);
        }}
        onEdit={(s) => {
          setSelectedSale(null);
          setEditSale(s);
        }}
        onDelete={(s) => {
          setSelectedSale(null);
          setDeleteCandidate(s);
        }}
      />

      <SaleEditDialog
        sale={editSale}
        open={editSale !== null}
        onOpenChange={(open) => {
          if (!open) setEditSale(null);
        }}
      />

      <AlertDialog
        open={deleteCandidate !== null}
        onOpenChange={(open) => !open && setDeleteCandidate(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t(
                `Supprimer la vente ${deleteCandidate?.receiptNumber} ?`,
                `واش نمسحو البيعة ${deleteCandidate?.receiptNumber}؟`
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                "Cette vente sera retirée de la liste des ventes.",
                "هاد البيعة غادي تتمسح من الليستة ديال المبيعات."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Annuler", "لغي")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!deleteCandidate) return;
                const res = deleteSale(deleteCandidate.id);
                if (res.success) {
                  toast.success(
                    t(
                      `Vente ${deleteCandidate.receiptNumber} supprimée.`,
                      `البيعة ${deleteCandidate.receiptNumber} تمسحات.`
                    )
                  );
                } else {
                  toast.error(res.error ?? t("Suppression impossible.", "ما قدرناش نمسحو البيعة."));
                }
                setDeleteCandidate(null);
              }}
              className="bg-rose-600 hover:bg-rose-700"
            >
              {t("Supprimer", "مسح")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
