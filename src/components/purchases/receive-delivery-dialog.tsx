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
      toast.error(result.error ?? "Réception impossible.");
      return;
    }

    const total = received.reduce((n, r) => n + r.quantity, 0);
    toast.success(`${total} article(s) entrés en stock.`, {
      description: `Commande ${order.reference} · prix de revient mis à jour.`,
    });
    onDone();
  };

  return (
    <form onSubmit={submit}>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <Truck className="h-5 w-5 text-[#155DFC]" />
          Réceptionner la livraison
        </DialogTitle>
        <DialogDescription>
          Comptez ce qui est réellement arrivé. Le stock monte des quantités
          saisies et le prix de revient de chaque article est recalculé avec sa
          part de transport.
        </DialogDescription>
      </DialogHeader>

      <div className="max-h-[55vh] space-y-2.5 overflow-y-auto py-5 pr-1">
        {outstanding.map(({ line, remaining }) => (
          <div
            key={line.id}
            className="flex flex-col gap-3 rounded-xl border border-slate-200 p-3.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-[#111B35]">
                {line.productName}
              </p>
              <p className="mt-0.5 text-sm text-slate-600">
                <span className="font-mono">{line.sku}</span> · commandé{" "}
                {line.quantityOrdered} · déjà reçu {line.quantityReceived}
              </p>
              <p className="mt-0.5 text-sm text-slate-500">
                Achat {formatCurrency(line.unitCost, { showDecimals: false })} →
                revient{" "}
                <strong className="text-slate-700">
                  {formatCurrency(getLandedUnitCost(order, line), {
                    showDecimals: false,
                  })}
                </strong>{" "}
                avec transport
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
                className="h-11 w-24 text-center text-base font-bold tabular-nums"
                aria-label={`Quantité reçue pour ${line.productName}`}
              />
              <span className="whitespace-nowrap text-sm text-slate-500">
                / {remaining} restant{remaining > 1 ? "s" : ""}
              </span>
            </div>
          </div>
        ))}

        {outstanding.length === 0 && (
          <p className="py-6 text-center text-base text-slate-600">
            Toute la commande a déjà été reçue.
          </p>
        )}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" className="h-11" onClick={onDone}>
          Annuler
        </Button>
        <Button
          type="submit"
          disabled={outstanding.length === 0}
          className="h-11 gap-2 bg-emerald-600 text-white hover:bg-emerald-700"
        >
          <PackageCheck className="h-4 w-4" />
          Entrer en stock
        </Button>
      </DialogFooter>
    </form>
  );
}
