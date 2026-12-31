"use client";

import Image from "next/image";
import Link from "next/link";
import {
  PlusCircle,
  MinusCircle,
  SlidersHorizontal,
  ExternalLink,
  PackageX,
  RotateCcw,
  Tag,
  MapPin,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import type { Product } from "@/types/product";

export function ScannerMatchedProductCard({
  product,
  onEntry,
  onExit,
  onAdjust,
  onCloseScanner,
}: {
  product: Product;
  onEntry: () => void;
  onExit: () => void;
  onAdjust: () => void;
  onCloseScanner: () => void;
}) {
  const { t } = useLocale();

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex items-start gap-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-1">
          <Image
            src={product.images[0] || "/images/products/placeholder.svg"}
            alt={product.name}
            fill
            className="object-contain"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs bg-slate-50 font-normal">
              {product.category}
            </Badge>
            <Badge
              className={`text-xs ${
                product.quantity === 0
                  ? "bg-rose-100 text-rose-800 border-rose-200"
                  : product.quantity <= product.alertThreshold
                  ? "bg-amber-100 text-amber-800 border-amber-200"
                  : "bg-emerald-100 text-emerald-800 border-emerald-200"
              }`}
            >
              {product.quantity === 0
                ? t("Rupture de stock", "سالات من الستوك")
                : product.quantity <= product.alertThreshold
                ? t(`Stock faible (${product.quantity})`, `قريبة تسالي (${product.quantity})`)
                : t(`En stock (${product.quantity})`, `كاين ${product.quantity}`)}
            </Badge>
          </div>

          <h4 className="mt-1 font-semibold text-slate-900 leading-snug">
            {product.name}
          </h4>

          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-600">
            <div className="flex items-center gap-1.5 font-mono">
              <Tag className="h-3 w-3 text-slate-400" />
              <span>SKU: {product.sku}</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              <span>{t("Code", "الكود")}: {product.barcode}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3 w-3 text-slate-400" />
              <span className="truncate">{product.location}</span>
            </div>
            <div className="flex items-center gap-1.5 font-medium text-slate-900">
              <span>
                {t(
                  `Prix vente: ${formatCurrency(product.salePrice)} TTC`,
                  `ثمن البيع: ${formatCurrency(product.salePrice)}`
                )}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick actions for this product */}
      <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onEntry}
          className="h-9 gap-1.5 border-emerald-200 text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
        >
          <PlusCircle className="h-3.5 w-3.5" />
          {t("Entrée (+)", "زيد (+)")}
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onExit}
          disabled={product.quantity <= 0}
          className="h-9 gap-1.5 border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
        >
          <MinusCircle className="h-3.5 w-3.5" />
          {t("Sortie (-)", "حيّد (-)")}
        </Button>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onAdjust}
          className="h-9 gap-1.5 border-indigo-200 text-indigo-700 hover:bg-indigo-50 hover:text-indigo-800"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          {t("Ajuster (=)", "صحّح (=)")}
        </Button>

        <Button
          asChild
          type="button"
          size="sm"
          variant="ghost"
          className="h-9 gap-1.5 text-slate-600 hover:text-slate-900"
        >
          <Link href={`/products/${product.id}`} onClick={onCloseScanner}>
            <ExternalLink className="h-3.5 w-3.5" />
            {t("Voir fiche", "شوف السلعة")}
          </Link>
        </Button>
      </div>
    </div>
  );
}

export function ScannerNotFoundCard({
  scanQuery,
  onReset,
  onCloseScanner,
}: {
  scanQuery: string;
  onReset: () => void;
  onCloseScanner: () => void;
}) {
  const { t } = useLocale();

  return (
    <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-center">
      <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 text-rose-600 mb-2">
        <PackageX className="h-5 w-5" />
      </div>
      <h4 className="font-semibold text-rose-900 text-sm">
        {t(
          `Aucun article trouvé pour "${scanQuery}"`,
          `ما لقينا حتى سلعة بـ "${scanQuery}"`
        )}
      </h4>
      <p className="mt-1 text-xs text-rose-700 max-w-sm mx-auto">
        {t(
          "Vérifiez le code-barres scanné ou créez une nouvelle fiche produit dans le catalogue.",
          "شوف الكود واش صحيح، ولا صاوب سلعة جديدة بهاد الكود."
        )}
      </p>
      <div className="mt-3 flex items-center justify-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onReset}
          className="h-8 gap-1.5 text-xs bg-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {t("Réessayer", "عاود جرّب")}
        </Button>
        <Button
          asChild
          size="sm"
          className="h-8 gap-1.5 text-xs bg-[#155DFC] hover:bg-blue-700 text-white"
        >
          <Link
            href={`/products/new?barcode=${encodeURIComponent(scanQuery.trim())}`}
            onClick={onCloseScanner}
          >
            {t("Créer le produit avec ce code", "صاوب سلعة بهاد الكود")}
          </Link>
        </Button>
      </div>
    </div>
  );
}

export function ScannerRecentScans({
  recentScans,
  matchedProductId,
  onSelect,
}: {
  recentScans: Product[];
  matchedProductId?: string;
  onSelect: (product: Product) => void;
}) {
  const { t } = useLocale();

  return (
    <div className="space-y-2 pt-2">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
        <span className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" />{" "}
          {t("Scans récents de la session", "اللي سكانيتي قبيلة")}
        </span>
        <span>
          {t(`${recentScans.length} article(s)`, `${recentScans.length} ديال السلع`)}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {recentScans.map((prod) => (
          <button
            key={prod.id}
            type="button"
            onClick={() => onSelect(prod)}
            className={`flex items-center gap-2.5 rounded-lg border p-2 text-left transition-colors ${
              matchedProductId === prod.id
                ? "border-blue-500 bg-blue-50/50"
                : "border-slate-200 bg-slate-50/50 hover:bg-slate-100/70"
            }`}
          >
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded border border-slate-200 bg-white">
              <Image
                src={prod.images[0] || "/images/products/placeholder.svg"}
                alt={prod.name}
                fill
                className="object-contain p-0.5"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-slate-900">
                {prod.name}
              </p>
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <span className="font-mono">{prod.sku}</span>
                <span>•</span>
                <span className="font-semibold text-slate-700">
                  {t("Stock", "باقي")}: {prod.quantity}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
