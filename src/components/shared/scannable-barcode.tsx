"use client";

import * as React from "react";
import JsBarcode from "jsbarcode";
import { cn } from "@/lib/utils";

interface ScannableBarcodeProps {
  /** The text encoded in the bars — a repair number, a receipt number, a SKU. */
  value: string;
  /** Bar height in px. 34 suits a thermal ticket, 48 an A4 sheet. */
  height?: number;
  /** Bar thickness. Keep >= 1.4 so a cheap USB scanner still reads it. */
  barWidth?: number;
  fontSize?: number;
  className?: string;
}

/**
 * A real CODE128 barcode, scannable by the shop's USB reader.
 *
 * Replaces the row of decorative <div>s that used to sit on the repair
 * ticket: those looked like a barcode but no scanner could ever read them,
 * which broke the whole "scan the ticket to find the device" workflow.
 */
export function ScannableBarcode({
  value,
  height = 40,
  barWidth = 1.6,
  fontSize = 12,
  className,
}: ScannableBarcodeProps) {
  // A ref callback, not an effect: JsBarcode writes straight into the SVG,
  // so there is no React state to keep in sync and nothing to re-render.
  const draw = React.useCallback(
    (node: SVGSVGElement | null) => {
      if (!node || !value) return;

      try {
        JsBarcode(node, value, {
          format: "CODE128",
          width: barWidth,
          height,
          displayValue: true,
          font: "monospace",
          fontSize,
          textMargin: 3,
          margin: 0,
          background: "#ffffff",
          lineColor: "#000000",
        });
      } catch {
        // Unencodable value — fall back to the plain number so the ticket
        // is still usable by hand.
        node.replaceChildren();
        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", "0");
        text.setAttribute("y", String(fontSize));
        text.setAttribute("font-family", "monospace");
        text.setAttribute("font-size", String(fontSize));
        text.textContent = value;
        node.setAttribute("height", String(fontSize + 4));
        node.appendChild(text);
      }
    },
    [value, height, barWidth, fontSize]
  );

  return (
    <svg
      ref={draw}
      role="img"
      aria-label={`Code-barres ${value}`}
      className={cn("max-w-full", className)}
    />
  );
}
