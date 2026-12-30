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
import { formatCurrency } from "@/lib/formatters";
import { formatDateTimeAr } from "@/lib/stock-display";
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
            className="border-blue-200 bg-blue-50/70 text-blue-700 text-xs gap-1 font-medium whitespace-nowrap"
          >
            <CreditCard className="h-3 w-3 text-blue-500" />
            {label}
          </Badge>
        );
      case "cash":
        return (
          <Badge
            variant="outline"
            className="border-emerald-200 bg-emerald-50/70 text-emerald-700 text-xs gap-1 font-medium whitespace-nowrap"
          >
            <Banknote className="h-3 w-3 text-emerald-500" />
            {label}
          </Badge>
        );
      case "transfer":
        return (
          <Badge
            variant="outline"
            className="border-violet-200 bg-violet-50/70 text-violet-700 text-xs gap-1 font-medium whitespace-nowrap"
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
      {/* 1. القلّاب والفيلتر */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex flex-1 items-center gap-2.5 max-w-md">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="قلّب على تشيكي، كليان، IMEI ولا سلعة…"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="ps-9 h-9 text-xs sm:text-sm bg-slate-50/50 border-slate-200 focus-visible:bg-white"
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
              <SelectValue placeholder="الوقت" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">كل التواريخ</SelectItem>
              <SelectItem value="today" className="text-xs">اليوم</SelectItem>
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
              <SelectValue placeholder="كيفاش خلّص" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs">كيفما خلّص</SelectItem>
              <SelectItem value="card" className="text-xs">كارط بانكير (CMI)</SelectItem>
              <SelectItem value="cash" className="text-xs">كاش</SelectItem>
              <SelectItem value="transfer" className="text-xs">فيرمون بانكير</SelectItem>
            </SelectContent>
          </Select>

          {(searchQuery || methodFilter !== "all" || periodFilter !== "all") && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleResetFilters}
              className="h-9 text-xs text-slate-500 hover:text-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5 me-1" />
              حيّد الفيلتر
            </Button>
          )}
        </div>
      </div>

      {/* 2. جدول البيعات */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75 text-slate-600 font-semibold text-xs uppercase tracking-wider">
                <th className="py-2.5 px-3">رقم التشيكي</th>
                <th className="py-2.5 px-3">التاريخ والوقت</th>
                <th className="py-2.5 px-3">الكليان</th>
                <th className="py-2.5 px-3">السلعة</th>
                <th className="py-2.5 px-3">كيفاش خلّص</th>
                <th className="py-2.5 px-3 text-end">المجموع</th>
                <th className="py-2.5 px-3 text-center">الحالة</th>
                <th className="py-2.5 px-3 text-end">شنو تدير</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedSales.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <Receipt className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                    <p className="font-semibold text-slate-600 text-sm">
                      ما لقينا حتى بيعة
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      بدّل الفيلتر ولا حيّدو، ولا سير دير بيعة جديدة ف الكيس.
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
                      <div className="font-mono font-semibold text-slate-900 flex items-center gap-1.5 whitespace-nowrap">
                        <Receipt className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                        <span dir="ltr">{sale.receiptNumber}</span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 whitespace-nowrap" dir="ltr">
                        {sale.id}
                      </div>
                    </td>

                    {/* 2. Date */}
                    <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                      {formatDateTimeAr(sale.createdAt)}
                    </td>

                    {/* 3. Customer */}
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-slate-900" dir="auto">
                        {sale.customer.name}
                      </div>
                      {sale.customer.phone && (
                        <div className="text-[11px] text-slate-500 font-mono" dir="ltr">
                          {sale.customer.phone}
                        </div>
                      )}
                    </td>

                    {/* 4. Items summary */}
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-800">
                        <span className="tabular-nums">{sale.totalQuantity}</span>{" "}
                        {sale.totalQuantity > 1 ? "حوايج" : "حاجة"}
                      </div>
                      <div
                        dir="auto"
                        className="text-[11px] text-slate-400 truncate max-w-[160px]"
                        title={sale.items.map((i) => i.name).join("، ")}
                      >
                        {sale.items.map((i) => i.name).join("، ")}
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
                    <td className="py-2.5 px-3 text-end">
                      <span className="font-bold tabular-nums whitespace-nowrap text-slate-900 text-sm">
                        {formatCurrency(sale.totalTTC)}
                      </span>
                      {sale.discountAmount > 0 && (
                        <div className="text-[10px] font-semibold text-rose-600 whitespace-nowrap">
                          ريميز{" "}
                          <span className="tabular-nums">
                            -{formatCurrency(sale.discountAmount)}
                          </span>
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
                        تخلّص
                      </Badge>
                    </td>

                    {/* 8. Action Buttons */}
                    <td className="py-2.5 px-3 text-end whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          asChild
                          className="h-8 w-8 p-0 text-slate-600 hover:text-blue-600 hover:bg-blue-50"
                          title="شوف التفاصيل"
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
                          title="طبع التشيكي"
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
                                <span>شوف دوسي البيعة</span>
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link href={`/sales/${sale.id}/receipt`} className="gap-2">
                                <Printer className="h-3.5 w-3.5 text-emerald-600" />
                                <span>طبع التشيكي</span>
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

        {/* 3. الصفحات */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-slate-200 bg-slate-50/50 text-xs text-slate-500">
          <div>
            كنوريو من{" "}
            <span className="font-semibold tabular-nums text-slate-800">
              {filteredSales.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1}
            </span>{" "}
            حتى{" "}
            <span className="font-semibold tabular-nums text-slate-800">
              {Math.min(currentPage * ITEMS_PER_PAGE, filteredSales.length)}
            </span>{" "}
            من{" "}
            <span className="font-semibold tabular-nums text-slate-800">
              {filteredSales.length}
            </span>{" "}
            بيعة
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="h-8 px-2.5 text-xs border-slate-200 bg-white"
            >
              <ChevronRight className="h-3.5 w-3.5 me-1" />
              اللي قبل
            </Button>
            <div className="px-2 font-medium text-slate-700">
              صفحة <span className="tabular-nums">{currentPage}</span> من{" "}
              <span className="tabular-nums">{totalPages}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="h-8 px-2.5 text-xs border-slate-200 bg-white"
            >
              اللي من بعد
              <ChevronLeft className="h-3.5 w-3.5 ms-1" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
