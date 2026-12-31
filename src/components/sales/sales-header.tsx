"use client";

import Link from "next/link";
import { ShoppingCart, Download, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { usePosStore } from "@/stores/pos-store";
import { useLocale } from "@/lib/i18n";
import { toast } from "sonner";
import { formatDateTimeAr } from "@/lib/stock-display";

export function SalesHeader() {
  const { t, isDarija } = useLocale();
  const sales = usePosStore((state) => state.sales);

  const handleExportCSV = () => {
    if (sales.length === 0) {
      toast.error(t("Aucune vente à exporter.", "ما كاينة حتى بيعة باش نصدّرو."));
      return;
    }

    const headers = isDarija
      ? [
          "رقم البيعة",
          "رقم التشيكي",
          "التاريخ",
          "الكليان",
          "التيليفون",
          "عدد السلع",
          "المجموع بلا ضريبة (DH)",
          "الضريبة TVA 20% (DH)",
          "الريميز (DH)",
          "المجموع كامل (DH)",
          "كيفاش خلّص",
          "الكيسي",
          "الحالة",
        ]
      : [
          "N° Vente",
          "N° Ticket",
          "Date",
          "Client",
          "Téléphone",
          "Articles (Qté)",
          "Sous-total HT (DH)",
          "TVA 20% (DH)",
          "Remise (DH)",
          "Total TTC (DH)",
          "Mode de paiement",
          "Caissier",
          "Statut",
        ];

    const rows = sales.map((sale) => [
      sale.id,
      sale.receiptNumber,
      isDarija
        ? formatDateTimeAr(sale.createdAt)
        : new Date(sale.createdAt).toLocaleString("fr-FR"),
      `"${sale.customer.name.replace(/"/g, '""')}"`,
      sale.customer.phone || "-",
      sale.totalQuantity,
      sale.subtotalHT.toFixed(2),
      sale.totalVAT.toFixed(2),
      sale.discountAmount.toFixed(2),
      sale.totalTTC.toFixed(2),
      `"${sale.payment.methodLabel}"`,
      `"${sale.cashier}"`,
      sale.status,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8,\uFEFF" +
      [headers.join(";"), ...rows.map((e) => e.join(";"))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `${t("ventes", "albiaat")}-benalla-info-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success(
      t(
        `${sales.length} transaction(s) exportée(s) en CSV.`,
        `تصدّرو ${sales.length} ديال البيعات ف فايل CSV — تلقاه ف Téléchargements.`
      )
    );
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            {t("Ventes", "البيعات")}
          </h1>
          <Badge
            variant="outline"
            className="border-blue-200 bg-blue-50/50 text-blue-700 text-xs py-0.5 gap-1 font-semibold"
          >
            <ShieldAlert className="h-3 w-3 text-blue-500" />
            {t("Mode démo", "نسخة تجريبية")}
          </Badge>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          {t(
            "Historique des tickets, factures et encaissements magasin.",
            "كل التشيكيات اللي خرجات من الكيس: شكون شرا، شنو شرا، وشحال خلّص."
          )}
        </p>
      </div>

      <div className="flex items-center gap-2.5">
        <Button
          variant="outline"
          onClick={handleExportCSV}
          className="border-slate-200 bg-white text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-medium h-9 gap-1.5 shadow-2xs"
        >
          <Download className="h-3.5 w-3.5 text-slate-500" />
          {t("Exporter CSV", "نزّل فايل Excel")}
        </Button>

        <Button
          asChild
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold h-9 gap-1.5 shadow-sm"
        >
          <Link href="/pos">
            <ShoppingCart className="h-3.5 w-3.5" />
            {t("Nouvelle vente (POS)", "بيعة جديدة (الكيس)")}
          </Link>
        </Button>
      </div>
    </div>
  );
}
