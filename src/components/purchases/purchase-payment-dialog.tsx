"use client";

import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { usePurchasesStore } from "@/stores/purchases-store";
import { getPurchaseTotals } from "@/lib/purchase-totals";
import {
  PAYMENT_METHOD_LABEL,
  type PurchaseOrder,
  type PurchasePayment,
} from "@/types/purchases";

export function PaymentDialog({
  order,
  open,
  onOpenChange,
}: {
  order: PurchaseOrder | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && order && (
          <PaymentBody order={order} onDone={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function PaymentBody({
  order,
  onDone,
}: {
  order: PurchaseOrder;
  onDone: () => void;
}) {
  const { t } = useLocale();
  const recordPayment = usePurchasesStore((s) => s.recordPayment);
  const setInvoiceNumber = usePurchasesStore((s) => s.setInvoiceNumber);
  const totals = getPurchaseTotals(order);

  const [amount, setAmount] = React.useState(String(totals.remaining));
  const [method, setMethod] =
    React.useState<PurchasePayment["method"]>("virement");
  const [reference, setReference] = React.useState("");
  const [invoice, setInvoice] = React.useState(order.invoiceNumber ?? "");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();

    const result = recordPayment(order.id, {
      amount: Number(amount) || 0,
      method,
      reference: reference.trim() || undefined,
    });

    if (!result.success) {
      toast.error(result.error ?? t("Paiement refusé.", "الخلاص ما تقبلش."));
      return;
    }

    if (invoice.trim() !== (order.invoiceNumber ?? "")) {
      setInvoiceNumber(order.id, invoice);
    }

    toast.success(t("Paiement enregistré.", "الخلاص تسجّل."));
    onDone();
  };

  return (
    <form onSubmit={submit}>
      <DialogHeader>
        <DialogTitle>
          {t("Paiement", "خلاص")} — <span dir="auto">{order.supplierName}</span>
        </DialogTitle>
      </DialogHeader>

      <div className="space-y-4 py-5">
        <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-900/40">
          <div className="flex justify-between">
            <span className="text-slate-600">
              {t("Total TTC", "المجموع بالضريبة")}
            </span>
            <span className="font-semibold tabular-nums">
              {formatCurrency(totals.totalTTC)}
            </span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-slate-600">
              {t("Déjà payé", "اللي خلّصتي من قبل")}
            </span>
            <span className="font-semibold tabular-nums">
              {formatCurrency(totals.totalPaid)}
            </span>
          </div>
          <div className="mt-1 flex justify-between border-t border-slate-200 pt-1 font-bold text-rose-700">
            <span>{t("Reste à payer", "باقي خاصك تخلّص")}</span>
            <span className="tabular-nums">{formatCurrency(totals.remaining)}</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="pay-amount">
            {t("Montant versé (DH)", "شحال غادي تخلّص دابا (DH)")}
          </Label>
          <Input
            id="pay-amount"
            type="number"
            min={0}
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            dir="ltr"
            className="h-11 text-start text-lg font-bold tabular-nums"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="pay-method">
            {t("Moyen", "كيفاش غادي تخلّص")}
          </Label>
          <Select
            value={method}
            onValueChange={(v) => setMethod(v as PurchasePayment["method"])}
          >
            <SelectTrigger id="pay-method" className="h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(
                Object.keys(PAYMENT_METHOD_LABEL) as PurchasePayment["method"][]
              ).map((key) => (
                <SelectItem key={key} value={key}>
                  {PAYMENT_METHOD_LABEL[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="pay-ref">
            {t("Référence (chèque, virement)", "الرقم ديال الشيك ولا الفيرمون")}
          </Label>
          <Input
            id="pay-ref"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            dir="ltr"
            className="h-11 text-start"
            placeholder={t("CHQ-..., VIR-...", "CHQ-… ، VIR-…")}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="pay-invoice">
            {t("N° de facture fournisseur", "رقم الفاكتورة ديال الفورنيسور")}
          </Label>
          <Input
            id="pay-invoice"
            value={invoice}
            onChange={(e) => setInvoice(e.target.value)}
            dir="ltr"
            className="h-11 text-start"
            placeholder={t("FA-...", "FA-…")}
          />
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" className="h-11" onClick={onDone}>
          {t("Annuler", "سمح")}
        </Button>
        <Button
          type="submit"
          className="h-11 bg-[#155DFC] text-white hover:bg-[#1150DC]"
        >
          {t("Enregistrer", "سجّل الخلاص")}
        </Button>
      </DialogFooter>
    </form>
  );
}
