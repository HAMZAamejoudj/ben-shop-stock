"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Printer,
  Receipt,
  CheckCircle2,
  Calendar,
  ShoppingCart,
  Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { usePosStore } from "@/stores/pos-store";
import { formatDateTime } from "@/lib/formatters";
import { formatDateTimeAr } from "@/lib/stock-display";
import { useLocale } from "@/lib/i18n";
import {
  SaleItemsTableCard,
  SaleInventoryCard,
  SaleSidebarCards,
} from "./sale-detail-cards";

interface SaleDetailViewProps {
  saleId: string;
}

export function SaleDetailView({ saleId }: SaleDetailViewProps) {
  const { t, isDarija } = useLocale();
  const sales = usePosStore((state) => state.sales);
  const sale = sales.find(
    (s) => s.id === saleId || s.receiptNumber === saleId
  );

  if (!sale) {
    return (
      <div className="py-16 text-center space-y-4">
        <Receipt className="h-12 w-12 mx-auto text-slate-300" />
        <h2 className="text-xl font-bold text-slate-800">
          {t("Vente introuvable", "ما لقيناش هاد البيعة")}
        </h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          {t("La transaction ", "البيعة ")}
          <span className="font-mono font-bold" dir="ltr">
            {saleId}
          </span>{" "}
          {t(
            "n'existe pas ou a été réinitialisée.",
            "ما كايناش، ولا تمسحات ملي تعاود حمّل التطبيق."
          )}
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/sales">
            <ArrowLeft className="h-4 w-4 me-2" />
            {t("Retour aux ventes", "رجع للبيعات")}
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/sales"
            className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors mb-1 gap-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t("Retour aux ventes", "رجع للبيعات")}</span>
          </Link>

          <div className="flex items-center gap-3 flex-wrap">
            <h1
              dir="ltr"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 font-mono"
            >
              {sale.receiptNumber}
            </h1>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-emerald-700 text-xs font-semibold gap-1"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              {t("Payé / Complété", "تخلّص وسالا")}
            </Badge>
            <span className="text-xs font-mono text-slate-400">
              {t("Réf:", "الرقم:")} <span dir="ltr">{sale.id}</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 flex items-center gap-2">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              {isDarija ? formatDateTimeAr(sale.createdAt) : formatDateTime(sale.createdAt)}
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Store className="h-3.5 w-3.5 text-slate-400" />
              <span dir="auto">{sale.store}</span>
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="outline"
            className="border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold h-9 gap-1.5 shadow-2xs"
          >
            <Link href={`/sales/${sale.id}/receipt`}>
              <Printer className="h-3.5 w-3.5 text-emerald-600" />
              {t("Imprimer le ticket", "طبع التشيكي")}
            </Link>
          </Button>

          <Button
            asChild
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold h-9 gap-1.5 shadow-sm"
          >
            <Link href="/pos">
              <ShoppingCart className="h-3.5 w-3.5" />
              {t("Nouvelle vente", "بيعة جديدة")}
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-6">
          <SaleItemsTableCard sale={sale} />
          <SaleInventoryCard sale={sale} />
        </div>
        <SaleSidebarCards sale={sale} />
      </div>
    </div>
  );
}
