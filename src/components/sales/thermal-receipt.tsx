"use client";

import { useState } from "react";
import Link from "next/link";
import { Printer, ArrowLeft, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePosStore } from "@/stores/pos-store";
import { formatDateTime } from "@/lib/formatters";

interface ThermalReceiptProps {
  saleId: string;
}

export function ThermalReceipt({ saleId }: ThermalReceiptProps) {
  const [paperWidth, setPaperWidth] = useState<"80mm" | "58mm">("80mm");
  const sales = usePosStore((state) => state.sales);
  const sale = sales.find((s) => s.id === saleId || s.receiptNumber === saleId);

  const handlePrint = () => {
    window.print();
  };

  if (!sale) {
    return (
      <div className="py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-800">Ticket introuvable</h2>
        <p className="text-sm text-slate-500">
          La transaction <span className="font-mono font-bold">{saleId}</span> n&apos;a pas été trouvée.
        </p>
        <Button asChild variant="outline">
          <Link href="/sales">Retour aux ventes</Link>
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
              Retour à la vente
            </Link>
          </Button>

          <div className="h-4 w-[1px] bg-slate-200 hidden sm:block" />

          {/* Width Toggle */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setPaperWidth("80mm")}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                is80mm
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Format 80 mm (Standard)
            </button>
            <button
              type="button"
              onClick={() => setPaperWidth("58mm")}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                !is80mm
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Format 58 mm (Compact)
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={handlePrint}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold h-9 gap-1.5 shadow-sm"
          >
            <Printer className="h-4 w-4" />
            Imprimer le ticket (Ctrl+P)
          </Button>

          <Button
            asChild
            variant="outline"
            className="text-xs sm:text-sm font-semibold h-9 border-slate-200"
          >
            <Link href="/pos">
              <ShoppingCart className="h-3.5 w-3.5 mr-1" />
              Nouvelle vente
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
            <h1 className="text-base font-black tracking-wider uppercase font-sans">
              BEN ALLA INFO
            </h1>
            <p className="text-[10px] font-sans font-medium text-slate-800 leading-tight">
              Informatique • High-Tech • Électroménager
            </p>
            <p className="text-[9px] font-sans text-slate-700">
              Site web : https://benallainfo.ma
            </p>
            <p className="text-[9px] font-sans text-slate-600">
              Magasin Principal • Tél : +212 5 22 00 00 00
            </p>
            <p className="text-[8px] text-slate-500 font-sans">
              ICE : 002345678000091 • IF : 45678912 • RC : 123456
            </p>
          </div>

          {/* Ticket Metadata */}
          <div className="py-2.5 text-[10px] space-y-1 border-b border-dashed border-black">
            <div className="flex justify-between font-bold text-[11px]">
              <span>TICKET :</span>
              <span>{sale.receiptNumber}</span>
            </div>
            <div className="flex justify-between">
              <span>Date :</span>
              <span>{formatDateTime(sale.createdAt)}</span>
            </div>
            <div className="flex justify-between">
              <span>Réf Vente :</span>
              <span>{sale.id}</span>
            </div>
            <div className="flex justify-between">
              <span>Caissier :</span>
              <span>{sale.cashier}</span>
            </div>
            <div className="flex justify-between">
              <span>Client :</span>
              <span className="font-semibold truncate max-w-[150px]">
                {sale.customer.name}
              </span>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="py-2.5 space-y-2 border-b border-dashed border-black">
            <div className="flex justify-between text-[10px] font-bold uppercase pb-1 border-b border-slate-300">
              <span>Désignation</span>
              <span className="text-right">Total (DH)</span>
            </div>

            {sale.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="space-y-0.5">
                <div className="font-semibold text-slate-900 leading-tight">
                  {item.name}
                </div>
                <div className="flex justify-between text-[10px] text-slate-700">
                  <span>
                    {item.quantity} x {item.unitPriceTTC.toFixed(2)} DH
                    {item.discountAmount > 0 && (
                      <span className="text-rose-600 font-bold ml-1">
                        (-{item.discountAmount.toFixed(2)} DH)
                      </span>
                    )}
                  </span>
                  <span className="font-bold text-black font-mono">
                    {item.totalTTC.toFixed(2)}
                  </span>
                </div>
                {item.serialNumber && (
                  <div className="text-[9px] text-slate-700 font-mono">
                    * S/N / IMEI : {item.serialNumber}
                  </div>
                )}
                {item.warranty && (
                  <div className="text-[9px] text-slate-600 italic">
                    Garantie : {item.warranty}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Financial Breakdown */}
          <div className="py-2.5 space-y-1 text-[10px] border-b border-black">
            <div className="flex justify-between">
              <span>Total Articles :</span>
              <span>{sale.totalQuantity}</span>
            </div>
            <div className="flex justify-between">
              <span>Sous-total HT :</span>
              <span>{sale.subtotalHT.toFixed(2)} DH</span>
            </div>
            <div className="flex justify-between">
              <span>TVA (20%) :</span>
              <span>{sale.totalVAT.toFixed(2)} DH</span>
            </div>
            {sale.discountAmount > 0 && (
              <div className="flex justify-between text-rose-600 font-bold">
                <span>Remise accordée :</span>
                <span>-{sale.discountAmount.toFixed(2)} DH</span>
              </div>
            )}
            <div className="flex justify-between items-baseline pt-1.5 border-t border-black text-sm font-black">
              <span className="uppercase">TOTAL TTC :</span>
              <span className="text-base">{sale.totalTTC.toFixed(2)} DH</span>
            </div>
          </div>

          {/* Payment Section */}
          <div className="py-2 text-[10px] space-y-1 border-b border-dashed border-black">
            <div className="flex justify-between">
              <span>Règlement :</span>
              <span className="font-bold">{sale.payment.methodLabel}</span>
            </div>
            {sale.payment.method === "cash" && (
              <>
                <div className="flex justify-between">
                  <span>Espèces reçues :</span>
                  <span>
                    {(sale.payment.cashReceived || sale.totalTTC).toFixed(2)} DH
                  </span>
                </div>
                {sale.payment.changeGiven !== undefined && (
                  <div className="flex justify-between font-bold">
                    <span>Monnaie rendue :</span>
                    <span>{sale.payment.changeGiven.toFixed(2)} DH</span>
                  </div>
                )}
              </>
            )}
            {sale.payment.reference && (
              <div className="flex justify-between">
                <span>Réf. Autorisation :</span>
                <span className="font-mono">{sale.payment.reference}</span>
              </div>
            )}
          </div>

          {/* Barcode & Legal Notices */}
          <div className="pt-3 pb-1 text-center space-y-2">
            {/* Visual Barcode / QR Simulation */}
            <div className="flex flex-col items-center justify-center space-y-1">
              <div className="flex items-center gap-0.5 justify-center py-1">
                {/* Visual Barcode pattern */}
                {[2, 4, 1, 3, 2, 4, 2, 1, 3, 2, 4, 1, 3, 2, 4, 1, 2, 4, 3, 1, 2].map(
                  (width, i) => (
                    <div
                      key={i}
                      style={{ width: `${width}px`, height: "28px" }}
                      className="bg-black"
                    />
                  )
                )}
              </div>
              <span className="text-[9px] tracking-widest font-mono">
                {sale.receiptNumber}
              </span>
            </div>

            <p className="text-[9px] text-slate-800 leading-tight">
              Les articles vendus bénéficient de la garantie constructeur selon conditions indiquées en magasin.
            </p>
            <p className="text-[9px] text-slate-800 leading-tight font-semibold">
              Conservez impérativement ce ticket pour tout SAV ou retour sous 7 jours.
            </p>

            <div className="pt-1 border-t border-slate-300">
              <p className="text-[10px] font-bold font-sans">
                MERCI DE VOTRE CONFIANCE !
              </p>
              <p className="text-[9px] text-slate-600 font-sans">
                Retrouvez nos offres sur www.benallainfo.ma
              </p>
              <p className="text-[8px] text-slate-400 mt-1 italic">
                Mode démonstration — Document non fiscal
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
