"use client";

import * as React from "react";
import JsBarcode from "jsbarcode";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";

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
    "40x30": "w-[150px] min-h-[110px] p-2 text-[9px]",
    "50x30": "w-[190px] min-h-[115px] p-2.5 text-[10px]",
    "58x40": "w-[220px] min-h-[150px] p-3 text-[11px]",
  };

  return (
    <div
      className={cn(
        "bg-white text-black border border-slate-300 rounded-md shadow-xs flex flex-col justify-between select-none print:border-none print:shadow-none print:m-0",
        sizeStyles[size],
        className
      )}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-black/10 pb-1 mb-1">
        <span className="font-extrabold tracking-tight text-[10px] uppercase">
          Ben Alla Info
        </span>
        <span className="text-[8px] text-slate-500 font-mono">benallainfo.ma</span>
      </div>

      {/* Product Title & Reference */}
      <div className="my-0.5">
        <p className="font-bold leading-tight line-clamp-2 text-slate-900">
          {name}
        </p>
        <p className="text-[9px] font-mono text-slate-600 font-semibold mt-0.5">
          Réf : {sku}
        </p>
      </div>

      {/* Scannable Barcode SVG */}
      <div className="flex justify-center items-center my-1 overflow-hidden">
        <svg ref={svgRef} className="max-w-full" />
      </div>

      {/* Price Footer */}
      {showPrice && price !== undefined && (
        <div className="flex items-center justify-between border-t border-black/10 pt-1 mt-0.5">
          <span className="text-[9px] text-slate-600 font-medium">Prix Public :</span>
          <span className="font-extrabold text-xs text-black">
            {formatCurrency(price)}
          </span>
        </div>
      )}
    </div>
  );
}
