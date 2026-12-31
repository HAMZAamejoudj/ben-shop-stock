"use client";

import { useState } from "react";
import {
  Barcode,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
} from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useInventoryStore } from "@/stores/inventory-store";
import { useLocale } from "@/lib/i18n";
import { toast } from "sonner";

interface SerialNumbersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productName: string;
  expectedQuantity: number;
  initialSerials: string[];
  onSave: (serials: string[]) => void;
}

interface SerialNumbersFormProps {
  productName: string;
  expectedQuantity: number;
  initialSerials: string[];
  onSave: (serials: string[]) => void;
  onCancel: () => void;
}

function SerialNumbersForm({
  productName,
  expectedQuantity,
  initialSerials,
  onSave,
  onCancel,
}: SerialNumbersFormProps) {
  const { t } = useLocale();
  const existingUnits = useInventoryStore((state) => state.serialUnits);

  const [serials, setSerials] = useState<string[]>(initialSerials || []);
  const [currentInput, setCurrentInput] = useState("");
  const [batchInput, setBatchInput] = useState("");
  const [mode, setMode] = useState<"single" | "batch">("single");

  // Validation logic
  const countMatches = serials.length === expectedQuantity;
  const hasDuplicatesInBatch = new Set(serials.map((s) => s.toLowerCase())).size !== serials.length;

  const duplicateWithExisting = serials.find((sn) =>
    existingUnits.some(
      (u) =>
        u.status === "in_stock" &&
        u.serialNumber.toLowerCase() === sn.toLowerCase()
    )
  );

  const handleAddSingle = () => {
    const trimmed = currentInput.trim();
    if (!trimmed) return;

    if (serials.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      toast.error(`Le numéro "${trimmed}" a déjà été ajouté dans cette liste.`);
      return;
    }

    if (
      existingUnits.some(
        (u) =>
          u.status === "in_stock" &&
          u.serialNumber.toLowerCase() === trimmed.toLowerCase()
      )
    ) {
      toast.error(`Le numéro "${trimmed}" existe déjà en stock dans le magasin.`);
      return;
    }

    if (serials.length >= expectedQuantity) {
      toast.error(`Vous avez déjà atteint la quantité déclarée (${expectedQuantity}).`);
      return;
    }

    setSerials([...serials, trimmed]);
    setCurrentInput("");
  };

  const handleProcessBatch = () => {
    const lines = batchInput
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (lines.length === 0) return;

    const newSerials: string[] = [...serials];
    let addedCount = 0;

    for (const sn of lines) {
      if (newSerials.length >= expectedQuantity) break;
      if (!newSerials.some((s) => s.toLowerCase() === sn.toLowerCase())) {
        newSerials.push(sn);
        addedCount++;
      }
    }

    setSerials(newSerials);
    setBatchInput("");
    setMode("single");
    toast.success(`${addedCount} numéro(s) de série importé(s).`);
  };

  const handleRemoveSerial = (index: number) => {
    setSerials(serials.filter((_, idx) => idx !== index));
  };

  const handleSave = () => {
    if (!countMatches) {
      toast.error(
        `Veuillez renseigner exactement ${expectedQuantity} numéro(s) de série (actuellement ${serials.length}).`
      );
      return;
    }

    if (hasDuplicatesInBatch) {
      toast.error(
        t(
          "Des doublons existent dans les numéros de série saisis.",
          "كاين شي رقم مكرر — كل وحدة خاصها رقم ديالها."
        )
      );
      return;
    }

    if (duplicateWithExisting) {
      toast.error(
        `Le numéro "${duplicateWithExisting}" existe déjà en stock.`
      );
      return;
    }

    onSave(serials);
  };

  return (
    <>
      <DialogHeader>
        <div className="flex items-center gap-2 text-blue-600">
          <Barcode className="h-5 w-5" />
          <DialogTitle className="text-lg">
            Numéros de série / IMEI ({serials.length} / {expectedQuantity})
          </DialogTitle>
        </div>
        <DialogDescription className="text-xs">
          Pour <strong>{productName}</strong>. La traçabilité unitaire est obligatoire pour ce matériel.
        </DialogDescription>
      </DialogHeader>

      <div className="my-3 space-y-4">
        {/* Mode switch */}
        <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => setMode("single")}
            className={`flex-1 rounded-md py-1.5 transition-colors ${
              mode === "single"
                ? "bg-white text-slate-900 shadow-xs font-semibold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Scan unitaire / clavier
          </button>
          <button
            type="button"
            onClick={() => setMode("batch")}
            className={`flex-1 rounded-md py-1.5 transition-colors ${
              mode === "batch"
                ? "bg-white text-slate-900 shadow-xs font-semibold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t("Coller une liste en lot", "لصق ليستة كاملة")}
          </button>
        </div>

        {mode === "single" ? (
          <div className="flex items-center gap-2">
            <Input
              placeholder={t("Scanner ou saisir un S/N ou IMEI...", "سكاني ولا كتب رقم السيري / IMEI...")}
              value={currentInput}
              onChange={(e) => setCurrentInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddSingle();
                }
              }}
              className="h-10 font-mono text-sm"
            />
            <Button
              type="button"
              onClick={handleAddSingle}
              disabled={!currentInput.trim() || serials.length >= expectedQuantity}
              className="h-10 bg-[#155DFC] hover:bg-blue-700 text-white gap-1.5"
            >
              <Plus className="h-4 w-4" />
              {t("Ajouter", "زيد")}
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <Textarea
              placeholder={t(
                "Collez plusieurs numéros séparés par des sauts de ligne ou virgules...",
                "لصق بزاف ديال الرقام، كل واحد ف سطر ولا مفصولين بفاصلة..."
              )}
              value={batchInput}
              onChange={(e) => setBatchInput(e.target.value)}
              rows={4}
              className="font-mono text-xs resize-none"
            />
            <Button
              type="button"
              size="sm"
              onClick={handleProcessBatch}
              disabled={!batchInput.trim()}
              className="bg-[#155DFC] hover:bg-blue-700 text-white text-xs"
            >
              {t("Intégrer les numéros", "سجّل الرقام")}
            </Button>
          </div>
        )}

        {/* Validation Status Pill */}
        <div
          className={`flex items-center justify-between rounded-xl p-3 border text-xs ${
            countMatches && !hasDuplicatesInBatch && !duplicateWithExisting
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-amber-50 border-amber-200 text-amber-900"
          }`}
        >
          <div className="flex items-center gap-2">
            {countMatches && !hasDuplicatesInBatch && !duplicateWithExisting ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
            )}
            <span>
              {countMatches
                ? t("Quantité complète et vérifiée", "كمّلتي كاع الرقام")
                : `Manque encore ${expectedQuantity - serials.length} numéro(s)`}
            </span>
          </div>
          <Badge
            variant="outline"
            className={
              countMatches
                ? "bg-emerald-100 text-emerald-800 border-emerald-300 font-bold"
                : "bg-amber-100 text-amber-800 border-amber-300 font-bold"
            }
          >
            {serials.length} / {expectedQuantity}
          </Badge>
        </div>

        {/* Duplicate Warnings */}
        {duplicateWithExisting && (
          <p className="text-xs text-rose-600 font-medium">
            Alerte : Le numéro &quot;{duplicateWithExisting}&quot; est déjà répertorié en stock magasin !
          </p>
        )}

        {/* Serials List */}
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {serials.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">
              Aucun numéro de série saisi pour l&apos;instant.
            </p>
          ) : (
            serials.map((sn, idx) => (
              <div
                key={`${sn}-${idx}`}
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-2xs font-mono"
              >
                <span className="font-semibold text-slate-800">
                  #{idx + 1} — {sn}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveSerial(idx)}
                  className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <DialogFooter className="gap-2 sm:gap-0">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
        >
          {t("Annuler", "بلاتي")}
        </Button>
        <Button
          type="button"
          onClick={handleSave}
          disabled={!countMatches || hasDuplicatesInBatch || Boolean(duplicateWithExisting)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white"
        >
          Enregistrer les {serials.length} numéros
        </Button>
      </DialogFooter>
    </>
  );
}

export function SerialNumbersDialog({
  open,
  onOpenChange,
  productName,
  expectedQuantity,
  initialSerials,
  onSave,
}: SerialNumbersDialogProps) {
  const { t } = useLocale();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        {open && (
          <SerialNumbersForm
            key={`${productName}-${expectedQuantity}-${initialSerials.length}`}
            productName={productName}
            expectedQuantity={expectedQuantity}
            initialSerials={initialSerials}
            onSave={(serials) => {
              onSave(serials);
              onOpenChange(false);
              toast.success(t("Numéros de série validés pour cet article.", "تسجلو الرقام ديال هاد السلعة."));
            }}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
