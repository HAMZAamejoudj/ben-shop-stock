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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRepairsStore } from "@/stores/repairs-store";
import { formatCurrency } from "@/lib/formatters";
import type { RepairRecord } from "@/types/repairs";
import { toast } from "sonner";
import { Banknote, CreditCard, Building, Coins } from "lucide-react";

interface RecordPaymentDialogProps {
  repair: RepairRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RecordPaymentDialog({
  repair,
  open,
  onOpenChange,
}: RecordPaymentDialogProps) {
  const recordPayment = useRepairsStore((state) => state.recordPayment);

  const [amount, setAmount] = useState<string>("");
  const [method, setMethod] = useState<"cash" | "card" | "transfer">("cash");
  const [reference, setReference] = useState("");
  const [actor, setActor] = useState("Yassine B.");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!repair) return null;

  const remaining = repair.remainingBalance;

  const handleFillFull = () => {
    setAmount(String(remaining));
  };

  const handleConfirm = () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      toast.error("Veuillez saisir un montant valide supérieur à 0 DH.");
      return;
    }

    if (numAmount > remaining) {
      toast.error(
        `Le montant saisi (${numAmount} DH) excède le reste dû (${remaining} DH).`
      );
      return;
    }

    setIsSubmitting(true);
    const result = recordPayment(repair.id, {
      amount: numAmount,
      method,
      reference,
      actor,
    });
    setIsSubmitting(false);

    if (result.success) {
      toast.success(
        `Paiement de ${formatCurrency(numAmount)} enregistré sur le dossier ${repair.repairNumber}.`
      );
      setAmount("");
      setReference("");
      onOpenChange(false);
    } else {
      toast.error(result.error || "Échec de l'enregistrement.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <Coins className="h-5 w-5 text-emerald-600" />
            <span>Enregistrer un règlement —</span>
            <span className="font-mono text-blue-600">{repair.repairNumber}</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Client : {repair.customer.name} • Total devis : {formatCurrency(repair.currentQuote.totalTTC)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2 text-xs">
          {/* Status of balance */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <span className="text-slate-500 block">Reste à payer :</span>
              <span className="font-bold text-base text-rose-600 font-mono">
                {formatCurrency(remaining)}
              </span>
            </div>
            {remaining > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleFillFull}
                className="text-xs h-7 border-slate-300"
              >
                Régler la totalité
              </Button>
            )}
          </div>

          {/* Amount Input */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">
              Montant à encaisser (DH) :
            </Label>
            <Input
              type="number"
              min={1}
              max={remaining}
              step={10}
              placeholder="Ex: 200"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="h-9 text-sm font-bold font-mono border-slate-200"
            />
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">
              Mode de paiement :
            </Label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setMethod("cash")}
                className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  method === "cash"
                    ? "bg-blue-50 border-blue-600 text-blue-700 shadow-2xs"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Banknote className="h-4 w-4 mb-1" />
                <span>Espèces</span>
              </button>

              <button
                type="button"
                onClick={() => setMethod("card")}
                className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  method === "card"
                    ? "bg-blue-50 border-blue-600 text-blue-700 shadow-2xs"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <CreditCard className="h-4 w-4 mb-1" />
                <span>Carte (CMI)</span>
              </button>

              <button
                type="button"
                onClick={() => setMethod("transfer")}
                className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  method === "transfer"
                    ? "bg-blue-50 border-blue-600 text-blue-700 shadow-2xs"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Building className="h-4 w-4 mb-1" />
                <span>Virement</span>
              </button>
            </div>
          </div>

          {/* Reference */}
          <div className="space-y-1.5">
            <Label className="text-xs text-slate-600">
              Référence transaction / Reçu (optionnel) :
            </Label>
            <Input
              placeholder="Ex: AUTH-892014, VIR-BP-998..."
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className="h-8 text-xs border-slate-200"
            />
          </div>

          {/* Operator */}
          <div className="flex items-center justify-between pt-1">
            <Label className="text-xs text-slate-500">Encaissé par :</Label>
            <Input
              value={actor}
              onChange={(e) => setActor(e.target.value)}
              className="h-7 text-xs max-w-[150px] bg-slate-50"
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
            onClick={handleConfirm}
            disabled={!amount || parseFloat(amount) <= 0 || isSubmitting}
            className="text-xs h-9 bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            Valider l&apos;encaissement
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
