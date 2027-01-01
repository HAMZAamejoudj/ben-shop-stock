"use client";

import * as React from "react";
import JsBarcode from "jsbarcode";
import { formatCurrency } from "@/lib/formatters";
import { ReceiptLogo } from "@/components/layout/brand-logo";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { SHOP } from "@/lib/shop";

export type LabelSize = "40x30" | "50x30" | "58x40";

interface BarcodeLabelProps {
  name: string;
  sku: string;
  barcode: string;
  price?: number;
  showPrice?: boolean;
  size?: LabelSize;
  className?: string;
}

export function BarcodeLabel({
  name,
  sku,
  barcode,
  price,
  showPrice = true,
  size = "58x40",
  className,
}: BarcodeLabelProps) {
  const { t } = useLocale();
  const svgRef = React.useRef<SVGSVGElement | null>(null);

  React.useEffect(() => {
    if (svgRef.current && barcode) {
      try {
        JsBarcode(svgRef.current, barcode, {
          format: "CODE128",
          width: size === "40x30" ? 1.2 : 1.5,
          height: size === "40x30" ? 28 : 36,
          displayValue: true,
          font: "monospace",
          fontSize: size === "40x30" ? 9 : 11,
          textMargin: 2,
          margin: 0,
        });
      } catch (err) {
        console.warn("Barcode rendering error:", err);
      }
    }
  }, [barcode, size]);

  // Dimensions mapping
  const sizeStyles: Record<LabelSize, string> = {
    "40x30": "w-[185px] min-h-[120px] p-2.5 text-[9.5px]",
    "50x30": "w-[215px] min-h-[130px] p-3 text-[10.5px]",
    "58x40": "w-[240px] min-h-[155px] p-3 text-[11px]",
  };

  return (
    <div
      dir="ltr"
      className={cn(
        "bg-white text-black border border-slate-200 rounded-xl shadow-xs flex flex-col justify-between select-none print:border-none print:shadow-none print:m-0",
        sizeStyles[size],
        className
      )}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-1.5 mb-1.5">
        <ReceiptLogo
          width={size === "40x30" ? 78 : size === "50x30" ? 94 : 108}
          className="shrink-0"
        />
        <span className="text-[8px] text-slate-400 font-mono whitespace-nowrap">
          {SHOP.domain}
        </span>
      </div>

      {/* Product Title & Reference */}
      <div className="my-0.5 space-y-0.5">
        <p dir="auto" className="font-bold leading-snug line-clamp-2 text-slate-900">
          {name}
        </p>
        <p className="text-[9px] font-mono text-slate-500 font-semibold">
          Réf: {sku}
        </p>
      </div>

      {/* Scannable Barcode SVG */}
      <div className="flex justify-center items-center my-1.5 overflow-hidden">
        <svg ref={svgRef} className="max-w-full" />
      </div>

      {/* Price Footer */}
      {showPrice && price !== undefined && (
        <div className="flex items-center justify-between gap-2 border-t border-slate-200 pt-1.5 mt-0.5">
          <span dir="auto" className="text-[9.5px] text-slate-500 font-semibold">
            {t("Prix :", "الثمن:")}
          </span>
          <span className="font-extrabold text-xs tabular-nums text-slate-900 whitespace-nowrap">
            {formatCurrency(price)}
          </span>
        </div>
      )}
    </div>
  );
}
