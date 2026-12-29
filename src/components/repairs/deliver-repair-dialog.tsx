"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useRepairsStore } from "@/stores/repairs-store";
import { formatCurrency } from "@/lib/formatters";
import type { RepairRecord } from "@/types/repairs";
import { toast } from "sonner";
import { CheckCircle2, ShieldCheck, Banknote, CreditCard, Building } from "lucide-react";

interface DeliverRepairDialogProps {
  repair: RepairRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeliverRepairDialog({
  repair,
  open,
  onOpenChange,
}: DeliverRepairDialogProps) {
  const confirmDelivery = useRepairsStore((state) => state.confirmDelivery);
  const recordPayment = useRepairsStore((state) => state.recordPayment);

  const [accessoriesReturned, setAccessoriesReturned] = useState(true);
  const [signatureAcknowledged, setSignatureAcknowledged] = useState(false);
  const [deliverActor, setDeliverActor] = useState("Yassine B.");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [payRemainingNow, setPayRemainingNow] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card" | "transfer">("cash");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!repair) return null;

  const remaining = repair.remainingBalance;

  const handleConfirmDelivery = () => {
    if (!signatureAcknowledged) {
      toast.error("Veuillez cocher la confirmation d'inspection par le client.");
      return;
    }

    setIsSubmitting(true);

    // If remaining balance exists and customer pays now, record payment first!
    if (remaining > 0 && payRemainingNow) {
      const payResult = recordPayment(repair.id, {
        amount: remaining,
        method: paymentMethod,
        actor: deliverActor,
        type: "final",
      });

      if (!payResult.success) {
        toast.error(payResult.error || "Échec de l'enregistrement du règlement.");
        setIsSubmitting(false);
        return;
      }
    }

    const delivResult = confirmDelivery(repair.id, {
      actor: deliverActor,
      customerSignatureAcknowledged: signatureAcknowledged,
      accessoriesReturned,
      notes: deliveryNotes,
    });

    setIsSubmitting(false);

    if (delivResult.success) {
      toast.success(`Appareil ${repair.repairNumber} marqué comme livré avec succès !`);
      onOpenChange(false);
    } else {
      toast.error(delivResult.error || "Échec de la validation de livraison.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <CheckCircle2 className="h-5 w-5 text-teal-600" />
            <span>Remise & Livraison de l&apos;appareil</span>
            <span className="font-mono text-blue-600 font-semibold">({repair.repairNumber})</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Finalisez la restitution du matériel à {repair.customer.name}.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2 text-xs">
          {/* Summary Box */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-slate-700">Appareil :</span>
              <span className="font-bold text-slate-900">
                {repair.device.brand} {repair.device.model}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600">Client :</span>
              <span className="text-slate-800">{repair.customer.name} ({repair.customer.phone})</span>
            </div>
            <div className="flex justify-between items-center pt-1 border-t border-slate-200">
              <span className="text-slate-600">Total réparation (TTC) :</span>
              <span className="font-bold font-mono text-slate-900">
                {formatCurrency(repair.currentQuote.totalTTC)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600">Déjà réglé :</span>
              <span className="font-medium font-mono text-emerald-600">
                {formatCurrency(repair.totalPaid)}
              </span>
            </div>
            <div className="flex justify-between items-center pt-1 border-t border-slate-200">
              <span className="font-bold text-slate-800">Reste à régler au comptoir :</span>
              <span
                className={`font-mono font-extrabold text-sm ${
                  remaining > 0 ? "text-rose-600" : "text-emerald-600"
                }`}
              >
                {formatCurrency(remaining)}
              </span>
            </div>
          </div>

          {/* Settle remaining balance if applicable */}
          {remaining > 0 && (
            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="pay-now"
                    checked={payRemainingNow}
                    onCheckedChange={(c) => setPayRemainingNow(Boolean(c))}
                  />
                  <Label htmlFor="pay-now" className="font-bold text-amber-900 flex items-center gap-1.5 cursor-pointer text-xs">
                    <Banknote className="h-3.5 w-3.5 text-amber-700" />
                    Encaisser le solde restant ({formatCurrency(remaining)})
                  </Label>
                </div>
                <Badge variant="outline" className="bg-white border-amber-300 text-amber-800 text-[10px]">
                  {payRemainingNow ? "À encaisser" : "Paiement différé"}
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("cash")}
                  className={`flex items-center justify-center gap-1.5 p-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                    paymentMethod === "cash"
                      ? "bg-white border-blue-600 text-blue-700 shadow-2xs"
                      : "bg-amber-100/50 border-amber-200 text-slate-700"
                  }`}
                >
                  <Banknote className="h-3.5 w-3.5" />
                  <span>Espèces</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("card")}
                  className={`flex items-center justify-center gap-1.5 p-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                    paymentMethod === "card"
                      ? "bg-white border-blue-600 text-blue-700 shadow-2xs"
                      : "bg-amber-100/50 border-amber-200 text-slate-700"
                  }`}
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  <span>Carte CMI</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("transfer")}
                  className={`flex items-center justify-center gap-1.5 p-2 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                    paymentMethod === "transfer"
                      ? "bg-white border-blue-600 text-blue-700 shadow-2xs"
                      : "bg-amber-100/50 border-amber-200 text-slate-700"
                  }`}
                >
                  <Building className="h-3.5 w-3.5" />
                  <span>Virement</span>
                </button>
              </div>
            </div>
          )}

          {/* Accessories Handover Check */}
          <div className="space-y-2 p-3 rounded-xl border border-slate-200 bg-white">
            <div className="flex items-start gap-2.5">
              <Checkbox
                id="acc-returned"
                checked={accessoriesReturned}
                onCheckedChange={(checked) => setAccessoriesReturned(Boolean(checked))}
                className="mt-0.5"
              />
              <Label
                htmlFor="acc-returned"
                className="text-xs font-medium text-slate-800 leading-snug cursor-pointer"
              >
                <span>Restitution complète des accessoires laissés au dépôt : </span>
                <span className="font-semibold text-slate-900">
                  {repair.accessories.items.length > 0
                    ? repair.accessories.items.join(", ")
                    : "Aucun accessoire déposé"}
                </span>
              </Label>
            </div>
          </div>

          {/* Customer Signature & Physical Handover Checkbox */}
          <div className="space-y-2 p-3 rounded-xl border border-blue-200 bg-blue-50/50">
            <div className="flex items-start gap-2.5">
              <Checkbox
                id="sig-ack"
                checked={signatureAcknowledged}
                onCheckedChange={(checked) => setSignatureAcknowledged(Boolean(checked))}
                className="mt-0.5"
              />
              <Label
                htmlFor="sig-ack"
                className="text-xs font-medium text-blue-950 leading-snug cursor-pointer"
              >
                <span>Émargement et conformité client : </span>
                <span className="font-normal text-blue-900 block mt-0.5">
                  Le client certifie avoir testé le bon fonctionnement de l&apos;appareil remis en état et atteste de sa restitution en main propre.
                </span>
              </Label>
            </div>
          </div>

          {/* Remarques de livraison */}
          <div className="space-y-1">
            <Label className="text-xs text-slate-600">Notes / observations de restitution :</Label>
            <Input
              value={deliveryNotes}
              onChange={(e) => setDeliveryNotes(e.target.value)}
              placeholder="Ex: Restitué au client après démonstration concluante"
              className="h-8 text-xs bg-slate-50"
            />
          </div>

          {/* Operator */}
          <div className="flex items-center justify-between">
            <Label className="text-xs text-slate-600">Restitué par :</Label>
            <Input
              value={deliverActor}
              onChange={(e) => setDeliverActor(e.target.value)}
              className="h-8 text-xs max-w-[180px] bg-slate-50"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="text-xs h-9"
          >
            Annuler
          </Button>
          <Button
            type="button"
            onClick={handleConfirmDelivery}
            disabled={!signatureAcknowledged || isSubmitting}
            className="text-xs h-9 bg-teal-600 hover:bg-teal-700 text-white gap-1.5"
          >
            <ShieldCheck className="h-4 w-4" />
            Valider la remise au client
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
