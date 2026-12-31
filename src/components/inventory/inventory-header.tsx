"use client";

import Link from "next/link";
import { ScanLine, Download, Boxes, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useInventoryStore } from "@/stores/inventory-store";
import { useProductsStore } from "@/stores/products-store";
import { useLocale } from "@/lib/i18n";
import { toast } from "sonner";

export function InventoryHeader() {
  const { t } = useLocale();
  const setScannerOpen = useInventoryStore((state) => state.setScannerOpen);
  const products = useProductsStore((state) => state.products);

  const handleExportCSV = () => {
    try {
      const headers = [
        "ID",
        t("Nom du produit", "سمية السلعة"),
        "SKU",
        t("Code-barres", "الكود بار"),
        t("Catégorie", "النوع"),
        t("Emplacement", "فين كاينة"),
        t("Stock actuel", "شحال باقي"),
        t("Seuil alerte", "حد التنبيه"),
        t("Prix achat HT (DH)", "ثمن الشرا (DH)"),
        t("Valeur stock HT (DH)", "القيمة ديال الستوك (DH)"),
        t("Statut stock", "الحالة"),
      ];

      const rows = products.map((p) => {
        const status =
          p.quantity === 0
            ? t("Rupture", "سالات")
            : p.quantity <= p.alertThreshold
              ? t("Stock faible", "قريبة تسالي")
              : t("En stock", "كافياك");
        const valHT = p.quantity * (p.purchasePrice || 0);

        return [
          p.id,
          `"${p.name.replace(/"/g, '""')}"`,
          p.sku,
          p.barcode,
          `"${p.category}"`,
          `"${p.location}"`,
          p.quantity,
          p.alertThreshold,
          p.purchasePrice || 0,
          valHT,
          status,
        ].join(";");
      });

      const csvContent =
        "data:text/csv;charset=utf-8,\uFEFF" + [headers.join(";"), ...rows].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute(
        "download",
        `etat_stock_benalla_${new Date().toISOString().slice(0, 10)}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success(
        t(
          "État du stock exporté au format CSV.",
          "خرجنا ليك الستوك ف فيشي Excel."
        )
      );
    } catch {
      toast.error(t("Échec de l'export CSV.", "ما قدرناش نخرجو الفيشي."));
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="space-y-0.5 min-w-0">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-blue-50 text-[#155DFC] flex items-center justify-center shrink-0 dark:bg-blue-950/60 dark:text-blue-400">
            <Boxes className="h-4.5 w-4.5" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111B35] dark:text-white truncate">
            {t("Mon stock", "الستوك ديالي")}
          </h1>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
          {t(
            "Suivez les quantités, gérez les entrées/sorties et contrôlez la valeur du stock.",
            "تدبير المخزون ديال المحل: شوف الكميات، دخل/خرج السلعة، وقيمة الستوك ديالك."
          )}
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <Button
          type="button"
          variant="outline"
          onClick={handleExportCSV}
          title={t("Exporter le stock en CSV", "تصدير Excel")}
          className="h-11 md:h-9 w-11 md:w-9 p-0 rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300"
        >
          <Download className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={() => setScannerOpen(true)}
          className="h-11 md:h-9 gap-1.5 rounded-xl border-blue-200 bg-blue-50/60 text-xs font-semibold text-[#155DFC] hover:bg-blue-100/70 px-3 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-400"
        >
          <ScanLine className="h-4 w-4" />
          <span>{t("Scanner", "سكاني كود")}</span>
        </Button>

        <Button
          asChild
          className="h-11 md:h-9 gap-1.5 rounded-xl bg-[#155DFC] text-xs font-semibold text-white shadow-xs hover:bg-[#1249CC] px-3.5"
        >
          <Link href="/products/new">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">{t("Ajouter un produit", "زيد سلعة جديدة")}</span>
            <span className="sm:hidden">{t("Ajouter", "زيد سلعة")}</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}
