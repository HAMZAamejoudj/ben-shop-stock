"use client";

import * as React from "react";
import {
  Barcode as BarcodeIcon,
  Camera,
  FileText,
  Info,
  Laptop,
  Smartphone,
  Tablet,
  Gamepad2,
  Headphones,
  Cpu,
  Bike,
  Package,
  Monitor,
  Sparkles,
  Wand2,
  Search,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { CameraScannerDialog } from "@/components/shared/camera-scanner-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { PRODUCT_CATEGORIES, PRODUCT_BRANDS } from "@/data/mock/products-data";
import type { ProductBrand, ProductCategory, ProductStatus, ProductType } from "@/types/product";
import type { Supplier } from "@/types/partners";

interface ProductFormGeneralProps {
  productType: ProductType;
  onProductTypeChange: (val: ProductType) => void;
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
  isLookingUpBarcode?: boolean;
  onLookupBarcode?: (code: string) => void;
  scannedBarcode?: string;
  cameraOpen: boolean;
  onCameraOpenChange: (open: boolean) => void;
  onOpenOcr: () => void;
  brand: string;
  onBrandChange: (val: string) => void;
  category: string;
  onCategoryChange: (val: string) => void;
  subCategory: string;
  onSubCategoryChange: (val: string) => void;
  supplier: string;
  onSupplierChange: (val: string) => void;
  warranty: string;
  onWarrantyChange: (val: string) => void;
  availability: "in_stock" | "on_order";
  onAvailabilityChange: (val: "in_stock" | "on_order") => void;
  status: ProductStatus;
  onStatusChange: (val: ProductStatus) => void;
  isFeatured: boolean;
  onIsFeaturedChange: (val: boolean) => void;
  shortDescription: string;
  onShortDescriptionChange: (val: string) => void;
  description: string;
  onDescriptionChange: (val: string) => void;
  catalogCategories: ProductCategory[];
  catalogBrands: ProductBrand[];
  catalogSuppliers: Supplier[];
  fieldErrors: Record<string, string>;
}

export function ProductFormGeneral({
  productType,
  onProductTypeChange,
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
  isLookingUpBarcode = false,
  onLookupBarcode,
  scannedBarcode,
  cameraOpen,
  onCameraOpenChange,
  onOpenOcr,
  brand,
  onBrandChange,
  category,
  onCategoryChange,
  subCategory,
  onSubCategoryChange,
  supplier,
  onSupplierChange,
  warranty,
  onWarrantyChange,
  availability,
  onAvailabilityChange,
  status,
  onStatusChange,
  isFeatured,
  onIsFeaturedChange,
  shortDescription,
  onShortDescriptionChange,
  description,
  onDescriptionChange,
  catalogCategories,
  catalogBrands,
  catalogSuppliers,
  fieldErrors,
}: ProductFormGeneralProps) {
  const { t } = useLocale();

  const categoriesList = catalogCategories.length > 0 ? catalogCategories : PRODUCT_CATEGORIES;
  const brandsList = catalogBrands.length > 0 ? catalogBrands : PRODUCT_BRANDS;

  const activeCategoryObj = categoriesList.find((c) => c.name === category);
  const subCategorySuggestions = activeCategoryObj?.subCategories ?? [];

  const productTypeOptions: Array<{
    id: ProductType;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "laptop", label: t("PC Portable", "بيسي بورطابل"), icon: Laptop },
    { id: "desktop", label: t("PC Bureau", "بيسي بيرو"), icon: Monitor },
    { id: "smartphone", label: t("Smartphone", "تيليفون"), icon: Smartphone },
    { id: "tablet", label: t("Tablette", "طابليط"), icon: Tablet },
    { id: "console", label: t("Console", "كونسول"), icon: Gamepad2 },
    { id: "accessory", label: t("Accessoire", "أكسيسوار"), icon: Headphones },
    { id: "component", label: t("Composant PC", "قطعة بيسي"), icon: Cpu },
    { id: "scooter", label: t("Trottinette", "تروتينيت"), icon: Bike },
    { id: "other", label: t("Autre", "حاجة أخرى"), icon: Package },
  ];

  return (
    <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-blue-50 text-[#155DFC] flex items-center justify-center dark:bg-blue-950/60 dark:text-blue-400">
            <Info className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-bold text-[#111B35] dark:text-white">
            {t("Informations d'identification", "معلومات التعريف")}
          </h2>
        </div>

        {/* Compact Product Type Selector */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {t("Type :", "النوع :")}
          </span>
          <Select
            value={productType}
            onValueChange={(val) => onProductTypeChange(val as ProductType)}
          >
            <SelectTrigger className="h-8 w-44 rounded-lg text-xs font-semibold bg-slate-50 border-slate-200 dark:bg-slate-900 dark:border-slate-700">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {productTypeOptions.map((opt) => {
                const Icon = opt.icon;
                return (
                  <SelectItem key={opt.id} value={opt.id}>
                    <span className="flex items-center gap-2">
                      <Icon className="h-3.5 w-3.5 text-[#155DFC]" />
                      <span>{opt.label}</span>
                    </span>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>
      </div>

      <CardContent className="p-5 space-y-4">
        {/* Row 1: Name + SKU + Internal Ref */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          <div className="md:col-span-6 space-y-1.5">
            <Label htmlFor="product-name" className="text-xs font-semibold">
              {t("Nom du produit", "اسم السلعة")}{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              id="product-name"
              placeholder={t(
                "Ex. : Lenovo Legion Y540 – Core i7, 16 Go RAM, 512 Go SSD",
                "مثلا: Lenovo Legion Y540 – Core i7, 16 Go RAM, 512 Go SSD"
              )}
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              aria-invalid={Boolean(fieldErrors.name)}
              className={cn(
                "h-10 rounded-xl font-medium text-sm",
                fieldErrors.name && "border-red-500 focus-visible:ring-red-500"
              )}
            />
            {fieldErrors.name && (
              <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="sku" className="text-xs font-semibold">
                {t("SKU", "رمز السلعة (SKU)")}{" "}
                <span className="text-red-500">*</span>
              </Label>
              <button
                type="button"
                onClick={onGenerateSku}
                className="inline-flex items-center gap-1 text-[11px] text-[#155DFC] hover:underline font-semibold"
              >
                <Wand2 className="h-3 w-3" />
                {t("Générer", "توليد")}
              </button>
            </div>
            <Input
              id="sku"
              dir="ltr"
              placeholder="PC-LEN-Y540"
              value={sku}
              onChange={(e) => onSkuChange(e.target.value)}
              aria-invalid={Boolean(fieldErrors.sku)}
              className={cn(
                "h-10 rounded-xl font-mono text-xs uppercase",
                fieldErrors.sku && "border-red-500 focus-visible:ring-red-500"
              )}
            />
            {fieldErrors.sku && (
              <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                {fieldErrors.sku}
              </p>
            )}
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <Label htmlFor="internal-ref" className="text-xs font-semibold">
              {t("Référence interne", "المرجع الداخلي")}
            </Label>
            <Input
              id="internal-ref"
              dir="ltr"
              placeholder="LEN-Y540-016"
              value={internalRef}
              onChange={(e) => onInternalRefChange(e.target.value)}
              className="h-10 rounded-xl font-mono text-xs"
            />
          </div>
        </div>

        {/* Row 2: Barcode + Prominent Compact Scan / OCR Controls */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label htmlFor="barcode" className="text-xs font-semibold">
              {t("Code-barres (EAN / Code 128)", "الباركود (Code-barres)")}
            </Label>
            <button
              type="button"
              onClick={onGenerateBarcode}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#155DFC] hover:underline"
            >
              <BarcodeIcon className="h-3.5 w-3.5" />
              {t("Générer Code 128", "صاوب كود بار جديد")}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <BarcodeIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              <Input
                id="barcode"
                dir="ltr"
                placeholder="6936387289915"
                value={barcode}
                onChange={(e) => onBarcodeChange(e.target.value)}
                aria-invalid={Boolean(fieldErrors.barcode)}
                className={cn(
                  "h-10 rounded-xl pl-9 font-mono text-xs",
                  fieldErrors.barcode && "border-red-500 focus-visible:ring-red-500"
                )}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
              {onLookupBarcode && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={isLookingUpBarcode || barcode.trim().length < 6}
                  onClick={() => onLookupBarcode(barcode)}
                  className="h-10 flex-1 sm:flex-none rounded-xl text-xs font-semibold px-3 gap-1.5"
                >
                  {isLookingUpBarcode ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Search className="h-3.5 w-3.5" />
                  )}
                  {t("Chercher nom", "قلب على السمية")}
                </Button>
              )}
              <Button
                type="button"
                onClick={() => onCameraOpenChange(true)}
                className="h-10 flex-1 sm:flex-none rounded-xl bg-[#155DFC] hover:bg-[#1249CC] text-white text-xs font-semibold px-3.5 gap-1.5 shadow-xs"
              >
                <Camera className="h-3.5 w-3.5" />
                {t("Scanner code-barres", "مسح الباركود")}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={onOpenOcr}
                className="h-10 w-full sm:w-auto rounded-xl border-blue-200 bg-blue-50/70 text-[#155DFC] hover:bg-blue-100/80 text-xs font-semibold px-3.5 gap-1.5 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-400"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {t("OCR Boîte", "قراءة الكارطونة OCR")}
              </Button>
            </div>
          </div>

          {fieldErrors.barcode && (
            <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
              {fieldErrors.barcode}
            </p>
          )}
          {scannedBarcode && barcode === scannedBarcode && (
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
              {t(
                "Code scanné repris automatiquement. Complétez le nom et le prix.",
                "الكود تسكانا أوتوماتيك. كمّل السمية والثمن."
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
              onLookupBarcode?.(code);
            }}
            title={t("Scanner le code-barres", "مسح الباركود بالكاميرا")}
            description={t(
              "Visez le code-barres imprimé sur l'emballage de l'article.",
              "وجّه الكاميرا للكود بار اللي مطبوع على الكارطونة."
            )}
          />
        </div>

        {/* Row 3: Category, SubCategory, Brand */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">
              {t("Catégorie", "النوع العام")} <span className="text-red-500">*</span>
            </Label>
            <SearchableSelect
              value={category}
              onValueChange={onCategoryChange}
              placeholder={t("Choisir une catégorie", "ختار النوع")}
              searchPlaceholder={t("Chercher une catégorie...", "قلّب على نوع...")}
              emptyText={t("Aucune catégorie", "ما كايناش")}
              className="rounded-xl text-xs h-10"
              options={categoriesList.map((c) => ({
                value: c.name,
                label: c.name,
              }))}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sub-category" className="text-xs font-semibold">
              {t("Sous-catégorie", "النوع الفرعي")}
            </Label>
            <Input
              id="sub-category"
              list="sub-category-suggestions"
              value={subCategory}
              onChange={(e) => onSubCategoryChange(e.target.value)}
              placeholder={t("Ex. : Legion, iPhone, Ultrabook...", "مثلا: Legion، iPhone...")}
              className="h-10 rounded-xl text-xs"
            />
            {subCategorySuggestions.length > 0 && (
              <datalist id="sub-category-suggestions">
                {subCategorySuggestions.map((sub) => (
                  <option key={sub} value={sub} />
                ))}
              </datalist>
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">
              {t("Marque", "الماركة")} <span className="text-red-500">*</span>
            </Label>
            <SearchableSelect
              value={brand}
              onValueChange={onBrandChange}
              placeholder={t("Choisir une marque", "ختار الماركة")}
              searchPlaceholder={t("Chercher une marque...", "قلّب على ماركة...")}
              emptyText={t("Aucune marque", "ما كايناش")}
              className="rounded-xl text-xs h-10"
              options={brandsList.map((b) => ({
                value: b.name,
                label: b.name,
              }))}
            />
          </div>
        </div>

        {/* Row 4: Supplier, Warranty, Availability, Status & Featured */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="space-y-1.5">
            <Label htmlFor="supplier" className="text-xs font-semibold">
              {t("Fournisseur", "المورد")}
            </Label>
            <Input
              id="supplier"
              list="supplier-suggestions"
              value={supplier}
              onChange={(e) => onSupplierChange(e.target.value)}
              placeholder={t("Disway, Disty, Lenovo...", "Disway، Disty، Lenovo...")}
              className="h-10 rounded-xl text-xs"
            />
            {catalogSuppliers.length > 0 && (
              <datalist id="supplier-suggestions">
                {catalogSuppliers.map((s) => (
                  <option key={s.id} value={s.name} />
                ))}
              </datalist>
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">{t("Garantie", "الضمان")}</Label>
            <Select value={warranty} onValueChange={onWarrantyChange}>
              <SelectTrigger className="h-10 rounded-xl text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="24 mois">{t("24 mois (Constructeur)", "24 شهر (الشركة)")}</SelectItem>
                <SelectItem value="12 mois">{t("12 mois (Standard)", "12 شهر (عادية)")}</SelectItem>
                <SelectItem value="6 mois">{t("6 mois (Reconditionné)", "6 شهور (مصلحة)")}</SelectItem>
                <SelectItem value="3 mois">{t("3 mois (Occasion)", "3 شهور (مستعملة)")}</SelectItem>
                <SelectItem value="Sans garantie">{t("Sans garantie", "بلا ضمان")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">{t("Disponibilité", "حالة التوفر")}</Label>
            <div className="flex items-center gap-1.5 h-10 p-1 rounded-xl border border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => onAvailabilityChange("in_stock")}
                className={cn(
                  "flex-1 h-full rounded-lg text-[11px] font-semibold transition-all",
                  availability === "in_stock"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
                )}
              >
                {t("En stock", "متوفرة")}
              </button>
              <button
                type="button"
                onClick={() => onAvailabilityChange("on_order")}
                className={cn(
                  "flex-1 h-full rounded-lg text-[11px] font-semibold transition-all",
                  availability === "on_order"
                    ? "bg-[#155DFC] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400"
                )}
              >
                {t("Commande", "كوموند")}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">{t("Statut catalogue", "حالة النشر")}</Label>
            <Select
              value={status}
              onValueChange={(val) => onStatusChange(val as ProductStatus)}
            >
              <SelectTrigger className="h-10 rounded-xl text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">{t("● Actif (En vente)", "● كتباع دابا")}</SelectItem>
                <SelectItem value="inactive">{t("○ Inactif", "○ محبوسة")}</SelectItem>
                <SelectItem value="draft">{t("Brouillon", "مسودة")}</SelectItem>
                <SelectItem value="archived">{t("Archivé", "أرشيف")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Featured toggle */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="space-y-0.5">
            <Label htmlFor="featured-switch" className="text-xs font-semibold cursor-pointer">
              {t("Produit vedette", "سلعة مهمة (ف الواجهة)")}
            </Label>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {t("Mettre en avant sur la caisse POS et le catalogue", "تبان ف لوّل ف الكيس وف الكاطالوݣ")}
            </p>
          </div>
          <Switch
            id="featured-switch"
            checked={isFeatured}
            onCheckedChange={onIsFeaturedChange}
          />
        </div>

        {/* Row 5: Short & Full Descriptions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="space-y-1.5">
            <Label htmlFor="short-desc" className="text-xs font-semibold flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-slate-400" />
              {t("Description courte", "الوصف القصير")}
            </Label>
            <Textarea
              id="short-desc"
              rows={3}
              value={shortDescription}
              onChange={(e) => onShortDescriptionChange(e.target.value)}
              placeholder={t(
                "Résumé court pour la caisse POS et les tickets...",
                "جملة قصيرة كتبان ف الكيس وف التيكي..."
              )}
              className="rounded-xl text-xs resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="full-desc" className="text-xs font-semibold flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-slate-400" />
              {t("Description complète", "الوصف الكامل")}
            </Label>
            <Textarea
              id="full-desc"
              rows={3}
              value={description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              placeholder={t(
                "Description détaillée du produit (caractéristiques, contenu, avantages)...",
                "وصف مفصل للسلعة (المواصفات، المحتوى، المميزات)..."
              )}
              className="rounded-xl text-xs leading-relaxed resize-none"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
