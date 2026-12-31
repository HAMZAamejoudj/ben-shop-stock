"use client";

import { useState } from "react";
import Link from "next/link";
import { Printer, ArrowLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRepairsStore } from "@/stores/repairs-store";
import { useLocale } from "@/lib/i18n";
import { RepairReceiptA4 } from "./repair-receipt-a4";
import {
  RepairReceiptThermal80,
  RepairReceiptLabel,
} from "./repair-receipt-formats";

interface RepairReceiptProps {
  repairId: string;
}

export function RepairReceipt({ repairId }: RepairReceiptProps) {
  const { t } = useLocale();
  const [printFormat, setPrintFormat] = useState<"a4" | "thermal80" | "label">("a4");
  const getRepair = useRepairsStore((state) => state.getRepair);
  const repair = getRepair(repairId);

  const handlePrint = () => {
    window.print();
  };

  if (!repair) {
    return (
      <div className="py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-800">
          {t("Dossier introuvable", "ما لقيناش هاد الدوسي")}
        </h2>
        <p className="text-sm text-slate-500">
          {t(
            <>
              La réparation <span className="font-mono font-bold">{repairId}</span> n&apos;a pas été trouvée.
            </>,
            <>
              الريباراسيون <span className="font-mono font-bold">{repairId}</span> ما كايناش ف التطبيق.
            </>
          )}
        </p>
        <Button asChild variant="outline">
          <Link href="/repairs">{t("Retour aux réparations", "رجع للريباراسيون")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Print Screen Controls (Hidden during print) */}
      <div className="print:hidden flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-3 flex-wrap">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="text-xs text-slate-600 hover:text-slate-900"
          >
            <Link href={`/repairs/${repair.id}`}>
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              {t("Retour au dossier", "رجع للدوسي")}
            </Link>
          </Button>

          <div className="h-4 w-[1px] bg-slate-200 hidden sm:block" />

          {/* Format Switcher */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => setPrintFormat("a4")}
              className={`px-3 py-1 font-semibold rounded-md transition-all cursor-pointer ${
                printFormat === "a4"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t("Bon A4 Complet", "ورقة A4 كاملة")}
            </button>
            <button
              type="button"
              onClick={() => setPrintFormat("thermal80")}
              className={`px-3 py-1 font-semibold rounded-md transition-all cursor-pointer ${
                printFormat === "thermal80"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t("Ticket Thermique 80 mm", "تشيكي صغير 80 مم")}
            </button>
            <button
              type="button"
              onClick={() => setPrintFormat("label")}
              className={`px-3 py-1 font-semibold rounded-md transition-all cursor-pointer ${
                printFormat === "label"
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t("Étiquette Atelier (Appareil)", "إتيكيت على الجهاز")}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={handlePrint}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold h-9 gap-1.5 shadow-sm"
          >
            <Printer className="h-4 w-4" />
            {t("Imprimer le bon (Ctrl+P)", "طبع (Ctrl+P)")}
          </Button>

          <Button
            asChild
            variant="outline"
            className="text-xs sm:text-sm font-semibold h-9 border-slate-200"
          >
            <Link href="/repairs/new">
              <Plus className="h-3.5 w-3.5 mr-1" />
              {t("Nouveau dossier", "دوسي جديد")}
            </Link>
          </Button>
        </div>
      </div>

      {/* 2. PREVIEW CONTAINER */}
      <div className="flex justify-center print:p-0 print:m-0">
        {printFormat === "a4" && <RepairReceiptA4 repair={repair} />}
        {printFormat === "thermal80" && <RepairReceiptThermal80 repair={repair} />}
        {printFormat === "label" && <RepairReceiptLabel repair={repair} />}
      </div>

      {/* Global CSS for Print */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-receipt,
          #printable-receipt * {
            visibility: visible;
          }
          #printable-receipt {
            position: absolute;
            left: 0;
            top: 0;
            margin: 0 !important;
            padding: ${printFormat === "a4" ? "10mm" : "2mm"} !important;
            box-shadow: none !important;
            border: none !important;
            width: ${printFormat === "a4" ? "100%" : printFormat === "thermal80" ? "80mm" : "60mm"} !important;
          }
          @page {
            size: ${printFormat === "a4" ? "A4 portrait" : printFormat === "thermal80" ? "80mm auto" : "60mm 40mm"};
            margin: 0;
          }
        }
      `}</style>
    </div>
  );
}
