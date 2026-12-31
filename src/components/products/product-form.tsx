"use client";

import * as React from "react";
import Link from "next/link";
import {
  Laptop,
  Smartphone,
  Tablet,
  Gamepad2,
  Headphones,
  Cpu,
  Bike,
  ArrowLeft,
  Package,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Product, ProductType } from "@/types/product";
import { ProductFormGeneral } from "./product-form-general";
import { ProductFormPricing } from "./product-form-pricing";
import { ProductFormStockMedia } from "./product-form-stock-media";
import { ProductFormSpecs } from "./product-form-specs";
import { ProductFormPreview } from "./product-form-preview";
import { BoxOcrDialog } from "./box-ocr-dialog";
import { useProductForm } from "./use-product-form";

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
  const { t } = useLocale();
  const f = useProductForm({ initialProduct, isEdit, scannedBarcode });
  const [ocrOpen, setOcrOpen] = React.useState(false);

  const productTypeOptions: Array<{
    id: ProductType;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "laptop", label: t("Ordinateur (PC / Portable)", "بيسي / بورطابل"), icon: Laptop },
    { id: "smartphone", label: t("Smartphone", "تيليفون"), icon: Smartphone },
    { id: "tablet", label: t("Tablette", "طابليط"), icon: Tablet },
    { id: "console", label: t("Console", "كونسول ديال اللعب"), icon: Gamepad2 },
    { id: "accessory", label: t("Accessoire", "أكسيسوار"), icon: Headphones },
    { id: "component", label: t("Composant PC", "قطعة ديال بيسي"), icon: Cpu },
    { id: "scooter", label: t("Trottinette", "تروتينيت"), icon: Bike },
    { id: "other", label: t("Autre", "حاجة أخرى"), icon: Package },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-[#155DFC] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t("Retour au catalogue", "رجع للسلعة")}
            </Link>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111B35] dark:text-white">
            {isEdit ? t("Modifier le produit", "بدّل ف السلعة") : t("Ajouter un produit", "زيد سلعة جديدة")}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400">
            {isEdit
              ? t(
                  `Modification de la référence ${initialProduct?.sku}`,
                  `كتبدل ف السلعة رقم ${initialProduct?.sku}`
                )
              : t(
                  "Créez un nouveau produit dans le catalogue de Ben Alla Info (benallainfo.ma).",
                  "عمّر المعلومات ديال السلعة باش تزيدها للمحل. اللي فيه ⭐ واجب، الباقي اختياري."
                )}
          </p>
        </div>

        <Button
          type="button"
          onClick={() => setOcrOpen(true)}
          className="h-11 shrink-0 gap-2 rounded-xl bg-[#155DFC] px-4 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-[#1249CC]"
        >
          <Sparkles className="h-4 w-4" />
          {t("Scanner la boîte (OCR)", "سكاني الكارطونة (OCR)")}
        </Button>
      </div>

      <BoxOcrDialog
        open={ocrOpen}
        onOpenChange={setOcrOpen}
        onApply={f.applyBoxOcr}
      />

      {/* Top Type Selector */}
      <Card className="rounded-2xl border-[#E8EEF5] bg-white p-4 shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <span className="text-xs font-bold text-slate-700 whitespace-nowrap dark:text-slate-300">
            {t("Type de produit :", "أشنو هي هاد السلعة؟")}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {productTypeOptions.map((opt) => {
              const Icon = opt.icon;
              const isSelected = f.productType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => f.setProductType(opt.id)}
                  className={cn(
                    "inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap outline-none",
                    isSelected
                      ? "bg-[#155DFC] text-white shadow-sm shadow-blue-500/25"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Two Column Layout: Main Form (Left) & Live Sticky Preview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <ProductFormGeneral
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
            scannedBarcode={scannedBarcode}
            cameraOpen={f.cameraOpen}
            onCameraOpenChange={f.setCameraOpen}
            brand={f.brand}
            onBrandChange={f.setBrand}
            category={f.category}
            onCategoryChange={f.setCategory}
            subCategory={f.subCategory}
            onSubCategoryChange={f.setSubCategory}
            status={f.status}
            onStatusChange={f.setStatus}
            isFeatured={f.isFeatured}
            onIsFeaturedChange={f.setIsFeatured}
          />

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
            grossMarginDH={f.grossMarginDH}
            marginPercent={f.marginPercent}
            availability={f.availability}
            onAvailabilityChange={f.setAvailability}
            warranty={f.warranty}
            onWarrantyChange={f.setWarranty}
            supplier={f.supplier}
            onSupplierChange={f.setSupplier}
          />

          <ProductFormStockMedia
            quantity={f.quantity}
            onQuantityChange={f.setQuantity}
            alertThreshold={f.alertThreshold}
            onAlertThresholdChange={f.setAlertThreshold}
            location={f.location}
            onLocationChange={f.setLocation}
            serialNumber={f.serialNumber}
            onSerialNumberChange={f.setSerialNumber}
            trackingMode={f.trackingMode}
            onTrackingModeChange={f.setTrackingMode}
            images={f.images}
            mainImageIndex={f.mainImageIndex}
            onMainImageIndexChange={f.setMainImageIndex}
            onImageUpload={f.handleImageUpload}
            onCaptureImage={f.handleCaptureImage}
            onRemoveImage={f.handleRemoveImage}
          />

          <ProductFormSpecs
            productType={f.productType}
            shortDescription={f.shortDescription}
            onShortDescriptionChange={f.setShortDescription}
            description={f.description}
            onDescriptionChange={f.setDescription}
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

        <ProductFormPreview
          name={f.name}
          brand={f.brand}
          category={f.category}
          subCategory={f.subCategory}
          images={f.images}
          mainImageIndex={f.mainImageIndex}
          isFeatured={f.isFeatured}
          salePrice={f.salePrice}
          promotionalPrice={f.promotionalPrice}
          quantity={f.quantity}
          warranty={f.warranty}
          checklist={f.checklist}
          isFormReady={f.isFormReady}
          isEdit={isEdit}
          onSubmit={f.handleSubmit}
          onCancel={f.onCancel}
        />
      </div>
    </div>
  );
}
