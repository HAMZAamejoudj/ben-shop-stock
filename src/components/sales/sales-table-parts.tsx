"use client";

import Link from "next/link";
import {
  Search,
  Receipt,
  Eye,
  Printer,
  CreditCard,
  Banknote,
  Building,
  RotateCcw,
  MoreVertical,
  CheckCircle2,
  Pencil,
  Trash2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DateRangePicker, type DateRangeValue } from "@/components/ui/date-range-picker";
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import { formatDateTimeAr } from "@/lib/stock-display";
import { useLocale } from "@/lib/i18n";
import type { PaymentMethod, Sale } from "@/types/sales";

export function SalesPaymentBadge({
  method,
  label,
}: {
  method: PaymentMethod;
  label: string;
}) {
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
}

interface SalesTableFiltersProps {
  searchQuery: string;
  methodFilter: string;
  dateRange: DateRangeValue | null;
  onSearchChange: (value: string) => void;
  onMethodChange: (value: string) => void;
  onDateRangeChange: (value: DateRangeValue | null) => void;
  onReset: () => void;
}

export function SalesTableFilters({
  searchQuery,
  methodFilter,
  dateRange,
  onSearchChange,
  onMethodChange,
  onDateRangeChange,
  onReset,
}: SalesTableFiltersProps) {
  const { t } = useLocale();

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
      <div className="flex flex-1 items-center gap-2.5 max-w-md">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder={t(
              "Rechercher ticket, client, IMEI, produit...",
              "قلّب على تشيكي، كليان، IMEI ولا سلعة…"
            )}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="ps-9 h-9 text-xs sm:text-sm bg-slate-50/50 border-slate-200 focus-visible:bg-white"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <DateRangePicker
          value={dateRange}
          onChange={onDateRangeChange}
          allLabel={t("Toutes les dates", "كل التواريخ")}
        />

        <Select value={methodFilter} onValueChange={onMethodChange}>
          <SelectTrigger className="w-[150px] h-9 text-xs bg-slate-50/50 border-slate-200">
            <SelectValue placeholder={t("Mode de paiement", "كيفاش خلّص")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs">
              {t("Tous les modes", "كيفما خلّص")}
            </SelectItem>
            <SelectItem value="card" className="text-xs">
              {t("Carte (CMI)", "كارط بانكير (CMI)")}
            </SelectItem>
            <SelectItem value="cash" className="text-xs">
              {t("Espèces", "كاش")}
            </SelectItem>
            <SelectItem value="transfer" className="text-xs">
              {t("Virement", "فيرمون بانكير")}
            </SelectItem>
          </SelectContent>
        </Select>

        {(searchQuery || methodFilter !== "all" || dateRange !== null) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="h-9 text-xs text-slate-500 hover:text-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5 me-1" />
            {t("Réinitialiser", "حيّد الفيلتر")}
          </Button>
        )}
      </div>
    </div>
  );
}

export function SalesTableRow({
  sale,
  onSelect,
  onEdit,
  onDelete,
}: {
  sale: Sale;
  onSelect: (sale: Sale) => void;
  onEdit: (sale: Sale) => void;
  onDelete: (sale: Sale) => void;
}) {
  const { t, isDarija } = useLocale();

  return (
    <tr
      onClick={() => onSelect(sale)}
      className="cursor-pointer hover:bg-blue-50/40 transition-colors group"
    >
      <td className="py-2.5 px-3">
        <div className="font-mono font-semibold text-slate-900 flex items-center gap-1.5 whitespace-nowrap">
          <Receipt className="h-3.5 w-3.5 text-blue-600 shrink-0" />
          <span dir="ltr">{sale.receiptNumber}</span>
        </div>
        <div className="text-[11px] font-mono text-slate-400 whitespace-nowrap" dir="ltr">
          {sale.id}
        </div>
      </td>

      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
        {isDarija ? formatDateTimeAr(sale.createdAt) : formatDateTime(sale.createdAt)}
      </td>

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

      <td className="py-2.5 px-3">
        <div className="font-semibold text-slate-800">
          <span className="tabular-nums">{sale.totalQuantity}</span>{" "}
          {isDarija
            ? sale.totalQuantity > 1
              ? "حوايج"
              : "حاجة"
            : `article${sale.totalQuantity > 1 ? "s" : ""}`}
        </div>
        <div
          dir="auto"
          className="text-[11px] text-slate-400 truncate max-w-[160px]"
          title={sale.items.map((i) => i.name).join(isDarija ? "، " : ", ")}
        >
          {sale.items.map((i) => i.name).join(isDarija ? "، " : ", ")}
        </div>
      </td>

      <td className="py-2.5 px-3">
        <SalesPaymentBadge
          method={sale.payment.method}
          label={sale.payment.methodLabel}
        />
      </td>

      <td className="py-2.5 px-3 text-end">
        <span className="font-bold tabular-nums whitespace-nowrap text-slate-900 text-sm">
          {formatCurrency(sale.totalTTC)}
        </span>
        {sale.discountAmount > 0 && (
          <div className="text-[10px] font-semibold text-rose-600 whitespace-nowrap">
            {t("Remise:", "ريميز")}{" "}
            <span className="tabular-nums">-{formatCurrency(sale.discountAmount)}</span>
          </div>
        )}
      </td>

      <td className="py-2.5 px-3 text-center">
        <Badge
          variant="outline"
          className="border-emerald-200 bg-emerald-50 text-emerald-700 text-[11px] font-semibold gap-1 inline-flex"
        >
          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
          {t("Payé", "تخلّص")}
        </Badge>
      </td>

      <td
        className="py-2.5 px-3 text-end whitespace-nowrap"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-end gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onSelect(sale)}
            className="h-8 w-8 p-0 text-slate-600 hover:text-blue-600 hover:bg-blue-50"
            title={t("Voir le détail", "شوف التفاصيل")}
          >
            <Eye className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            asChild
            className="h-8 w-8 p-0 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50"
            title={t("Imprimer le ticket", "طبع التشيكي")}
          >
            <Link href={`/sales/${sale.id}/receipt`}>
              <Printer className="h-4 w-4" />
            </Link>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onEdit(sale)}
            className="h-8 w-8 p-0 text-slate-600 hover:text-amber-600 hover:bg-amber-50"
            title={t("Modifier", "بدّل")}
          >
            <Pencil className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onDelete(sale)}
            className="h-8 w-8 p-0 text-slate-500 hover:text-rose-600 hover:bg-rose-50"
            title={t("Supprimer", "مسح")}
          >
            <Trash2 className="h-4 w-4" />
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
              <DropdownMenuItem
                onClick={() => onSelect(sale)}
                className="gap-2 cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5 text-blue-600" />
                <span>{t("Aperçu rapide", "شوف التفاصيل")}</span>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/sales/${sale.id}/receipt`} className="gap-2">
                  <Printer className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{t("Imprimer ticket thermique", "طبع التشيكي")}</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onEdit(sale)}
                className="gap-2 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5 text-amber-600" />
                <span>{t("Modifier", "بدّل")}</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete(sale)}
                className="gap-2 cursor-pointer text-rose-600 focus:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{t("Supprimer", "مسح")}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </td>
    </tr>
  );
}
