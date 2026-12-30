"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Printer, ArrowLeft, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePosStore } from "@/stores/pos-store";
import { formatDateTime } from "@/lib/formatters";
import { formatDateTimeAr, formatWarrantyAr } from "@/lib/stock-display";
import { useLocale } from "@/lib/i18n";
import { ReceiptLogo } from "@/components/layout/brand-logo";
import { useShopSettingsStore } from "@/stores/shop-settings-store";
import { ScannableBarcode } from "@/components/shared/scannable-barcode";

interface ThermalReceiptProps {
  saleId: string;
}

export function ThermalReceipt({ saleId }: ThermalReceiptProps) {
  const { t, isDarija } = useLocale();

  // معلومات المحل كتجي من صفحة الإعدادات، ماشي مكتوبة ف الكود
  const shop = useShopSettingsStore((s) => s.settings);
  const hydrateShop = useShopSettingsStore((s) => s.hydrate);

  useEffect(() => {
    hydrateShop();
  }, [hydrateShop]);

  // العرض كيجي من الإعدادات. إلا بدّلو المستعمل هنا، الاختيار ديالو
  // كيغلب لهاد الطبعة وحدها — بلا effect، باش ما يكونش رندر زايد.
  const [paperOverride, setPaperOverride] = useState<"80mm" | "58mm" | null>(
    null
  );
  const paperWidth = paperOverride ?? shop.receiptWidth;

  const legalLine = [
    shop.ice && `ICE: ${shop.ice}`,
    shop.taxId && `IF: ${shop.taxId}`,
    shop.rc && `RC: ${shop.rc}`,
  ]
    .filter(Boolean)
    .join(" • ");

  const sales = usePosStore((state) => state.sales);
  const sale = sales.find((s) => s.id === saleId || s.receiptNumber === saleId);

  const handlePrint = () => {
    window.print();
  };

  if (!sale) {
    return (
      <div className="py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-800">
          {t("Ticket introuvable", "ما لقيناش هاد التشيكي")}
        </h2>
        <p className="text-sm text-slate-500">
          {t("La transaction ", "البيعة ")}
          <span className="font-mono font-bold">{saleId}</span>{" "}
          {t("n'a pas été trouvée.", "ما كايناش ف التطبيق.")}
        </p>
        <Button asChild variant="outline">
          <Link href="/sales">{t("Retour aux ventes", "رجع للبيعات")}</Link>
        </Button>
      </div>
    );
  }

  const is80mm = paperWidth === "80mm";

  return (
    <div className="space-y-6">
      {/* 1. Screen Control Header (Hidden when printing) */}
      <div className="print:hidden flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-3">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="text-xs text-slate-600 hover:text-slate-900"
          >
            <Link href={`/sales/${sale.id}`}>
              <ArrowLeft className="h-4 w-4 mr-1.5" />
              {t("Retour à la vente", "رجع للبيعة")}
            </Link>
          </Button>

          <div className="h-4 w-[1px] bg-slate-200 hidden sm:block" />

          {/* Width Toggle */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setPaperOverride("80mm")}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                is80mm
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t("Format 80 mm (Standard)", "80 مم (عادي)")}
            </button>
            <button
              type="button"
              onClick={() => setPaperOverride("58mm")}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                !is80mm
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t("Format 58 mm (Compact)", "58 مم (صغير)")}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={handlePrint}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold h-9 gap-1.5 shadow-sm"
          >
            <Printer className="h-4 w-4" />
            {t("Imprimer le ticket (Ctrl+P)", "طبع التشيكي (Ctrl+P)")}
          </Button>

          <Button
            asChild
            variant="outline"
            className="text-xs sm:text-sm font-semibold h-9 border-slate-200"
          >
            <Link href="/pos">
              <ShoppingCart className="h-3.5 w-3.5 mr-1" />
              {t("Nouvelle vente", "بيعة جديدة")}
            </Link>
          </Button>
        </div>
      </div>

      {/* 2. Thermal Receipt Preview Container */}
      <div className="flex justify-center print:p-0 print:m-0">
        <div
          id="printable-receipt"
          style={{ width: is80mm ? "340px" : "260px" }}
          className={`bg-white text-black font-mono text-[11px] leading-snug p-4 border border-dashed border-slate-300 shadow-lg rounded-sm print:border-none print:shadow-none print:p-0 print:m-0 transition-all duration-200 select-none`}
        >
          {/* Header Branding */}
          <div className="text-center space-y-1 pb-3 border-b border-black">
            {shop.receiptShowLogo ? (
              <div className="flex justify-center pb-0.5">
                <ReceiptLogo width={is80mm ? 190 : 150} />
              </div>
            ) : (
              <p className="font-sans text-sm font-bold">{shop.tradeName}</p>
            )}
            {shop.activity && (
              <p className="text-[10px] font-sans font-medium text-slate-800 leading-tight">
                {shop.activity}
              </p>
            )}
            {shop.website && (
              <p className="text-[9px] font-sans text-slate-700">
                {shop.website}
              </p>
            )}
            <p className="text-[9px] font-sans text-slate-600">
              {[shop.address, shop.city].filter(Boolean).join(", ")}
              {shop.phone ? ` • ${shop.phone}` : ""}
            </p>
            {shop.receiptShowLegalIds && legalLine && (
              <p className="text-[8px] text-slate-500 font-sans">{legalLine}</p>
            )}
          </div>

          {/* Ticket Metadata */}
          <div className="py-2.5 text-[10px] space-y-1 border-b border-dashed border-black">
            <div className="flex justify-between font-bold text-[11px]">
              <span>{t("TICKET :", "التشيكي:")}</span>
              <span>{sale.receiptNumber}</span>
            </div>
            <div className="flex justify-between">
              <span>{t("Date :", "النهار:")}</span>
              <span>
                {isDarija ? formatDateTimeAr(sale.createdAt) : formatDateTime(sale.createdAt)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>{t("Réf Vente :", "رقم البيعة:")}</span>
              <span>{sale.id}</span>
            </div>
            <div className="flex justify-between">
              <span>{t("Caissier :", "الكيسيي:")}</span>
              <span>{sale.cashier}</span>
            </div>
            <div className="flex justify-between">
              <span>{t("Client :", "الكليان:")}</span>
              <span className="font-semibold truncate max-w-[150px]">
                {sale.customer.name}
              </span>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="py-2.5 space-y-2 border-b border-dashed border-black">
            <div className="flex justify-between text-[10px] font-bold uppercase pb-1 border-b border-slate-300">
              <span>{t("Désignation", "السلعة")}</span>
              <span className="text-right">{t("Total (DH)", "المجموع (DH)")}</span>
            </div>

            {sale.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="space-y-0.5">
                <div className="font-semibold text-slate-900 leading-tight">
                  {item.name}
                </div>
                <div className="flex justify-between text-[10px] text-slate-700">
                  <span className="tabular-nums">
                    {item.quantity} x {item.unitPriceTTC.toFixed(2)} DH
                    {item.discountAmount > 0 && (
                      <span className="text-rose-600 font-bold ms-1 tabular-nums">
                        (-{item.discountAmount.toFixed(2)} DH)
                      </span>
                    )}
                  </span>
                  <span className="font-bold text-black font-mono tabular-nums">
                    {item.totalTTC.toFixed(2)}
                  </span>
                </div>
                {item.serialNumber && (
                  <div className="text-[9px] text-slate-700 font-mono tabular-nums">
                    * S/N / IMEI : {item.serialNumber}
                  </div>
                )}
                {item.warranty && (
                  <div className="text-[9px] text-slate-600 italic">
                    {t("Garantie :", "الݣارانتي:")}{" "}
                    {isDarija ? formatWarrantyAr(item.warranty) : item.warranty}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Financial Breakdown */}
          <div className="py-2.5 space-y-1 text-[10px] border-b border-black">
            <div className="flex justify-between">
              <span>{t("Total Articles :", "عدد السلع:")}</span>
              <span className="tabular-nums">{sale.totalQuantity}</span>
            </div>
            <div className="flex justify-between">
              <span>{t("Sous-total HT :", "المجموع بلا ضريبة:")}</span>
              <span className="tabular-nums">{sale.subtotalHT.toFixed(2)} DH</span>
            </div>
            <div className="flex justify-between">
              <span>{t("TVA (20%) :", "الضريبة TVA (20%):")}</span>
              <span className="tabular-nums">{sale.totalVAT.toFixed(2)} DH</span>
            </div>
            {sale.discountAmount > 0 && (
              <div className="flex justify-between text-rose-600 font-bold">
                <span>{t("Remise accordée :", "الريميز:")}</span>
                <span className="tabular-nums">-{sale.discountAmount.toFixed(2)} DH</span>
              </div>
            )}
            <div className="flex justify-between items-baseline pt-1.5 border-t border-black text-sm font-black">
              <span className="uppercase">{t("TOTAL TTC :", "المجموع كامل:")}</span>
              <span className="text-base tabular-nums">{sale.totalTTC.toFixed(2)} DH</span>
            </div>
          </div>

          {/* Payment Section */}
          <div className="py-2 text-[10px] space-y-1 border-b border-dashed border-black">
            <div className="flex justify-between">
              <span>{t("Règlement :", "كيفاش خلّص:")}</span>
              <span className="font-bold">{sale.payment.methodLabel}</span>
            </div>
            {sale.payment.method === "cash" && (
              <>
                <div className="flex justify-between">
                  <span>{t("Espèces reçues :", "الكاش اللي عطا:")}</span>
                  <span className="tabular-nums">
                    {(sale.payment.cashReceived || sale.totalTTC).toFixed(2)} DH
                  </span>
                </div>
                {sale.payment.changeGiven !== undefined && (
                  <div className="flex justify-between font-bold">
                    <span>{t("Monnaie rendue :", "الصرف:")}</span>
                    <span className="tabular-nums">{sale.payment.changeGiven.toFixed(2)} DH</span>
                  </div>
                )}
              </>
            )}
            {sale.payment.reference && (
              <div className="flex justify-between">
                <span>{t("Réf. Autorisation :", "رقم العملية:")}</span>
                <span className="font-mono">{sale.payment.reference}</span>
              </div>
            )}
          </div>

          {/* Barcode & Legal Notices */}
          <div className="pt-3 pb-1 text-center space-y-2">
            {/* Scannable receipt barcode */}
            <div className="flex justify-center py-1">
              <ScannableBarcode
                value={sale.receiptNumber}
                height={is80mm ? 40 : 32}
                barWidth={is80mm ? 1.6 : 1.3}
                fontSize={11}
              />
            </div>

            <p className="text-[9px] text-slate-800 leading-tight">
              {t(
                "Les articles vendus bénéficient de la garantie constructeur selon conditions indiquées en magasin.",
                "السلعة عندها الݣارانتي ديال المصنع حسب الشروط اللي معلقين ف المحل."
              )}
            </p>
            <p className="text-[9px] text-slate-800 leading-tight font-semibold">
              {t(
                "Conservez impérativement ce ticket pour tout SAV ou retour sous 7 jours.",
                "حافظ على هاد التشيكي — بلاه ما يمكنش ترجّع ولا تصاوب ف 7 أيام."
              )}
            </p>

            <div className="pt-1 border-t border-slate-300">
              <p className="text-[10px] font-bold font-sans">
                {t("MERCI DE VOTRE CONFIANCE !", "شكرا على الثقة!")}
              </p>
              <p className="text-[9px] text-slate-600 font-sans">
                {t(
                  "Retrouvez nos offres sur www.benallainfo.ma",
                  "شوف العروض ديالنا ف www.benallainfo.ma"
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Print Specific CSS via styled block */}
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
            width: ${is80mm ? "80mm" : "58mm"} !important;
            margin: 0 !important;
            padding: 2mm !important;
            box-shadow: none !important;
            border: none !important;
          }
          @page {
            size: ${is80mm ? "80mm" : "58mm"} auto;
            margin: 0;
          }
        }
      `}</style>
    </div>
  );
}
