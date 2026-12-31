"use client";

import * as React from "react";
import { Barcode as BarcodeIcon, Package, Camera } from "lucide-react";
import { toast } from "sonner";
import { CameraScannerDialog } from "@/components/shared/camera-scanner-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { useLocale } from "@/lib/i18n";
import { PRODUCT_CATEGORIES, PRODUCT_BRANDS } from "@/data/mock/products-data";
import type { ProductStatus } from "@/types/product";

interface ProductFormGeneralProps {
  name: string;
  onNameChange: (val: string) => void;
  internalRef: string;
  onInternalRefChange: (val: string) => void;
  sku: string;
  onSkuChange: (val: string) => void;
  onGenerateSku: () => void;
  barcode: string;
  onBarcodeChange: (val: string) => void;
  onGenerateBarcode: () => void;
  scannedBarcode?: string;
  cameraOpen: boolean;
  onCameraOpenChange: (open: boolean) => void;
  brand: string;
  onBrandChange: (val: string) => void;
  category: string;
  onCategoryChange: (val: string) => void;
  subCategory: string;
  onSubCategoryChange: (val: string) => void;
  status: ProductStatus;
  onStatusChange: (val: ProductStatus) => void;
  isFeatured: boolean;
  onIsFeaturedChange: (val: boolean) => void;
}

