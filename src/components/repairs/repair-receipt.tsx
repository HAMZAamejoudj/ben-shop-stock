"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Printer,
  ArrowLeft,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReceiptLogo } from "@/components/layout/brand-logo";
import { ScannableBarcode } from "@/components/shared/scannable-barcode";
import { useRepairsStore } from "@/stores/repairs-store";
import { formatCurrency, formatDate } from "@/lib/formatters";

interface RepairReceiptProps {
  repairId: string;
}

export function RepairReceipt({ repairId }: RepairReceiptProps) {
  const [printFormat, setPrintFormat] = useState<"a4" | "thermal80" | "label">("a4");
  const getRepair = useRepairsStore((state) => state.getRepair);
  const repair = getRepair(repairId);

  const handlePrint = () => {
    window.print();
  };

  if (!repair) {
    return (
      <div className="py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-800">ما لقيناش هاد الدوسي</h2>
        <p className="text-sm text-slate-500">
          الريباراسيون <span className="font-mono font-bold">{repairId}</span> ما كايناش ف التطبيق.
        </p>
        <Button asChild variant="outline">
          <Link href="/repairs">رجع للريباراسيون</Link>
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
              رجع للدوسي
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
              ورقة A4 كاملة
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
              تشيكي صغير 80 مم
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
              إتيكيت على الجهاز
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={handlePrint}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold h-9 gap-1.5 shadow-sm"
          >
            <Printer className="h-4 w-4" />
            طبع (Ctrl+P)
          </Button>

          <Button
            asChild
            variant="outline"
            className="text-xs sm:text-sm font-semibold h-9 border-slate-200"
          >
            <Link href="/repairs/new">
              <Plus className="h-3.5 w-3.5 mr-1" />
              دوسي جديد
            </Link>
          </Button>
        </div>
      </div>

      {/* 2. PREVIEW CONTAINER */}
      <div className="flex justify-center print:p-0 print:m-0">
        {/* FORMAT A4 COMPLET */}
        {printFormat === "a4" && (
          <div
            id="printable-receipt"
            className="w-full max-w-3xl bg-white text-slate-900 p-8 sm:p-10 border border-slate-200 shadow-lg rounded-xl print:border-none print:shadow-none print:p-0 print:m-0 print:max-w-none text-xs space-y-6"
          >
            {/* Header */}
            <div className="flex justify-between items-start pb-4 border-b-2 border-slate-900">
              <div className="space-y-1">
                <ReceiptLogo width={230} className="mb-1.5" />
                <p className="text-xs font-semibold text-slate-700">
                  متخصصين ف البيسيات، التيليفونات والميكرو سودير
                </p>
                <p className="text-[11px] text-slate-600">
                  الموقع: https://benallainfo.ma • التيليفون: +212 722 542 765
                </p>
                <p className="text-[10px] text-slate-500 font-mono">
                  المحل الكبير، الدار البيضا • ICE: 002345678000091
                </p>
              </div>

              <div className="text-right space-y-1">
                <div className="bg-slate-900 text-white px-3 py-1 rounded font-mono font-bold text-base inline-block">
                  {repair.repairNumber}
                </div>
                <div className="text-[11px] text-slate-500 font-mono block">
                  Réf : {repair.id}
                </div>
                <div className="text-[11px] text-slate-600">
                  وصل نهار: <strong>{formatDate(repair.receptionDate, "short")}</strong>
                </div>
              </div>
            </div>

            {/* Title Bar */}
            <div className="bg-slate-100 p-2.5 rounded-lg text-center font-bold text-xs uppercase tracking-wider text-slate-800">
              تشيكي ديال الريباراسيون
            </div>

            {/* 2-Columns Client & Device */}
            <div className="grid grid-cols-2 gap-6">
              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1.5">
                <span className="font-bold text-slate-900 block pb-1 border-b border-slate-200 text-xs uppercase">
                  معلومات الكليان
                </span>
                <div>
                  <span className="text-slate-500">السمية:</span>{" "}
                  <strong className="text-slate-900">{repair.customer.name}</strong>
                </div>
                <div>
                  <span className="text-slate-500">التيليفون:</span>{" "}
                  <span className="font-mono font-semibold">{repair.customer.phone}</span>
                </div>
                {repair.customer.email && (
                  <div>
                    <span className="text-slate-500">الإيميل:</span> {repair.customer.email}
                  </div>
                )}
                {repair.customer.address && (
                  <div>
                    <span className="text-slate-500">المدينة:</span> {repair.customer.address}
                  </div>
                )}
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1.5">
                <span className="font-bold text-slate-900 block pb-1 border-b border-slate-200 text-xs uppercase">
                  الجهاز اللي خلّاه
                </span>
                <div>
                  <span className="text-slate-500">النوع:</span>{" "}
                  <strong className="text-slate-900">{repair.device.typeLabel}</strong>
                </div>
                <div>
                  <span className="text-slate-500">الماركة والموديل:</span>{" "}
                  <strong className="text-slate-900">{repair.device.brand} {repair.device.model}</strong>
                </div>
                {repair.device.serialNumber && (
                  <div>
                    <span className="text-slate-500">S/N :</span>{" "}
                    <span className="font-mono">{repair.device.serialNumber}</span>
                  </div>
                )}
                {repair.device.imei && (
                  <div>
                    <span className="text-slate-500">IMEI :</span>{" "}
                    <span className="font-mono">{repair.device.imei}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Diagnostic & Breakdown */}
            <div className="p-3.5 rounded-xl border border-slate-200 space-y-2">
              <span className="font-bold text-slate-900 block text-xs uppercase">
                المشكل وشنو لقينا
              </span>
              <div className="p-2.5 bg-slate-50 rounded-lg">
                <span className="font-semibold text-slate-800">شنو قال ليك:</span>{" "}
                <span className="text-slate-900">{repair.issue.reportedIssue}</span>
              </div>
              {repair.issue.detailedDescription && (
                <p className="text-[11px] text-slate-600">
                  الشرح: {repair.issue.detailedDescription}
                </p>
              )}
              {repair.issue.technicianDiagnosis && (
                <div className="p-2.5 bg-blue-50/60 border border-blue-100 rounded-lg">
                  <span className="font-semibold text-blue-900">أول نظرة:</span>{" "}
                  <span className="text-blue-950">{repair.issue.technicianDiagnosis}</span>
                </div>
              )}
            </div>

            {/* Condition & Accessories Table */}
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <span className="font-semibold text-slate-800 block">
                  حالة الجهاز ملي وصل:
                </span>
                <ul className="list-disc list-inside text-[11px] text-slate-600 space-y-0.5">
                  <li>الإيكران: {repair.device.condition.screenCondition}</li>
                  <li>الشاسي: {repair.device.condition.chassisCondition}</li>
                  <li>البطارية: {repair.device.condition.batteryCondition}</li>
                  <li>كان كيشعل ملي وصل: {repair.device.condition.poweredOnAtIntake ? "إيه" : "لا"}</li>
                  {repair.device.condition.visibleDamage && (
                    <li>العطب اللي كيبان: {repair.device.condition.visibleDamage}</li>
                  )}
                </ul>
              </div>

              <div className="space-y-1">
                <span className="font-semibold text-slate-800 block">
                  الحوايج اللي خلّا:
                </span>
                <div className="text-[11px] text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  {repair.accessories.items.length > 0
                    ? repair.accessories.items.join(", ")
                    : "Aucun accessoire déposé"}
                  {repair.accessories.notes && (
                    <span className="block text-slate-500 mt-1 italic">
                      Notes : {repair.accessories.notes}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Financials & Deposit */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/40 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span>الثمن التقريبي:</span>
                <span className="font-mono font-bold tabular-nums text-sm text-slate-900">
                  {formatCurrency(repair.currentQuote.totalTTC)}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs text-emerald-700">
                <span>الأفانس اللي خلّص:</span>
                <span className="font-mono font-bold tabular-nums">
                  {formatCurrency(repair.depositReceived)}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs font-bold pt-1.5 border-t border-slate-200">
                <span>باقي عليه تقريبا:</span>
                <span className="font-mono font-extrabold tabular-nums text-blue-700">
                  {formatCurrency(repair.remainingBalance)}
                </span>
              </div>
            </div>

            {/* Barcode & Terms */}
            <div className="space-y-3 pt-2">
              {/* Barcode simulation */}
              <div className="flex flex-col items-center justify-center space-y-1">
                <ScannableBarcode value={repair.repairNumber} height={46} barWidth={1.8} fontSize={13} />
                <span className="text-[9px] text-slate-500">
                  سكاني هاد الكود ف المحل باش تلقا الدوسي
                </span>
              </div>

              {/* Service Terms */}
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[9px] text-slate-500 space-y-1 leading-relaxed">
                <strong className="text-slate-700 block">الشروط:</strong>
                <p>1. إلا بقا الجهاز 3 شهور من بعد ما عيّطنا ليك وما جيتيش تهزّو، كنعتبروه متخلّى عليه.</p>
                <p>2. خاصك تسيفي الداتا ديالك (تصاور، كونطاكات…) قبل ما تخلّي الجهاز ف المحل.</p>
                <p>3. القطع اللي كنبدلو عندها ݣارانتي 3 شهور — القطعة واليد العاملة (ما كتدخلش الطيحة ولا الما).</p>
                <p>4. هاد التشيكي هو الأصلي — خاصك تجيبو معاك باش تهزّ الجهاز ولا تشتكي.</p>
              </div>

              {/* Signature Zones */}
              <div className="grid grid-cols-2 gap-8 pt-4">
                <div className="border-t border-slate-300 pt-1 text-center">
                  <span className="text-[10px] font-semibold text-slate-700 block">
                    التوقيع ديال الكليان
                  </span>
                  <div className="h-14 flex items-end justify-center text-[10px] text-slate-400 italic">
                    (كتب «موافق» وسيني)
                  </div>
                </div>

                <div className="border-t border-slate-300 pt-1 text-center">
                  <span className="text-[10px] font-semibold text-slate-700 block">
                    توقيع المحل Ben Alla Info
                  </span>
                  <div className="h-14 flex items-end justify-center text-[10px] text-slate-700 font-medium">
                    {repair.technician}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* FORMAT THERMIQUE 80 MM */}
        {printFormat === "thermal80" && (
          <div
            id="printable-receipt"
            style={{ width: "320px" }}
            className="bg-white text-black font-mono text-[11px] leading-snug p-4 border border-dashed border-slate-300 shadow-lg rounded-sm print:border-none print:shadow-none print:p-0 print:m-0 select-none space-y-2.5"
          >
            {/* Header */}
            <div className="text-center space-y-1 pb-2 border-b border-black">
              <div className="flex justify-center pb-0.5">
                <ReceiptLogo width={175} />
              </div>
              <p className="text-[10px] font-sans font-medium text-slate-800">
                ريباراسيون وصيانة
              </p>
              <p className="text-[9px] font-sans text-slate-700">
                التيليفون: +212 722 542 765 • benallainfo.ma
              </p>
            </div>

            {/* Metadata */}
            <div className="py-1 text-[10px] space-y-1 border-b border-dashed border-black">
              <div className="flex justify-between font-bold text-xs">
                <span>رقم الدوسي:</span>
                <span>{repair.repairNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>وصل نهار:</span>
                <span>{formatDate(repair.receptionDate, "short")}</span>
              </div>
              <div className="flex justify-between">
                <span>الكليان:</span>
                <span className="font-semibold">{repair.customer.name}</span>
              </div>
              <div className="flex justify-between">
                <span>التيليفون:</span>
                <span>{repair.customer.phone}</span>
              </div>
            </div>

            {/* Device */}
            <div className="py-1 text-[10px] space-y-0.5 border-b border-dashed border-black">
              <div className="font-bold">{repair.device.brand} {repair.device.model}</div>
              {repair.device.imei && <div>IMEI : {repair.device.imei}</div>}
              {repair.device.serialNumber && <div>S/N : {repair.device.serialNumber}</div>}
              <div className="pt-1 text-slate-800">
                <strong>المشكل:</strong> {repair.issue.reportedIssue}
              </div>
              <div>
                <strong>الحوايج:</strong>{" "}
                {repair.accessories.items.length > 0 ? repair.accessories.items.join(", ") : "Aucun"}
              </div>
            </div>

            {/* Financials */}
            <div className="py-1 text-[10px] space-y-1 border-b border-black">
              <div className="flex justify-between">
                <span>الثمن التقريبي:</span>
                <span>{repair.currentQuote.totalTTC.toFixed(2)} DH</span>
              </div>
              <div className="flex justify-between">
                <span>الأفانس:</span>
                <span>{repair.depositReceived.toFixed(2)} DH</span>
              </div>
              <div className="flex justify-between font-bold text-xs pt-1 border-t border-black">
                <span>باقي عليه:</span>
                <span>{repair.remainingBalance.toFixed(2)} DH</span>
              </div>
            </div>

            {/* Barcode & Notice */}
            <div className="text-center pt-2 space-y-1">
              <div className="flex justify-center py-1">
                <ScannableBarcode value={repair.repairNumber} height={38} barWidth={1.5} fontSize={11} />
              </div>
              <p className="text-[8px] text-slate-600 leading-tight">
                حافظ على هاد التشيكي — بلاه ما تقدرش تهز الجهاز.
              </p>
            </div>
          </div>
        )}

        {/* FORMAT ÉTIQUETTE ATELIER INTERNE */}
        {printFormat === "label" && (
          <div
            id="printable-receipt"
            style={{ width: "240px" }}
            className="bg-white text-black font-mono text-[10px] p-3 border-2 border-black rounded shadow-md print:border-black print:p-2 select-none space-y-1.5"
          >
            <div className="flex justify-between items-center border-b border-black pb-1">
              <span className="font-sans font-bold text-[11px]">BEN ALLA INFO</span>
              <span className="font-bold text-xs">{repair.repairNumber}</span>
            </div>

            <div>
              <span className="font-bold text-xs block truncate">
                {repair.device.brand} {repair.device.model}
              </span>
              <span className="text-[9px] text-slate-700 block">
                الكليان: {repair.customer.name}
              </span>
              {repair.device.imei && (
                <span className="text-[9px] font-mono block">
                  IMEI : {repair.device.imei}
                </span>
              )}
            </div>

            <div className="flex justify-center py-1">
              <ScannableBarcode value={repair.repairNumber} height={30} barWidth={1.4} fontSize={10} />
            </div>

            <div className="flex justify-between text-[8px] pt-1 border-t border-black">
              <span>Dépôt: {formatDate(repair.receptionDate, "short")}</span>
              <span>Tech: {repair.technician}</span>
            </div>
          </div>
        )}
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
