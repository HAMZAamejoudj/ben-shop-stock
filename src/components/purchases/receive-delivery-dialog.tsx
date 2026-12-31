"use client";

import * as React from "react";
import { PackageCheck, Truck } from "lucide-react";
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
import { usePurchasesStore } from "@/stores/purchases-store";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { getLandedUnitCost } from "@/lib/purchase-totals";
import type { PurchaseOrder } from "@/types/purchases";

interface ReceiveDeliveryDialogProps {
  order: PurchaseOrder | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReceiveDeliveryDialog({
  order,
  open,
  onOpenChange,
}: ReceiveDeliveryDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        {open && order && (
          <ReceiveBody order={order} onDone={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function ReceiveBody({
  order,
  onDone,
}: {
  order: PurchaseOrder;
  onDone: () => void;
}) {
  const { t } = useLocale();
  const receiveDelivery = usePurchasesStore((s) => s.receiveDelivery);

  const outstanding = React.useMemo(
    () =>
      order.lines
        .map((line) => ({
          line,
          remaining: line.quantityOrdered - line.quantityReceived,
        }))
        .filter((entry) => entry.remaining > 0),
    [order.lines]
  );

  // Everything outstanding is pre-filled: a full delivery is the usual case
  // and should be one click.
  const [quantities, setQuantities] = React.useState<Record<string, string>>(() =>
    Object.fromEntries(outstanding.map((e) => [e.line.id, String(e.remaining)]))
  );

  const submit = (event: React.FormEvent) => {
    event.preventDefault();

    const received = outstanding.map((entry) => ({
      lineId: entry.line.id,
      quantity: Math.max(0, Math.floor(Number(quantities[entry.line.id]) || 0)),
    }));

    const result = receiveDelivery(order.id, received);
    if (!result.success) {
      toast.error(result.error ?? t("Réception impossible.", "ما قدرناش ندخّلو السلعة."));
      return;
    }

    const total = received.reduce((n, r) => n + r.quantity, 0);
    toast.success(
      t(
        `${total} article(s) entrés en stock.`,
        `${total} ديال الحوايج دخلو للستوك.`
      ),
      {
        description: t(
          `Commande ${order.reference} · prix de revient mis à jour.`,
          `الكوموند ${order.reference} — وثمن التكلفة تحسب من جديد.`
        ),
      }
    );
    onDone();
  };

  return (
    <form onSubmit={submit}>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <Truck className="h-5 w-5 text-[#155DFC]" />
          {t("Réceptionner la livraison", "السلعة وصلات")}
        </DialogTitle>
        <DialogDescription>
          {t(
            "Comptez ce qui est réellement arrivé. Le stock monte des quantités saisies et le prix de revient de chaque article est recalculé avec sa part de transport.",
            "حسب بعينيك شنو وصل بصح وكتبو هنا. الستوك غادي يزيد بهاد الأرقام، وثمن التكلفة ديال كل حاجة غادي يتحسب من جديد ومعاه حصتو من ثمن النقل."
          )}
        </DialogDescription>
      </DialogHeader>

      <div className="max-h-[55vh] space-y-2.5 overflow-y-auto py-5 pr-1">
        {outstanding.map(({ line, remaining }) => (
          <div
            key={line.id}
            className="flex flex-col gap-3 rounded-xl border border-slate-200 p-3.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p
                dir="auto"
                className="truncate text-base font-semibold text-[#111B35]"
              >
                {line.productName}
              </p>
              <p className="mt-0.5 text-sm text-slate-600">
                <span className="font-mono" dir="ltr">
                  {line.sku}
                </span>{" "}
                · {t("commandé", "كوماندّيتي")}{" "}
                <span className="tabular-nums">{line.quantityOrdered}</span> ·{" "}
                {t("déjà reçu", "وصلك من قبل")}{" "}
                <span className="tabular-nums">{line.quantityReceived}</span>
              </p>
              <p className="mt-0.5 text-sm text-slate-500">
                {t("Achat", "شريتيها بـ")}{" "}
                <span className="tabular-nums">
                  {formatCurrency(line.unitCost, { showDecimals: false })}
                </span>{" "}
                → {t("revient", "كتكلّفك")}{" "}
                <strong className="tabular-nums text-slate-700">
                  {formatCurrency(getLandedUnitCost(order, line), {
                    showDecimals: false,
                  })}
                </strong>{" "}
                {t("avec transport", "مع النقل")}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Input
                type="number"
                min={0}
                max={remaining}
                value={quantities[line.id] ?? ""}
                onChange={(e) =>
                  setQuantities((prev) => ({ ...prev, [line.id]: e.target.value }))
                }
                dir="ltr"
                className="h-11 w-24 text-center text-base font-bold tabular-nums"
                aria-label={t(
                  `Quantité reçue pour ${line.productName}`,
                  `شحال وصل من ${line.productName}`
                )}
              />
              <span className="whitespace-nowrap text-sm text-slate-500">
                {t<React.ReactNode>(
                  `/ ${remaining} restant${remaining > 1 ? "s" : ""}`,
                  <>
                    من <span className="tabular-nums">{remaining}</span> باقيين
                  </>
                )}
              </span>
            </div>
          </div>
        ))}

        {outstanding.length === 0 && (
          <p className="py-6 text-center text-base text-slate-600">
            {t(
              "Toute la commande a déjà été reçue.",
              "الكوموند كامل وصل، ما بقا والو."
            )}
          </p>
        )}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" className="h-11" onClick={onDone}>
          {t("Annuler", "سمح")}
        </Button>
        <Button
          type="submit"
          disabled={outstanding.length === 0}
          className="h-11 gap-2 bg-emerald-600 text-white hover:bg-emerald-700"
        >
          <PackageCheck className="h-4 w-4" />
          {t("Entrer en stock", "دخّلها للستوك")}
        </Button>
      </DialogFooter>
    </form>
  );
}
