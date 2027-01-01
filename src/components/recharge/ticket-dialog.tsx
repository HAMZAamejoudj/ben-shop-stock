"use client";

import { createPortal } from "react-dom";
import { Printer } from "lucide-react";
import { ReceiptLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLocale } from "@/lib/i18n";
import { OPERATOR_META, PUCE, type RechargeSale } from "@/lib/recharge";
import { useShopSettingsStore } from "@/stores/shop-settings-store";
import { money, percent } from "./shared";
import { SHOP } from "@/lib/shop";

function Ticket({ sale }: { sale: RechargeSale }) {
  const { t } = useLocale();
  const shop = useShopSettingsStore((s) => s.settings);
  const rows = (label: React.ReactNode, value: string, strong = false) => (
    <div className={`flex justify-between gap-2 ${strong ? "text-[13px] font-bold" : ""}`}>
      <span>{label}</span>
      <span dir="ltr">{value}</span>
    </div>
  );

  return (
    <div className="mx-auto w-[72mm] bg-white p-3 font-mono text-[11px] leading-snug text-black">
      <div className="text-center">
        <ReceiptLogo width={150} className="mx-auto" />
        <p dir="ltr">{SHOP.custom ? SHOP.phone : shop.phone}</p>
        <p>{t("Recharge en gros", "التعبئة بالجملة")}</p>
      </div>
      <hr className="my-2 border-dashed border-black" />
      {rows(t("Ticket", "التيكي"), sale.ref)}
      {rows(t("Date", "التاريخ"), new Date(sale.at).toLocaleString("fr-FR"))}
      {rows(t("Client", "الكليان"), sale.clientName)}
      <hr className="my-2 border-dashed border-black" />
      {sale.lines.map((l) => (
        <div key={`${l.operator}:${l.denom}`} className="mb-1">
          <p className="font-bold">
            {OPERATOR_META[l.operator].name} {l.denom === PUCE ? "SIM" : `${l.denom} DH`}
          </p>
          {rows(
            <span dir="ltr">
              {l.denom === PUCE
                ? `${l.qty} × ${money(l.unitC ?? 0)}`
                : `${l.qty} × ${l.denom} DH  -${percent(l.rateBp)}%`}
            </span>,
            money(l.totalC)
          )}
        </div>
      ))}
      <hr className="my-2 border-dashed border-black" />
      {rows(t("TOTAL", "المجموع"), money(sale.totalC), true)}
      {rows(t("Reçu", "عطانا"), money(sale.receivedC))}
      {rows(t("Rendu", "الصرف"), money(sale.receivedC - sale.totalC))}
      <p className="mt-2 text-center">{shop.receiptFooter}</p>
    </div>
  );
}

export function TicketDialog({ sale, onClose }: { sale: RechargeSale | null; onClose: () => void }) {
  const { t, isDarija } = useLocale();
  if (!sale) return null;

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent dir={isDarija ? "rtl" : "ltr"} className="max-h-[90vh] max-w-sm overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("Ticket", "التيكي")}</DialogTitle>
          </DialogHeader>
          <div className="rounded-lg border border-dashed border-slate-300">
            <Ticket sale={sale} />
          </div>
          <Button onClick={() => window.print()} className="h-11 gap-2">
            <Printer className="h-4 w-4" />
            {t("Imprimer", "طبع")}
          </Button>
        </DialogContent>
      </Dialog>

      {/* نسخة للطباعة بوحدها: الورقة ما فيها غير التيكي */}
      {createPortal(
        <div id="recharge-ticket-print" dir={isDarija ? "rtl" : "ltr"}>
          <Ticket sale={sale} />
        </div>,
        document.body
      )}
      <style>{`
        #recharge-ticket-print { display: none; }
        @media print {
          @page { size: 80mm auto; margin: 0; }
          body > *:not(#recharge-ticket-print) { display: none !important; }
          #recharge-ticket-print { display: block; }
        }
      `}</style>
    </>
  );
}