export function ProductFormGeneral({
  name,
  onNameChange,
  internalRef,
  onInternalRefChange,
  sku,
  onSkuChange,
  onGenerateSku,
  barcode,
  onBarcodeChange,
  onGenerateBarcode,
  scannedBarcode,
  cameraOpen,
  onCameraOpenChange,
  brand,
  onBrandChange,
  category,
  onCategoryChange,
  subCategory,
  onSubCategoryChange,
  status,
  onStatusChange,
  isFeatured,
  onIsFeaturedChange,
}: ProductFormGeneralProps) {
  const { t } = useLocale();

  return (
    <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
      <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Package className="h-4 w-4 text-[#155DFC]" />
          <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
            {t("Informations générales", "المعلومات ديال السلعة")}
          </CardTitle>
        </div>
      </CardHeader>

      <CardContent className="p-5 space-y-4">
        {/* Product Name */}
        <div className="space-y-1.5">
          <Label htmlFor="product-name">
            {t("Nom du produit", "سمية السلعة")}{" "}
            <span className="text-red-500">{t("*", "⭐")}</span>
          </Label>
          <Input
            id="product-name"
            placeholder={t(
              "Ex. : Lenovo Legion Y540 – Core i7-9750H, 16 Go RAM, 512 Go SSD",
              "مثلا: Lenovo Legion Y540 – Core i7, 16 Go RAM, 512 Go SSD"
            )}
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            className="rounded-xl font-medium"
          />
        </div>

        {/* Internal Ref, SKU, Barcode */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="internal-ref">
              {t("Référence interne", "رقم خاص بيك (اختياري)")}
            </Label>
            <Input
              id="internal-ref"
              placeholder="LEN-Y540-016"
              value={internalRef}
              onChange={(e) => onInternalRefChange(e.target.value)}
              className="rounded-xl font-mono text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="sku">
                {t("SKU", "الكود ديال السلعة")}{" "}
                <span className="text-red-500">{t("*", "⭐")}</span>
              </Label>
              <button
                type="button"
                onClick={onGenerateSku}
                className="text-[10px] text-[#155DFC] hover:underline font-semibold"
              >
                {t("Générer", "صاوب ليا واحد")}
              </button>
            </div>
            <Input
              id="sku"
              placeholder="PC-LEN-Y540"
              value={sku}
              onChange={(e) => onSkuChange(e.target.value)}
              className="rounded-xl font-mono text-xs uppercase"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="barcode">{t("Code-barres", "الكود بار")}</Label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onCameraOpenChange(true)}
                  className="flex items-center gap-1 text-[10px] font-semibold text-[#155DFC] hover:underline"
                >
                  <Camera className="h-3 w-3" />
                  {t("Scanner le carton", "سكاني الكارطونة")}
                </button>
                <button
                  type="button"
                  onClick={onGenerateBarcode}
                  className="flex items-center gap-1 text-[10px] font-semibold text-[#155DFC] hover:underline"
                >
                  <BarcodeIcon className="h-3 w-3" />
                  {t("Générer Code 128", "صاوب كود بار")}
                </button>
              </div>
            </div>
            <Input
              id="barcode"
              placeholder="194552593742"
              value={barcode}
              onChange={(e) => onBarcodeChange(e.target.value)}
              className="rounded-xl font-mono text-xs"
            />
            {scannedBarcode && barcode === scannedBarcode && (
              <p className="text-[11px] text-emerald-700">
                {t(
                  "Code scanné repris automatiquement. Complétez le nom et le prix : au prochain scan, l'article sera reconnu.",
                  "الكود تسكانا أوتوماتيك. كمّل السمية والثمن: المرة الجاية ملي تسكانيه غادي يتعرف عليه دغيا."
                )}
              </p>
            )}

            <CameraScannerDialog
              open={cameraOpen}
              onOpenChange={onCameraOpenChange}
              onScan={(code) => {
                onBarcodeChange(code);
                toast.success(
                  t(`Code-barres enregistré : ${code}`, `سجلنا الكود بار: ${code}`)
                );
              }}
              title={t("Scanner le code du carton", "سكاني الكود ديال الكارطونة")}
              description={t(
                "Visez le code-barres imprimé sur l'emballage de l'article.",
                "وجّه الكاميرا للكود بار اللي مطبوع على الكارطونة."
              )}
            />
          </div>
        </div>

        {/* Brand, Category, SubCategory */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label>{t("Marque", "الماركة")}</Label>
            <SearchableSelect
              value={brand}
              onValueChange={onBrandChange}
              placeholder={t("Choisir une marque", "ختار الماركة")}
              searchPlaceholder={t("Chercher une marque...", "قلّب على ماركة...")}
              emptyText={t("Aucune marque", "ما كايناش")}
              className="rounded-xl text-xs h-10"
              options={PRODUCT_BRANDS.map((b) => ({
                value: b.name,
                label: b.name,
              }))}
            />
          </div>

          <div className="space-y-1.5">
            <Label>{t("Catégorie", "النوع")}</Label>
            <SearchableSelect
              value={category}
              onValueChange={onCategoryChange}
              placeholder={t("Choisir une catégorie", "ختار النوع")}
              searchPlaceholder={t("Chercher une catégorie...", "قلّب على نوع...")}
              emptyText={t("Aucune catégorie", "ما كايناش")}
              className="rounded-xl text-xs h-10"
              options={PRODUCT_CATEGORIES.map((c) => ({
                value: c.name,
                label: c.name,
              }))}
            />
          </div>

          <div className="space-y-1.5">
            <Label>{t("Sous-catégorie", "النوع الصغير")}</Label>
            <Input
              value={subCategory}
              onChange={(e) => onSubCategoryChange(e.target.value)}
              placeholder={t("Ex. : PC Gamer, iPhone...", "مثلا: PC Gamer، iPhone...")}
              className="rounded-xl text-xs"
            />
          </div>
        </div>

        {/* Status and Featured Toggle */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="space-y-1.5">
            <Label>{t("Statut du catalogue", "واش كتباع دابا؟")}</Label>
            <Select
              value={status}
              onValueChange={(val) => onStatusChange(val as ProductStatus)}
            >
              <SelectTrigger className="rounded-xl text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">{t("● Actif (En vente)", "● إيه، كتباع دابا")}</SelectItem>
                <SelectItem value="inactive">{t("○ Inactif (Désactivé)", "○ محبوسة (ما كتباعش)")}</SelectItem>
                <SelectItem value="draft">{t("Brouillon", "باقي ما كملتهاش")}</SelectItem>
                <SelectItem value="archived">{t("Archivé", "محبوسة، ما كتباعش")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-slate-800">
            <div className="space-y-0.5">
              <Label className="cursor-pointer">{t("Produit vedette", "سلعة مهمة")}</Label>
              <p className="text-[11px] text-slate-400">
                {t("Mettre en avant sur la caisse POS et le site", "تبان ف لوّل ف الكيس")}
              </p>
            </div>
            <Switch checked={isFeatured} onCheckedChange={onIsFeaturedChange} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
