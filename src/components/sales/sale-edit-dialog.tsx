"use client";

import * as React from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePosStore } from "@/stores/pos-store";
import { useLocale } from "@/lib/i18n";
import type { PaymentMethod, Sale } from "@/types/sales";

interface SaleEditDialogProps {
  sale: Sale | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SaleEditDialog({
  sale,
  open,
  onOpenChange,
}: SaleEditDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {open && sale && (
          <SaleEditBody sale={sale} onDone={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function SaleEditBody({
  sale,
  onDone,
}: {
  sale: Sale;
  onDone: () => void;
}) {
  const { t } = useLocale();
  const updateSale = usePosStore((s) => s.updateSale);

  const [customerName, setCustomerName] = React.useState(sale.customer.name);
  const [customerPhone, setCustomerPhone] = React.useState(
    sale.customer.phone ?? ""
  );
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>(
    sale.payment.method
  );
  const [paymentReference, setPaymentReference] = React.useState(
    sale.payment.reference ?? ""
  );
  const [notes, setNotes] = React.useState(sale.notes ?? "");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateSale(sale.id, {
      customerName,
      customerPhone,
      paymentMethod,
      paymentReference,
      notes,
    });
    if (!res.success) {
      toast.error(
        res.error ?? t("Modification impossible.", "ما قدرناش نبدّلو البيعة.")
      );
      return;
    }
    toast.success(
      t(
        `Vente ${sale.receiptNumber} modifiée.`,
        `البيعة ${sale.receiptNumber} تبدّلات.`
      )
    );
    onDone();
  };

  return (
    <form onSubmit={submit}>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <Pencil className="h-4 w-4 text-[#155DFC]" />
          {t(
            `Modifier la vente ${sale.receiptNumber}`,
            `بدّل البيعة ${sale.receiptNumber}`
          )}
        </DialogTitle>
        <DialogDescription>
          {t(
            "Mettez à jour le client, le mode de paiement ou les notes.",
            "بدّل معلومات الكليان، طريقة الخلاص ولا الملاحظات."
          )}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4 py-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="sale-customer">{t("Client", "الكليان")}</Label>
            <Input
              id="sale-customer"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sale-phone">{t("Téléphone", "التيليفون")}</Label>
            <Input
              id="sale-phone"
              dir="ltr"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="+212 6..."
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="sale-method">
              {t("Mode de paiement", "كيفاش خلّص")}
            </Label>
            <Select
              value={paymentMethod}
              onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}
            >
              <SelectTrigger id="sale-method">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="card">
                  {t("Carte (CMI)", "كارط بانكير (CMI)")}
                </SelectItem>
                <SelectItem value="cash">{t("Espèces", "كاش")}</SelectItem>
                <SelectItem value="transfer">
                  {t("Virement", "فيرمون بانكير")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sale-ref">
              {t("Référence paiement", "مرجع الخلاص")}
            </Label>
            <Input
              id="sale-ref"
              dir="ltr"
              value={paymentReference}
              onChange={(e) => setPaymentReference(e.target.value)}
              placeholder="AUTH-..."
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="sale-notes">{t("Notes", "ملاحظات")}</Label>
          <Textarea
            id="sale-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
          />
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          {t("Annuler", "لغي")}
        </Button>
        <Button
          type="submit"
          className="bg-[#155DFC] text-white hover:bg-[#1249CC]"
        >
          {t("Enregistrer", "حفظ")}
        </Button>
      </DialogFooter>
    </form>
  );
}
