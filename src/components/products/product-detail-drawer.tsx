"use client";

import * as React from "react";
import Link from "next/link";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  X,
  Edit2,
  Printer,
  ExternalLink,
  Barcode,
  Tag,
  Boxes,
  MapPin,
  ShieldCheck,
  Truck,
  Calendar,
  Hash,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import {
  formatDateTimeAr,
  formatWarrantyAr,
  getStockLevel,
} from "@/lib/stock-display";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";
import {
  ProductDescriptionBlock,
  ProductInfoRow,
  ProductSpecsBlock,
} from "./product-drawer-parts";

interface ProductDetailDrawerProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPrintLabel?: (product: Product) => void;
}

export function ProductDetailDrawer({
  product,
  open,
  onOpenChange,
  onPrintLabel,
}: ProductDetailDrawerProps) {
  const { t, isDarija } = useLocale();
  const [activeImageIdx, setActiveImageIdx] = React.useState(0);

  React.useEffect(() => {
    if (product) {
      setActiveImageIdx(product.mainImageIndex || 0);
    }
  }, [product]);

  if (!product) return null;

  const level = getStockLevel(product);
  const hasPromo =
    typeof product.promotionalPrice === "number" &&
    product.promotionalPrice > 0 &&
    product.promotionalPrice < product.salePrice;
  const effectivePrice = hasPromo ? product.promotionalPrice! : product.salePrice;
  const marginAmount = effectivePrice - product.purchasePrice;
  const marginPct =
    effectivePrice > 0 ? (marginAmount / effectivePrice) * 100 : 0;

  const images =
    product.images.length > 0
      ? product.images
      : ["/images/products/placeholder.svg"];
  const currentImage = images[activeImageIdx] || images[0];

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          dir="ltr"
          className="fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right duration-200 dark:border-[#1A2E54] dark:bg-[#0B1528]"
        >
          {/* Sticky Header */}
          <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-5 py-4 dark:border-[#1A2E54] dark:bg-[#0F1E38]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="font-semibold">
                  {product.brand}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {product.subCategory || product.category}
                </Badge>
                {hasPromo && (
                  <Badge className="bg-rose-600 text-white hover:bg-rose-600">
                    {t("Promo", "بروومو")}
                  </Badge>
                )}
                {product.status !== "active" && (
                  <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-800">
                    {t("Inactif", "محبوسة")}
                  </Badge>
                )}
              </div>

              <DialogPrimitive.Title className="mt-2 text-lg font-extrabold leading-snug text-[#111B35] dark:text-white">
                {product.name}
              </DialogPrimitive.Title>

              <DialogPrimitive.Description className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 font-mono">
                  <Barcode className="h-3.5 w-3.5" />
                  {product.sku}
                </span>
                {product.barcode && (
                  <>
                    <span>•</span>
                    <span className="font-mono">{product.barcode}</span>
                  </>
                )}
              </DialogPrimitive.Description>
            </div>

            <DialogPrimitive.Close
              className="cursor-pointer rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800"
              aria-label={t("Fermer", "سد")}
            >
              <X className="h-5 w-5" />
            </DialogPrimitive.Close>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
            {/* Image gallery */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-900/40">
              <div className="flex aspect-16/10 w-full items-center justify-center overflow-hidden rounded-xl bg-white dark:bg-slate-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={currentImage}
                  alt={product.name}
                  className="h-full w-full object-contain p-3"
                />
              </div>
              {images.length > 1 && (
                <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={cn(
                        "h-14 w-14 shrink-0 overflow-hidden rounded-lg border bg-white p-1 transition-all",
                        idx === activeImageIdx
                          ? "border-[#155DFC] ring-2 ring-[#155DFC]/20"
                          : "border-slate-200 opacity-75 hover:opacity-100"
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img}
                        alt=""
                        className="h-full w-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Pricing & Margin */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/30">
              <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Tag className="h-4 w-4 text-[#155DFC]" />
                {t("Prix et marge", "الأثمنة والربح")}
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                  <p className="text-xs text-slate-500">
                    {t("Prix de vente", "ثمن البيع")}
                  </p>
                  <p className="mt-0.5 text-lg font-extrabold tabular-nums text-[#111B35] dark:text-white">
                    {formatCurrency(effectivePrice, { showDecimals: false })}
                  </p>
                  {hasPromo && (
                    <p className="text-xs text-slate-400 line-through tabular-nums">
                      {formatCurrency(product.salePrice, { showDecimals: false })}
                    </p>
                  )}
                </div>

                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                  <p className="text-xs text-slate-500">
                    {t("Prix d'achat", "ثمن الشرا")}
                  </p>
                  <p className="mt-0.5 text-lg font-bold tabular-nums text-slate-700 dark:text-slate-200">
                    {formatCurrency(product.purchasePrice, { showDecimals: false })}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {t("TVA", "الضريبة")} {product.vatRate}%
                  </p>
                </div>

                <div className="col-span-2 rounded-xl bg-slate-50 p-3 sm:col-span-1 dark:bg-slate-800/60">
                  <p className="text-xs text-slate-500">
                    {t("Marge nette", "الربح الصافي")}
                  </p>
                  <p
                    className={cn(
                      "mt-0.5 text-lg font-extrabold tabular-nums",
                      marginPct >= 15
                        ? "text-emerald-700"
                        : marginPct > 0
                          ? "text-amber-700"
                          : "text-rose-700"
                    )}
                  >
                    {marginPct.toFixed(0)} %
                  </p>
                  <p className="text-[11px] tabular-nums text-slate-500">
                    {formatCurrency(marginAmount, { showDecimals: false })}
                  </p>
                </div>
              </div>
            </div>

            {/* Stock & Logistics */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/30">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <Boxes className="h-4 w-4 text-[#155DFC]" />
                  {t("Stock et infos magasin", "الستوك ومعلومات المحل")}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold",
                    level.badgeClass
                  )}
                >
                  <span className={cn("h-1.5 w-1.5 rounded-full", level.dotClass)} />
                  {t(`${product.quantity} en stock`, `باقي ${product.quantity}`)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <ProductInfoRow
                  icon={Boxes}
                  label={t("Seuil d'alerte", "حد التنبيه")}
                  value={String(product.alertThreshold)}
                />
                <ProductInfoRow
                  icon={MapPin}
                  label={t("Emplacement", "البلاصة")}
                  value={product.location || "—"}
                />
                <ProductInfoRow
                  icon={Truck}
                  label={t("Fournisseur", "المورد")}
                  value={product.supplier || "—"}
                />
                <ProductInfoRow
                  icon={ShieldCheck}
                  label={t("Garantie", "الضمان")}
                  value={
                    product.warranty
                      ? isDarija
                        ? formatWarrantyAr(product.warranty)
                        : product.warranty
                      : "—"
                  }
                />
                {product.internalReference && (
                  <ProductInfoRow
                    icon={Hash}
                    label={t("Réf. interne", "المرجع الداخلي")}
                    value={product.internalReference}
                    mono
                  />
                )}
                {product.serialNumber && (
                  <ProductInfoRow
                    icon={Barcode}
                    label={t("N° série / IMEI", "رقم السيري / IMEI")}
                    value={product.serialNumber}
                    mono
                  />
                )}
              </div>
            </div>

            <ProductSpecsBlock specs={product.specs} />

            <ProductDescriptionBlock
              shortDescription={product.shortDescription}
              description={product.description}
            />

            {/* Dates */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {t("Ajouté le", "تزاد ف")}{" "}
                {isDarija
                  ? formatDateTimeAr(product.createdAt)
                  : formatDateTime(product.createdAt)}
              </span>
              <span>
                {t("Maj", "آخر تعديل")}{" "}
                {isDarija
                  ? formatDateTimeAr(product.updatedAt)
                  : formatDateTime(product.updatedAt)}
              </span>
            </div>
          </div>

          {/* Sticky Footer */}
          <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-slate-200 bg-slate-50/80 px-5 py-3.5 dark:border-[#1A2E54] dark:bg-[#0F1E38]">
            <Button asChild className="h-10 flex-1 gap-1.5 rounded-xl bg-[#155DFC] text-white hover:bg-[#1249CC]">
              <Link href={`/products/${product.id}/edit`}>
                <Edit2 className="h-4 w-4" />
                {t("Modifier", "بدّل")}
              </Link>
            </Button>

            {onPrintLabel && (
              <Button
                type="button"
                variant="outline"
                onClick={() => onPrintLabel(product)}
                className="h-10 gap-1.5 rounded-xl"
              >
                <Printer className="h-4 w-4" />
                {t("Étiquette", "ليتيكيت")}
              </Button>
            )}

            <Button asChild variant="outline" className="h-10 gap-1.5 rounded-xl">
              <Link href={`/products/${product.id}`}>
                <ExternalLink className="h-4 w-4" />
                {t("Détails", "التفاصيل")}
              </Link>
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
