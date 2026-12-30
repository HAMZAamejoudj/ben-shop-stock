"use client";

import Link from "next/link";
import {
  ScanLine,
  ArrowDownToLine,
  ArrowUpFromLine,
  Download,
  Boxes,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useInventoryStore } from "@/stores/inventory-store";
import { useProductsStore } from "@/stores/products-store";
import { toast } from "sonner";

export function InventoryHeader() {
  const setScannerOpen = useInventoryStore((state) => state.setScannerOpen);
  const products = useProductsStore((state) => state.products);

  const handleExportCSV = () => {
    try {
      const headers = [
        "ID",
        "سمية السلعة",
        "SKU",
        "الكود بار",
        "النوع",
        "فين كاينة",
        "شحال باقي",
        "حد التنبيه",
        "ثمن الشرا (DH)",
        "القيمة ديال الستوك (DH)",
        "الحالة",
      ];

      const rows = products.map((p) => {
        const status =
          p.quantity === 0
            ? "سالات"
            : p.quantity <= p.alertThreshold
            ? "قريبة تسالي"
            : "كافياك";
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

      toast.success("خرجنا ليك الستوك ف فيشي Excel.");
    } catch {
      toast.error("ما قدرناش نخرجو الفيشي.");
    }
  };

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
      <div className="space-y-1">
        <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#111B35] sm:text-3xl">
          <Boxes className="h-7 w-7 text-[#155DFC]" />
          الستوك ديالي
        </h1>
        <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
          كلشي اللي عندك ف المحل، مرتّب حسب النوع. ملي كتبيع شي حاجة ولا كتدير
          شي قطعة ف ريباراسيون، كتحيّد من الستوك بوحدها.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
        <Button
          type="button"
          onClick={() => setScannerOpen(true)}
          className="col-span-2 h-12 gap-2 rounded-xl bg-[#155DFC] text-base font-semibold text-white shadow-xs hover:bg-blue-700 sm:col-span-1"
        >
          <ScanLine className="h-5 w-5" />
          <span>سكاني كود</span>
        </Button>

        <Button
          asChild
          variant="outline"
          className="h-12 gap-2 rounded-xl border-emerald-300 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
        >
          <Link href="/inventory/receipts/new">
            <ArrowDownToLine className="h-5 w-5" />
            <span>سلعة داخلة</span>
          </Link>
        </Button>

        <Button
          asChild
          variant="outline"
          className="h-12 gap-2 rounded-xl border-rose-300 text-sm font-semibold text-rose-700 hover:bg-rose-50"
        >
          <Link href="/inventory/outputs/new">
            <ArrowUpFromLine className="h-5 w-5" />
            <span>سلعة خارجة</span>
          </Link>
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={handleExportCSV}
          title="حمّل الستوك ف فيشي Excel"
          className="col-span-2 h-12 gap-2 rounded-xl border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 sm:col-span-1 sm:w-12 sm:px-0"
        >
          <Download className="h-5 w-5" />
          <span className="sm:hidden">حمّل الليستة</span>
        </Button>
      </div>
    </div>
  );
}
