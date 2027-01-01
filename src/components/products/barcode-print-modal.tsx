"use client";

import * as React from "react";
import { Printer, Minus, Plus, CheckCircle, Barcode as BarcodeIcon } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { BarcodeLabel, type LabelSize } from "./barcode-label";
import { useLocale } from "@/lib/i18n";
import type { Product } from "@/types/product";
import { SHOP } from "@/lib/shop";

interface BarcodePrintModalProps {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BarcodePrintModal({
  product,
  open,
  onOpenChange,
}: BarcodePrintModalProps) {
  const { t } = useLocale();
  const [quantity, setQuantity] = React.useState<number>(1);
  const [labelSize, setLabelSize] = React.useState<LabelSize>("58x40");
  const [showPrice, setShowPrice] = React.useState<boolean>(true);

  if (!product) return null;

  const handlePrint = () => {
    // Inject a printable container into DOM, print, then clean up
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      window.print();
      return;
    }

    const logoUrl = `${window.location.origin}${SHOP.logo}`;
    const labelsHtml = Array.from({ length: quantity })
      .map(
        () => `
      <div class="label-wrapper">
        <div class="label-box">
          <div class="brand">
            ${SHOP.custom ? `<strong>${SHOP.name}</strong>` : `<img src="${logoUrl}" alt="${SHOP.name}" class="brand-logo" />`}
            <span class="brand-domain">${SHOP.domain}</span>
          </div>
          <div class="title">${product.name}</div>
          <div class="sku">R&eacute;f : ${product.sku}</div>
          <div class="barcode-container">
            <svg id="barcode-elem"></svg>
          </div>
          ${
            showPrice
              ? `<div class="price-row"><span>${t("Prix Public TTC :", "الثمن:")}</span> <strong>${product.salePrice.toLocaleString(
                  "fr-FR"
                )} DH</strong></div>`
              : ""
          }
        </div>
      </div>
    `
      )
      .join("");

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Impression Étiquettes - ${product.sku}</title>
          <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
          <style>
            @page {
              size: ${labelSize === "40x30" ? "40mm 30mm" : labelSize === "50x30" ? "50mm 30mm" : "58mm 40mm"};
              margin: 0;
            }
            body {
              font-family: Arial, sans-serif;
              margin: 0;
              padding: 4px;
              background: #fff;
              color: #000;
            }
            .label-wrapper {
              page-break-after: always;
              display: flex;
              justify-content: center;
              align-items: center;
              height: 100vh;
              box-sizing: border-box;
            }
            .label-box {
              width: 100%;
              border: 1px dashed #ccc;
              padding: 6px;
              box-sizing: border-box;
              text-align: center;
            }
            .brand {
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 6px;
              border-bottom: 1px solid #000;
              padding-bottom: 3px;
              margin-bottom: 3px;
            }
            .brand-logo {
              height: ${labelSize === "40x30" ? "9px" : "11px"};
              width: auto;
              object-fit: contain;
              display: block;
            }
            .brand-domain {
              font-size: 7.5px;
              font-family: monospace;
              color: #555;
              white-space: nowrap;
            }
            .title {
              font-size: 9px;
              font-weight: bold;
              line-height: 1.1;
              max-height: 20px;
              overflow: hidden;
            }
            .sku {
              font-size: 8px;
              font-family: monospace;
              margin-top: 2px;
            }
            .barcode-container svg {
              max-width: 90%;
              height: 35px;
            }
            .price-row {
              font-size: 9px;
              display: flex;
              justify-content: space-between;
              border-top: 1px solid #000;
              padding-top: 2px;
              margin-top: 2px;
            }
            @media print {
              .label-box { border: none; }
            }
          </style>
        </head>
        <body>
          ${labelsHtml}
          <script>
            window.onload = function() {
              const svgs = document.querySelectorAll('svg');
              svgs.forEach(s => {
                JsBarcode(s, "${product.barcode || product.sku}", {
                  format: "CODE128",
                  width: ${labelSize === "40x30" ? 1.2 : 1.5},
                  height: 32,
                  displayValue: true,
                  fontSize: 9,
                  margin: 0
                });
              });
              window.print();
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-2xl p-6">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-blue-50 text-[#155DFC] flex items-center justify-center dark:bg-blue-950/60 dark:text-blue-400">
              <Printer className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-[#111B35] dark:text-white">
                {t("Imprimer des étiquettes code-barres", "طبع إتيكيتات بالكود بار")}
              </DialogTitle>
              <p className="text-xs text-slate-500">
                {t(
                  "Générez des étiquettes autocollantes pour imprimante thermique.",
                  "إتيكيتات لاصقة كتطبعهم بالإمبريمانت التيرميك وكتلصقهم على السلعة."
                )}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-4">
          {/* Settings Column */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="size">{t("Format d'étiquette", "قياس الإتيكيت")}</Label>
              <Select
                value={labelSize}
                onValueChange={(val) => setLabelSize(val as LabelSize)}
              >
                <SelectTrigger id="size">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="58x40">{t("Standard (58 × 40 mm)", "العادي (58 × 40 mm)")}</SelectItem>
                  <SelectItem value="50x30">{t("Compact (50 × 30 mm)", "صغير (50 × 30 mm)")}</SelectItem>
                  <SelectItem value="40x30">{t("Mini (40 × 30 mm)", "صغير بزاف (40 × 30 mm)")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>{t("Quantité d'étiquettes", "شحال من إتيكيت")}</Label>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="h-9 w-9 rounded-lg"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(1, parseInt(e.target.value) || 1))
                  }
                  dir="ltr"
                  className="h-9 w-20 rounded-lg border border-slate-200 text-center font-bold tabular-nums text-sm focus:outline-none focus:ring-2 focus:ring-[#155DFC] dark:border-slate-800 dark:bg-slate-900"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="h-9 w-9 rounded-lg"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <div className="space-y-0.5">
                <Label className="cursor-pointer">{t("Afficher le prix public", "ورّي الثمن")}</Label>
                <p className="text-[11px] text-slate-400">
                  {t("Inclure le montant en Dirham Marocain", "يكتب الثمن بالدرهم على الإتيكيت")}
                </p>
              </div>
              <Switch
                checked={showPrice}
                onCheckedChange={setShowPrice}
              />
            </div>

            <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 border border-slate-100 flex items-center gap-2 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400">
              <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
              <span>
                {t("Code 128 scannable avec toutes douchettes & terminaux POS.", "كود 128 — كتقراه أي دوشيت وأي كيس.")}
              </span>
            </div>
          </div>

          {/* Preview Column */}
          <div className="flex flex-col items-center justify-center p-4 bg-slate-100/70 rounded-2xl border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-800">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <BarcodeIcon className="h-3.5 w-3.5 text-[#155DFC]" />
              {t("Aperçu en temps réel", "هكذا غادي تخرج")}
            </span>
            <div className="scale-95 transition-transform">
              <BarcodeLabel
                name={product.name}
                sku={product.sku}
                barcode={product.barcode || product.sku}
                price={product.salePrice}
                showPrice={showPrice}
                size={labelSize}
              />
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl"
          >
            {t("Fermer", "سد")}
          </Button>
          <Button
            type="button"
            onClick={handlePrint}
            className="rounded-xl bg-[#155DFC] hover:bg-[#1047c7] gap-2"
          >
            <Printer className="h-4 w-4" />
            {t("Lancer l'impression", "طبع")} (
            <span className="tabular-nums">{quantity}</span>{" "}
            {t(
              quantity > 1 ? "étiquettes" : "étiquette",
              quantity > 1 ? "إتيكيتات" : "إتيكيت"
            )}
            )
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
