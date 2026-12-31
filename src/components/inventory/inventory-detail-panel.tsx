"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Boxes,
  Check,
  Coins,
  Copy,
  History,
  Minus,
  MousePointerClick,
  Plus,
  SlidersHorizontal,
  Wallet,
} from "lucide-react";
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
import { useInventoryStore } from "@/stores/inventory-store";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import {
  computeWeightedAverageCost,
  type CostUpdateStrategy,
} from "@/lib/pricing";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { thumbOf } from "@/lib/data/product-images";
import { EXIT_REASON_LABEL, type ExitReason } from "@/types/inventory";
import type { Product } from "@/types/product";

interface InventoryDetailPanelProps {
  product: Product | null;
  onOpenFullEntryModal: (product: Product) => void;
  onOpenFullExitModal: (product: Product) => void;
  onOpenAdjustModal: (product: Product) => void;
}

const EXIT_REASONS: ExitReason[] = [
  "Transfert / retrait manuel",
  "Produit endommagé",
  "Usage interne magasin",
  "Perte / vol",
  "Retour fournisseur",
  "Autre",
];

export const InventoryDetailPanel = React.memo(function InventoryDetailPanel({
  product,
  onOpenFullEntryModal,
  onOpenFullExitModal,
  onOpenAdjustModal,
}: InventoryDetailPanelProps) {
  const { t, isDarija } = useLocale();
  const movements = useInventoryStore((state) => state.movements);
  const recordMovement = useInventoryStore((state) => state.recordMovement);
  const recordManualExit = useInventoryStore((state) => state.recordManualExit);

  const [inQty, setInQty] = React.useState(1);
  const [inUnitCost, setInUnitCost] = React.useState<string>("0");
  const [costStrategy, setCostStrategy] = React.useState<CostUpdateStrategy>("cump");
  const [outQty, setOutQty] = React.useState(1);
  const [exitReason, setExitReason] = React.useState<ExitReason>("Transfert / retrait manuel");
  const [isSubmittingIn, setIsSubmittingIn] = React.useState(false);
  const [isSubmittingOut, setIsSubmittingOut] = React.useState(false);
  const [copiedSku, setCopiedSku] = React.useState(false);

  // Reset quick steppers when selected product changes
  React.useEffect(() => {
    setInQty(1);
    setInUnitCost(String(product?.purchasePrice ?? 0));
    setCostStrategy("cump");
    setOutQty(1);
    setCopiedSku(false);
  }, [product?.id, product?.purchasePrice]);

  const productMovements = React.useMemo(() => {
    if (!product) return [];
    return movements.filter((m) => m.productId === product.id).slice(0, 5);
  }, [movements, product]);

  if (!product) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center flex flex-col items-center justify-center min-h-[420px] dark:border-[#1A2E54] dark:bg-[#0B1528]">
        <div className="h-12 w-12 rounded-2xl bg-blue-50 text-[#155DFC] flex items-center justify-center mb-3 dark:bg-blue-950/60 dark:text-blue-400">
          <MousePointerClick className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-bold text-[#111B35] dark:text-white">
          {t("Sélectionnez un produit", "ختار شي سلعة من الليستة")}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mt-1">
          {t(
            "Cliquez sur une ligne à gauche pour consulter son stock, enregistrer une entrée/sortie et voir ses derniers mouvements.",
            "كليكي على أي سلعة باش تشوف الستوك ديالها، تدخل ولا تخرج الكمية، وتشوف آخر الحركات."
          )}
        </p>
      </div>
    );
  }

  const isOut = product.quantity === 0;
  const isLow = product.quantity > 0 && product.quantity <= product.alertThreshold;
  const totalValue = product.quantity * (product.purchasePrice || 0);

  const handleCopySku = async () => {
    try {
      await navigator.clipboard.writeText(product.sku);
      setCopiedSku(true);
      toast.success(t("SKU copié !", "تنسخ الكود (SKU)!"));
      setTimeout(() => setCopiedSku(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleQuickIn = () => {
    if (isSubmittingIn) return;
    if (inQty <= 0) {
      toast.error(t("La quantité doit être supérieure à 0.", "الكمية خاصها تكون كتر من 0."));
      return;
    }

    // If product requires serial/IMEI tracking, open the confirmation modal with serial fields
    if (product.trackingMode === "serial") {
      onOpenFullEntryModal(product);
      return;
    }

    const parsedCost = Math.max(0, Number(inUnitCost) || 0);

    setIsSubmittingIn(true);
    const res = recordMovement({
      productId: product.id,
      type: "MANUAL_IN",
      typeLabel: t("Entrée rapide", "دخول سريع"),
      quantityDelta: inQty,
      unitCost: parsedCost,
      costStrategy,
      reason: t("Réception marchandise ponctuelle", "سلعة داخلة"),
      reference: `ENT-${Date.now().toString().slice(-4)}`,
      location: product.location || t("Magasin Principal", "المحل الكبير"),
    });
    setIsSubmittingIn(false);

    if (!res.success) {
      toast.error(res.error || t("Erreur lors de l'entrée.", "وقع خطأ."));
      return;
    }

    toast.success(
      t(
        `+${inQty} unité(s) ajoutée(s) à ${product.name}`,
        `تزادو +${inQty} وحدة ل ${product.name}`
      )
    );
    setInQty(1);
  };

  const handleQuickOut = () => {
    if (isSubmittingOut) return;
    if (outQty <= 0) {
      toast.error(t("La quantité doit être supérieure à 0.", "الكمية خاصها تكون كتر من 0."));
      return;
    }
    if (outQty > product.quantity) {
      toast.error(
        t(
          `Stock insuffisant : seulement ${product.quantity} disponible(s).`,
          `ما يمكنش: عندك غير ${product.quantity} ف الستوك.`
        )
      );
      return;
    }

    setIsSubmittingOut(true);
    const res = recordManualExit({
      productId: product.id,
      quantity: outQty,
      reason: exitReason,
      location: product.location || t("Magasin Principal", "المحل الكبير"),
    });
    setIsSubmittingOut(false);

    if (!res.success) {
      toast.error(res.error || t("Erreur lors de la sortie.", "وقع خطأ."));
      return;
    }

    toast.success(
      t(
        `-${outQty} unité(s) retirée(s) de ${product.name}`,
        `تنقصو -${outQty} وحدة من ${product.name}`
      )
    );
    setOutQty(1);
  };

  return (
    <div className="rounded-2xl border border-[#E8EEF5] bg-white p-4 shadow-xs space-y-4 dark:border-[#1A2E54] dark:bg-[#0B1528]">
      {/* Product Overview Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="h-16 w-16 shrink-0 rounded-xl overflow-hidden bg-slate-50 border border-slate-200/80 p-1 flex items-center justify-center dark:bg-slate-900 dark:border-slate-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={
                thumbOf(product.images[product.mainImageIndex] || product.images[0] || "") ||
                "/images/products/placeholder.svg"
              }
              alt={product.name}
              className="h-full w-full object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/images/products/placeholder.svg";
              }}
            />
          </div>

          <div className="min-w-0 space-y-1.5">
            <h2 className="text-sm sm:text-base font-bold text-[#111B35] dark:text-white leading-snug line-clamp-2">
              {product.name}
            </h2>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopySku}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-slate-200 px-2 py-0.5 text-[11px] font-mono font-semibold text-slate-700 transition-colors dark:bg-slate-800 dark:text-slate-300"
                title={t("Copier le SKU", "نسخ الكود")}
              >
                <span dir="ltr">{product.sku}</span>
                {copiedSku ? (
                  <Check className="h-3 w-3 text-emerald-600" />
                ) : (
                  <Copy className="h-3 w-3 text-slate-400" />
                )}
              </button>
              <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {product.category}
              </span>
            </div>
          </div>
        </div>

        <span
          className={cn(
            "shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold border",
            isOut
              ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400"
              : isLow
                ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400"
                : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400"
          )}
        >
          {isOut
            ? t("Rupture", "سالية")
            : isLow
              ? t("Stock faible", "ناقصة")
              : t("En stock", "موجودة ف المخزون")}
        </span>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-2.5 dark:bg-blue-950/30 dark:border-blue-900/60">
          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
            <Boxes className="h-3.5 w-3.5 text-[#155DFC]" />
            <span className="truncate">{t("En stock", "الكمية ف المخزون")}</span>
          </div>
          <p className="text-base sm:text-lg font-extrabold text-[#111B35] dark:text-white mt-0.5" dir="ltr">
            {product.quantity} <span className="text-xs font-medium text-slate-500">{t("u.", "وحدة")}</span>
          </p>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5 dark:bg-slate-900/60 dark:border-slate-800">
          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <Coins className="h-3.5 w-3.5" />
            <span className="truncate">{t("Prix achat", "ثمن الشراء")}</span>
          </div>
          <p className="text-base sm:text-lg font-bold text-[#111B35] dark:text-white mt-0.5" dir="ltr">
            {formatCurrency(product.purchasePrice, { showDecimals: false })}
          </p>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5 dark:bg-slate-900/60 dark:border-slate-800">
          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <Wallet className="h-3.5 w-3.5" />
            <span className="truncate">{t("Valeur", "قيمة المخزون")}</span>
          </div>
          <p className="text-base sm:text-lg font-bold text-[#111B35] dark:text-white mt-0.5" dir="ltr">
            {formatCurrency(totalValue, { showDecimals: false })}
          </p>
        </div>
      </div>

      {/* Quick Entry & Exit Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Incoming Stock (Green) */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3.5 space-y-3 dark:border-emerald-900/60 dark:bg-emerald-950/20">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
              <ArrowDownToLine className="h-4 w-4" />
              {t("Entrée de stock", "سلعة داخلة (توريد)")}
            </span>
            <button
              type="button"
              onClick={() => onOpenFullEntryModal(product)}
              className="text-[11px] font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
              title={t("Options détaillées (coût, référence, notes)", "تفاصيل أكثر")}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => setInQty((q) => Math.max(1, q - 1))}
              className="h-11 w-11 md:h-9 md:w-9 p-0 rounded-xl bg-white border-emerald-200 text-emerald-700 dark:bg-slate-900 dark:border-emerald-800"
              aria-label={t("Diminuer", "نقص")}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <Input
              type="number"
              min={1}
              dir="ltr"
              value={inQty}
              onChange={(e) => setInQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="h-11 md:h-9 rounded-xl text-center font-bold bg-white border-emerald-200 dark:bg-slate-900 dark:border-emerald-800"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => setInQty((q) => q + 1)}
              className="h-11 w-11 md:h-9 md:w-9 p-0 rounded-xl bg-white border-emerald-200 text-emerald-700 dark:bg-slate-900 dark:border-emerald-800"
              aria-label={t("Augmenter", "زيد")}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {/* Purchase Price (HT) + Cost Strategy (matching old QuickEntryModal logic) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                {t("Prix d'achat (DH)", "ثمن الشراء (DH)")}
              </span>
              {Math.abs((Number(inUnitCost) || 0) - (product.purchasePrice || 0)) > 0.01 && (
                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400" dir="ltr">
                  CUMP:{" "}
                  {formatCurrency(
                    computeWeightedAverageCost(
                      product.quantity,
                      product.purchasePrice || 0,
                      inQty,
                      Math.max(0, Number(inUnitCost) || 0)
                    ),
                    { showDecimals: false }
                  )}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <Input
                type="number"
                min={0}
                step="1"
                dir="ltr"
                value={inUnitCost}
                onChange={(e) => setInUnitCost(e.target.value)}
                placeholder="DH"
                className="h-8 rounded-lg bg-white border-emerald-200 text-xs font-bold dark:bg-slate-900 dark:border-emerald-800"
              />
              <Select
                value={costStrategy}
                onValueChange={(v) => setCostStrategy(v as CostUpdateStrategy)}
              >
                <SelectTrigger className="h-8 rounded-lg bg-white border-emerald-200 text-[11px] dark:bg-slate-900 dark:border-emerald-800">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cump" className="text-xs">
                    {t("Moyenne (CUMP)", "المتوسط (CUMP)")}
                  </SelectItem>
                  <SelectItem value="replace" className="text-xs">
                    {t("Nouveau prix", "اعتمد الجديد")}
                  </SelectItem>
                  <SelectItem value="keep" className="text-xs">
                    {t("Garder l'ancien", "خلي القديم")}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            type="button"
            onClick={handleQuickIn}
            disabled={isSubmittingIn}
            className="w-full h-11 md:h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold gap-1.5"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" />
            {product.trackingMode === "serial"
              ? t("Saisir S/N & entrer", "دخل السيري وأكّد")
              : t("Confirmer l'entrée", "سجّل دخول السلعة")}
          </Button>
        </div>

        {/* Outgoing Stock (Red) */}
        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-3.5 space-y-3 dark:border-rose-900/60 dark:bg-rose-950/20">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold text-rose-800 dark:text-rose-300">
              <ArrowUpFromLine className="h-4 w-4" />
              {t("Sortie de stock", "سلعة خارجة (إخراج)")}
            </span>
            <button
              type="button"
              onClick={() => onOpenFullExitModal(product)}
              className="text-[11px] font-semibold text-rose-700 hover:underline dark:text-rose-400"
              title={t("Options détaillées", "تفاصيل أكثر")}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOutQty((q) => Math.max(1, q - 1))}
              disabled={product.quantity === 0}
              className="h-11 w-11 md:h-9 md:w-9 p-0 rounded-xl bg-white border-rose-200 text-rose-700 dark:bg-slate-900 dark:border-rose-800"
              aria-label={t("Diminuer", "نقص")}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <Input
              type="number"
              min={1}
              max={Math.max(1, product.quantity)}
              dir="ltr"
              value={outQty}
              disabled={product.quantity === 0}
              onChange={(e) => setOutQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="h-11 md:h-9 rounded-xl text-center font-bold bg-white border-rose-200 dark:bg-slate-900 dark:border-rose-800"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => setOutQty((q) => Math.min(Math.max(1, product.quantity), q + 1))}
              disabled={product.quantity === 0 || outQty >= product.quantity}
              className="h-11 w-11 md:h-9 md:w-9 p-0 rounded-xl bg-white border-rose-200 text-rose-700 dark:bg-slate-900 dark:border-rose-800"
              aria-label={t("Augmenter", "زيد")}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <Select
            value={exitReason}
            onValueChange={(v) => setExitReason(v as ExitReason)}
            disabled={product.quantity === 0}
          >
            <SelectTrigger className="h-8 rounded-lg bg-white border-rose-200 text-[11px] dark:bg-slate-900 dark:border-rose-800">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EXIT_REASONS.map((r) => (
                <SelectItem key={r} value={r} className="text-xs">
                  {isDarija ? EXIT_REASON_LABEL[r] : r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            onClick={handleQuickOut}
            disabled={isSubmittingOut || product.quantity === 0}
            className="w-full h-11 md:h-9 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold gap-1.5"
          >
            <ArrowUpFromLine className="h-3.5 w-3.5" />
            {t("Confirmer la sortie", "سجّل خروج السلعة")}
          </Button>
        </div>
      </div>

      {/* Adjust Stock Quick Link */}
      <div className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={() => onOpenAdjustModal(product)}
          className="text-xs font-semibold text-[#155DFC] hover:underline"
        >
          {t("Ajuster / corriger le stock manuellement", "صحّح الكمية يدوياً")}
        </button>
      </div>

      {/* Recent Product Movements */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-xs font-bold text-[#111B35] dark:text-white">
            <History className="h-3.5 w-3.5 text-slate-400" />
            {t("Derniers mouvements", "آخر الحركات على هاد السلعة")}
          </h3>
          <Link
            href="/inventory/movements"
            className="text-[11px] font-semibold text-[#155DFC] hover:underline"
          >
            {t("Voir tout", "شوف كامل الحركات")}
          </Link>
        </div>

        {productMovements.length === 0 ? (
          <p className="text-xs text-slate-400 py-3 text-center">
            {t("Aucun mouvement récent pour ce produit.", "ما كاينة حتى حركة مسجلة على هاد السلعة.")}
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {productMovements.map((m) => {
              const isIn = m.quantityDelta > 0;
              return (
                <div
                  key={m.id}
                  className="py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={cn(
                        "shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold",
                        isIn
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                          : "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400"
                      )}
                    >
                      {isIn ? t("Entrée", "دخول") : t("Sortie", "خروج")}
                    </span>
                    <div className="min-w-0">
                      <p className="font-medium text-[#111B35] dark:text-slate-200 truncate">
                        {m.reason || m.typeLabel}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate">
                        {formatDateTime(m.createdAt)} · {m.reference}
                      </p>
                    </div>
                  </div>
                  <span
                    dir="ltr"
                    className={cn(
                      "shrink-0 font-mono font-bold tabular-nums",
                      isIn ? "text-emerald-600" : "text-rose-600"
                    )}
                  >
                    {isIn ? `+${m.quantityDelta}` : m.quantityDelta}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});
