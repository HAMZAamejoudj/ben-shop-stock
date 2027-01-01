"use client";

import * as React from "react";
import Link from "next/link";
import {
  Boxes,
  Check,
  ChevronRight,
  Coins,
  Cpu,
  Image as ImageIcon,
  Info,
  Loader2,
  Package,
  PlusCircle,
  Save,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";
import { ProductFormGeneral } from "./product-form-general";
import { ProductFormPricing } from "./product-form-pricing";
import { ProductFormInventory } from "./product-form-inventory";
import { ProductFormImages } from "./product-form-images";
import { ProductFormSpecs } from "./product-form-specs";
import { ProductFormPreview } from "./product-form-preview";
import { BoxOcrDialog } from "./box-ocr-dialog";
import { useProductForm, type ProductFormTab } from "./use-product-form";

interface ProductFormProps {
  initialProduct?: Product;
  isEdit?: boolean;
  /** Code scanned at the till or in the stockroom for an unknown article. */
  scannedBarcode?: string;
}

export function ProductForm({
  initialProduct,
  isEdit = false,
  scannedBarcode,
}: ProductFormProps) {
  const { t, isDarija } = useLocale();
  const f = useProductForm({ initialProduct, isEdit, scannedBarcode });
  const [ocrOpen, setOcrOpen] = React.useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = React.useState(false);

  const tabs: Array<{
    id: ProductFormTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    hasError: boolean;
  }> = [
    {
      id: "basic",
      label: t("Informations", "المعلومات الأساسية"),
      icon: Info,
      hasError: f.tabErrors.basic,
    },
    {
      id: "pricing",
      label: t("Prix", "الأثمنة"),
      icon: Coins,
      hasError: f.tabErrors.pricing,
    },
    {
      id: "inventory",
      label: t("Stock", "الستوك"),
      icon: Boxes,
      hasError: f.tabErrors.inventory,
    },
    {
      id: "images",
      label: t("Images", "الصور"),
      icon: ImageIcon,
      hasError: f.tabErrors.images,
    },
    {
      id: "specs",
      label: t("Spécifications", "المواصفات"),
      icon: Cpu,
      hasError: f.tabErrors.specs,
    },
  ];

  const handleCancelClick = () => {
    if (f.isDirty) {
      setCancelDialogOpen(true);
    } else {
      f.onCancel();
    }
  };

  return (
    <div dir={isDarija ? "rtl" : "ltr"} className="space-y-4 pb-20">
      {/* Compact Breadcrumb & Title Header */}
      <div className="flex flex-col gap-1">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"
        >
          <Link href="/products" className="hover:text-[#155DFC] transition-colors">
            {t("Produits", "السلع")}
          </Link>
          <ChevronRight className={cn("h-3.5 w-3.5", isDarija && "rotate-180")} />
          <span className="font-medium text-[#111B35] dark:text-slate-200">
            {isEdit
              ? t("Modifier le produit", "تعديل السلعة")
              : t("Ajouter un produit", "إضافة سلعة جديدة")}
          </span>
        </nav>

        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-blue-50 text-[#155DFC] flex items-center justify-center dark:bg-blue-950/60 dark:text-blue-400">
            <Package className="h-4.5 w-4.5" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111B35] dark:text-white">
            {isEdit
              ? t("Modifier le produit", "تعديل السلعة")
              : t("Ajouter un produit", "إضافة سلعة جديدة")}
          </h1>
          {isEdit && initialProduct?.sku && (
            <span
              dir="ltr"
              className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              {initialProduct.sku}
            </span>
          )}
        </div>
      </div>

      <BoxOcrDialog
        open={ocrOpen}
        onOpenChange={setOcrOpen}
        onApply={f.applyBoxOcr}
      />

      {/* Workspace Grid: 70% Main Form + 30% Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left / Main Workspace (~70%) */}
        <div className="lg:col-span-8 space-y-4 min-w-0">
          {/* 5 Horizontal Tabs */}
          <div
            role="tablist"
            aria-label={t("Sections du produit", "أقسام السلعة")}
            className="flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-[#E8EEF5] bg-white p-1.5 shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = f.activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => f.setActiveTab(tab.id)}
                  className={cn(
                    "relative inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors flex-1 min-w-fit outline-none focus-visible:ring-2 focus-visible:ring-[#155DFC]",
                    isActive
                      ? "bg-[#155DFC] text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100 hover:text-[#111B35] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.hasError && (
                    <span
                      aria-label={t("Erreur de validation", "خطأ ف التحقق")}
                      className={cn(
                        "h-2 w-2 rounded-full shrink-0",
                        isActive ? "bg-amber-300" : "bg-red-500"
                      )}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* All 5 Tab Panels kept mounted for instant switching & zero state loss */}
          <div role="tabpanel" className={f.activeTab === "basic" ? "block" : "hidden"}>
            <ProductFormGeneral
              productType={f.productType}
              onProductTypeChange={f.setProductType}
              name={f.name}
              onNameChange={f.setName}
              internalRef={f.internalRef}
              onInternalRefChange={f.setInternalRef}
              sku={f.sku}
              onSkuChange={f.setSku}
              onGenerateSku={f.handleGenerateSku}
              barcode={f.barcode}
              onBarcodeChange={f.setBarcode}
              onGenerateBarcode={f.handleGenerateBarcode}
              isLookingUpBarcode={f.isLookingUpBarcode}
              onLookupBarcode={f.lookupBarcode}
              scannedBarcode={scannedBarcode}
              cameraOpen={f.cameraOpen}
              onCameraOpenChange={f.setCameraOpen}
              onOpenOcr={() => setOcrOpen(true)}
              brand={f.brand}
              onBrandChange={f.setBrand}
              category={f.category}
              onCategoryChange={f.setCategory}
              subCategory={f.subCategory}
              onSubCategoryChange={f.setSubCategory}
              supplier={f.supplier}
              onSupplierChange={f.setSupplier}
              warranty={f.warranty}
              onWarrantyChange={f.setWarranty}
              availability={f.availability}
              onAvailabilityChange={f.setAvailability}
              status={f.status}
              onStatusChange={f.setStatus}
              isFeatured={f.isFeatured}
              onIsFeaturedChange={f.setIsFeatured}
              shortDescription={f.shortDescription}
              onShortDescriptionChange={f.setShortDescription}
              description={f.description}
              onDescriptionChange={f.setDescription}
              catalogCategories={f.catalogCategories}
              catalogBrands={f.catalogBrands}
              catalogSuppliers={f.catalogSuppliers}
              fieldErrors={f.fieldErrors}
            />
          </div>

          <div role="tabpanel" className={f.activeTab === "pricing" ? "block" : "hidden"}>
            <ProductFormPricing
              purchasePrice={f.purchasePrice}
              onPurchasePriceChange={f.setPurchasePrice}
              salePrice={f.salePrice}
              onSalePriceChange={f.setSalePrice}
              promotionalPrice={f.promotionalPrice}
              onPromotionalPriceChange={f.setPromotionalPrice}
              vatRate={f.vatRate}
              onVatRateChange={f.setVatRate}
              salePriceHT={f.salePriceHT}
              vatAmount={f.vatAmount}
              grossMarginDH={f.grossMarginDH}
              marginPercent={f.marginPercent}
              markupPercent={f.markupPercent}
              fieldErrors={f.fieldErrors}
            />
          </div>

          <div role="tabpanel" className={f.activeTab === "inventory" ? "block" : "hidden"}>
            <ProductFormInventory
              quantity={f.quantity}
              onQuantityChange={f.setQuantity}
              alertThreshold={f.alertThreshold}
              onAlertThresholdChange={f.setAlertThreshold}
              location={f.location}
              onLocationChange={f.setLocation}
              availability={f.availability}
              onAvailabilityChange={f.setAvailability}
              serialNumber={f.serialNumber}
              onSerialNumberChange={f.setSerialNumber}
              trackingMode={f.trackingMode}
              onTrackingModeChange={f.setTrackingMode}
              fieldErrors={f.fieldErrors}
            />
          </div>

          <div role="tabpanel" className={f.activeTab === "images" ? "block" : "hidden"}>
            <ProductFormImages
              images={f.images}
              mainImageIndex={f.mainImageIndex}
              isUploading={f.isUploadingImages}
              onMainImageIndexChange={f.setMainImageIndex}
              onImageUpload={f.handleImageUpload}
              onImageDrop={f.handleImageDrop}
              onCaptureImage={f.handleCaptureImage}
              onRemoveImage={f.handleRemoveImage}
            />
          </div>

          <div role="tabpanel" className={f.activeTab === "specs" ? "block" : "hidden"}>
            <ProductFormSpecs
              productType={f.productType}
              onProductTypeChange={f.setProductType}
              processor={f.processor}
              onProcessorChange={f.setProcessor}
              ram={f.ram}
              onRamChange={f.setRam}
              storage={f.storage}
              onStorageChange={f.setStorage}
              gpu={f.gpu}
              onGpuChange={f.setGpu}
              screenSize={f.screenSize}
              onScreenSizeChange={f.setScreenSize}
              resolution={f.resolution}
              onResolutionChange={f.setResolution}
              os={f.os}
              onOsChange={f.setOs}
              condition={f.condition}
              onConditionChange={f.setCondition}
              color={f.color}
              onColorChange={f.setColor}
              batteryHealth={f.batteryHealth}
              onBatteryHealthChange={f.setBatteryHealth}
              compatibility={f.compatibility}
              onCompatibilityChange={f.setCompatibility}
              connectivity={f.connectivity}
              onConnectivityChange={f.setConnectivity}
            />
          </div>
        </div>

        {/* Right / Live Product Preview (~30%) */}
        <ProductFormPreview
          name={f.name}
          brand={f.brand}
          category={f.category}
          subCategory={f.subCategory}
          sku={f.sku}
          barcode={f.barcode}
          images={f.images}
          mainImageIndex={f.mainImageIndex}
          isFeatured={f.isFeatured}
          availability={f.availability}
          purchasePrice={f.purchasePrice}
          salePrice={f.salePrice}
          promotionalPrice={f.promotionalPrice}
          grossMarginDH={f.grossMarginDH}
          marginPercent={f.marginPercent}
          quantity={f.quantity}
          alertThreshold={f.alertThreshold}
          warranty={f.warranty}
          checklist={f.checklist}
          isFormReady={f.isFormReady}
          onGoToImages={() => f.setActiveTab("images")}
        />
      </div>

      {/* Persistent Sticky Bottom Action Bar */}
      <div className="sticky bottom-3 z-30 mt-4 rounded-2xl border border-[#E8EEF5] bg-white/95 backdrop-blur-md px-4 py-3 shadow-lg dark:border-[#1A2E54] dark:bg-[#0B1528]/95">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={handleCancelClick}
            disabled={f.isSubmitting}
            className="h-10 rounded-xl px-4 text-xs font-semibold gap-1.5 border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
          >
            <X className="h-4 w-4" />
            {t("Annuler", "إلغاء")}
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => f.handleSubmit(true, false)}
              disabled={f.isSubmitting || f.isUploadingImages}
              className="h-10 rounded-xl px-4 text-xs font-semibold gap-1.5 border-slate-200 dark:border-slate-700"
            >
              <Save className="h-3.5 w-3.5 text-slate-500" />
              {t("Enregistrer comme brouillon", "حفظ كمسودة")}
            </Button>

            {!isEdit && (
              <Button
                type="button"
                variant="outline"
                onClick={() => f.handleSubmit(false, true)}
                disabled={f.isSubmitting || f.isUploadingImages}
                className="h-10 rounded-xl px-4 text-xs font-semibold gap-1.5 border-blue-200 bg-blue-50/50 text-[#155DFC] hover:bg-blue-100/70 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-400"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                {t("Enregistrer et ajouter un autre", "حفظ وزيد سلعة أخرى")}
              </Button>
            )}

            <Button
              type="button"
              onClick={() => f.handleSubmit(false, false)}
              disabled={f.isSubmitting || f.isUploadingImages}
              className="h-10 rounded-xl bg-[#155DFC] hover:bg-[#1249CC] px-5 text-xs font-semibold text-white shadow-sm gap-1.5"
            >
              {f.isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              {isEdit
                ? t("Enregistrer les modifications", "حفظ التعديلات")
                : t("Enregistrer le produit", "حفظ السلعة")}
            </Button>
          </div>
        </div>
      </div>

      {/* Unsaved Changes Confirmation Dialog */}
      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("Quitter sans enregistrer ?", "واش متأكد بغيتي تخرج بلا ما تسجل؟")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                "Vous avez des modifications non enregistrées. Si vous quittez maintenant, elles seront perdues.",
                "عندك معلومات ما زال ما تسجلاتش. إلا خرجتي دابا غادي يضيعو."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t("Continuer l'édition", "كمل التعديل")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={f.onCancel}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {t("Quitter", "خرج بلا حفظ")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
