"use client";

import { ReceiptLogo } from "@/components/layout/brand-logo";
import { ScannableBarcode } from "@/components/shared/scannable-barcode";
import { formatDate } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import type { RepairRecord } from "@/types/repairs";
import { SHOP } from "@/lib/shop";

export function RepairReceiptThermal80({ repair }: { repair: RepairRecord }) {
  const { t } = useLocale();

  return (
    <div
      id="printable-receipt"
      style={{ width: "320px" }}
      className="bg-white text-black font-mono text-[11px] leading-snug p-4 border border-dashed border-slate-300 shadow-lg rounded-sm print:border-none print:shadow-none print:p-0 print:m-0 select-none space-y-2.5"
    >
      <div className="text-center space-y-1 pb-2 border-b border-black">
        <div className="flex justify-center pb-0.5">
          <ReceiptLogo width={175} />
        </div>
        <p className="text-[10px] font-sans font-medium text-slate-800">
          {t("Atelier SAV & Réparations", "ريباراسيون وصيانة")}
        </p>
        <p className="text-[9px] font-sans text-slate-700">
          {t(
            [SHOP.phone && `Tél : ${SHOP.phone}`, SHOP.domain].filter(Boolean).join(" • "),
            [SHOP.phone && `التيليفون: ${SHOP.phone}`, SHOP.domain].filter(Boolean).join(" • ")
          )}
        </p>
      </div>

      <div className="py-1 text-[10px] space-y-1 border-b border-dashed border-black">
        <div className="flex justify-between font-bold text-xs">
          <span>{t("ORDRE RÉPARATION :", "رقم الدوسي:")}</span>
          <span>{repair.repairNumber}</span>
        </div>
        <div className="flex justify-between">
          <span>{t("Date de dépôt :", "وصل نهار:")}</span>
          <span>{formatDate(repair.receptionDate, "short")}</span>
        </div>
        <div className="flex justify-between">
          <span>{t("Client :", "الكليان:")}</span>
          <span className="font-semibold">{repair.customer.name}</span>
        </div>
        <div className="flex justify-between">
          <span>{t("Tél :", "التيليفون:")}</span>
          <span>{repair.customer.phone}</span>
        </div>
      </div>

      <div className="py-1 text-[10px] space-y-0.5 border-b border-dashed border-black">
        <div className="font-bold">{repair.device.brand} {repair.device.model}</div>
        {repair.device.imei && <div>IMEI : {repair.device.imei}</div>}
        {repair.device.serialNumber && <div>S/N : {repair.device.serialNumber}</div>}
        <div className="pt-1 text-slate-800">
          <strong>{t("Panne :", "المشكل:")}</strong> {repair.issue.reportedIssue}
        </div>
        <div>
          <strong>{t("Accessoires :", "الحوايج:")}</strong>{" "}
          {repair.accessories.items.length > 0
            ? repair.accessories.items.join(", ")
            : t("Aucun", "والو")}
        </div>
      </div>

      <div className="py-1 text-[10px] space-y-1 border-b border-black">
        <div className="flex justify-between">
          <span>{t("Devis estimé :", "الثمن التقريبي:")}</span>
          <span>{repair.currentQuote.totalTTC.toFixed(2)} DH</span>
        </div>
        <div className="flex justify-between">
          <span>{t("Acompte reçu :", "الأفانس:")}</span>
          <span>{repair.depositReceived.toFixed(2)} DH</span>
        </div>
        <div className="flex justify-between font-bold text-xs pt-1 border-t border-black">
          <span>{t("RESTE ESTIMÉ :", "باقي عليه:")}</span>
          <span>{repair.remainingBalance.toFixed(2)} DH</span>
        </div>
      </div>

      <div className="text-center pt-2 space-y-1">
        <div className="flex justify-center py-1">
          <ScannableBarcode value={repair.repairNumber} height={38} barWidth={1.5} fontSize={11} />
        </div>
        <p className="text-[8px] text-slate-600 leading-tight">
          {t(
            "Conservez impérativement ce ticket pour retirer votre matériel.",
            "حافظ على هاد التشيكي — بلاه ما تقدرش تهز الجهاز."
          )}
        </p>
      </div>
    </div>
  );
}

export function RepairReceiptLabel({ repair }: { repair: RepairRecord }) {
  const { t } = useLocale();

  return (
    <div
      id="printable-receipt"
      style={{ width: "240px" }}
      className="bg-white text-black font-mono text-[10px] p-3 border-2 border-black rounded shadow-md print:border-black print:p-2 select-none space-y-1.5"
    >
      <div className="flex justify-between items-center gap-2 border-b border-black pb-1.5">
        <ReceiptLogo width={98} className="shrink-0" />
        <span className="font-bold text-xs shrink-0">{repair.repairNumber}</span>
      </div>

      <div>
        <span className="font-bold text-xs block truncate">
          {repair.device.brand} {repair.device.model}
        </span>
        <span className="text-[9px] text-slate-700 block">
          {t("Client :", "الكليان:")} {repair.customer.name}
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
  );
}
