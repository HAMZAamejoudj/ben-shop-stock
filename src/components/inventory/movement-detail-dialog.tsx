"use client";

import Link from "next/link";
import {
  FileText,
  Calendar,
  User,
  MapPin,
  Barcode,
  ExternalLink,
  ArrowUpRight,
  ArrowDownLeft,
  SlidersHorizontal,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import type { StockMovement } from "@/types/inventory";

interface MovementDetailDialogProps {
  movement: StockMovement | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MovementDetailDialog({
  movement,
  open,
  onOpenChange,
}: MovementDetailDialogProps) {
  const { t } = useLocale();
  if (!movement) return null;

  const isEntry = movement.quantityDelta > 0;
  const isExit = movement.quantityDelta < 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <div className="flex items-center justify-between pr-4">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${
                  isEntry
                    ? "bg-emerald-100 text-emerald-700"
                    : isExit
                    ? "bg-rose-100 text-rose-700"
                    : "bg-indigo-100 text-indigo-700"
                }`}
              >
                {isEntry ? (
                  <ArrowUpRight className="h-4 w-4" />
                ) : isExit ? (
                  <ArrowDownLeft className="h-4 w-4" />
                ) : (
                  <SlidersHorizontal className="h-4 w-4" />
                )}
              </span>
              <div>
                <DialogTitle className="text-lg">
                  Mouvement {movement.reference}
                </DialogTitle>
                <DialogDescription className="text-xs">
                  ID système : {movement.id}
                </DialogDescription>
              </div>
            </div>

            <Badge
              className={
                isEntry
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : isExit
                  ? "bg-rose-50 text-rose-700 border-rose-200"
                  : "bg-indigo-50 text-indigo-700 border-indigo-200"
              }
            >
              {movement.typeLabel}
            </Badge>
          </div>
        </DialogHeader>

        <div className="my-3 space-y-4 text-sm">
          {/* Product Overview Card */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {t("Article concerné", "أشمن سلعة")}
                </p>
                <h4 className="mt-0.5 font-semibold text-slate-900">
                  {movement.productName}
                </h4>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>SKU: {movement.sku}</span>
                  <span>•</span>
                  <span>{t("Code-barres", "الكود بار")}: {movement.barcode}</span>
                </div>
              </div>
              <Button asChild size="sm" variant="outline" className="h-8 gap-1.5 shrink-0">
                <Link
                  href={`/products/${movement.productId}`}
                  onClick={() => onOpenChange(false)}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {t("Fiche", "شوفها")}
                </Link>
              </Button>
            </div>
          </div>

          {/* Metric Highlights */}
          <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 p-3 text-center bg-white">
            <div>
              <p className="text-xs text-slate-500">Stock précédent</p>
              <p className="text-lg font-bold text-slate-700">{movement.previousQuantity}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">Variation</p>
              <p
                className={`text-lg font-bold ${
                  isEntry
                    ? "text-emerald-600"
                    : isExit
                    ? "text-rose-600"
                    : "text-indigo-600"
                }`}
              >
                {movement.quantityDelta > 0 ? `+${movement.quantityDelta}` : movement.quantityDelta}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Nouveau stock</p>
              <p className="text-lg font-bold text-slate-900">{movement.newQuantity}</p>
            </div>
          </div>

          {/* Financial details */}
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 p-3 bg-slate-50/40">
            <div>
              <span className="text-xs text-slate-500">Coût unitaire d&apos;achat (HT)</span>
              <p className="font-semibold text-slate-900">
                {formatCurrency(movement.unitCost)}
              </p>
            </div>
            <div>
              <span className="text-xs text-slate-500">Impact valorisation (HT)</span>
              <p
                className={`font-semibold ${
                  movement.totalCostDelta > 0
                    ? "text-emerald-700"
                    : movement.totalCostDelta < 0
                    ? "text-rose-700"
                    : "text-slate-900"
                }`}
              >
                {movement.totalCostDelta > 0 ? "+" : ""}
                {formatCurrency(movement.totalCostDelta)}
              </p>
            </div>
          </div>

          {/* Context Details */}
          <div className="space-y-2 rounded-xl border border-slate-200 p-3.5 bg-white text-xs">
            <div className="flex items-center justify-between py-1 border-b border-slate-100">
              <span className="flex items-center gap-1.5 text-slate-500">
                <FileText className="h-3.5 w-3.5" /> Motif du mouvement
              </span>
              <span className="font-semibold text-slate-800">{movement.reason}</span>
            </div>

            <div className="flex items-center justify-between py-1 border-b border-slate-100">
              <span className="flex items-center gap-1.5 text-slate-500">
                <Calendar className="h-3.5 w-3.5" /> Date & Heure
              </span>
              <span className="font-medium text-slate-800">
                {formatDateTime(movement.createdAt)}
              </span>
            </div>

            <div className="flex items-center justify-between py-1 border-b border-slate-100">
              <span className="flex items-center gap-1.5 text-slate-500">
                <User className="h-3.5 w-3.5" /> Enregistré par
              </span>
              <span className="font-medium text-slate-800">{movement.user}</span>
            </div>

            <div className="flex items-center justify-between py-1">
              <span className="flex items-center gap-1.5 text-slate-500">
                <MapPin className="h-3.5 w-3.5" /> Emplacement
              </span>
              <span className="font-medium text-slate-800">{movement.location}</span>
            </div>

            {movement.notes && (
              <div className="pt-2 border-t border-slate-100">
                <span className="text-slate-500 font-medium">Notes complémentaires :</span>
                <p className="mt-1 text-slate-700 italic bg-slate-50 p-2 rounded-md">
                  {movement.notes}
                </p>
              </div>
            )}
          </div>

          {/* Serials / IMEI section if available */}
          {movement.serials && movement.serials.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Barcode className="h-3.5 w-3.5 text-blue-600" />
                Numéros de série / IMEI enregistrés ({movement.serials.length})
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {movement.serials.map((sn) => (
                  <span
                    key={sn}
                    className="inline-flex items-center font-mono text-xs bg-white border border-slate-200 rounded px-2 py-0.5 font-medium text-slate-800 shadow-xs"
                  >
                    {sn}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("Fermer", "سدّ")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
