"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useLocale } from "@/lib/i18n";
import { useProductsStore } from "@/stores/products-store";
import type { Product, ProductType, ProductStatus, ItemCondition } from "@/types/product";
import { PRODUCT_TYPE_DEFAULTS as TYPE_DEFAULTS } from "./product-type-defaults";
import type { ParsedBoxInfo } from "@/lib/box-ocr-parser";
import {
  uploadProductImage,
  formatBytes,
} from "@/lib/data/product-images";

interface UseProductFormArgs {
  initialProduct?: Product;
  isEdit: boolean;
  scannedBarcode?: string;
}

export function useProductForm({
  initialProduct,
  isEdit,
  scannedBarcode,
}: UseProductFormArgs) {
  const { t } = useLocale();
  const router = useRouter();
  const { addProduct, updateProduct, products } = useProductsStore();

  const initialType: ProductType = initialProduct?.type || "laptop";
  const [productType, setProductTypeState] = React.useState<ProductType>(initialType);

  // General Info
  const [name, setName] = React.useState(initialProduct?.name || "");
  const [internalRef, setInternalRef] = React.useState(
    initialProduct?.internalReference || ""
  );
  const [sku, setSku] = React.useState(initialProduct?.sku || "");
  const [barcode, setBarcode] = React.useState(
    initialProduct?.barcode || scannedBarcode || ""
  );
  const [cameraOpen, setCameraOpen] = React.useState(false);
  const [brand, setBrand] = React.useState(
    initialProduct?.brand || TYPE_DEFAULTS[initialType].brand
  );
  const [category, setCategory] = React.useState(
    initialProduct?.category || TYPE_DEFAULTS[initialType].category
  );
  const [subCategory, setSubCategory] = React.useState(
    initialProduct?.subCategory || TYPE_DEFAULTS[initialType].subCategory
  );
  const [status, setStatus] = React.useState<ProductStatus>(
    initialProduct?.status || "active"
  );
  const [isFeatured, setIsFeatured] = React.useState(
    initialProduct?.isFeatured || false
  );

  // Pricing
  const [purchasePrice, setPurchasePrice] = React.useState<number>(
    initialProduct?.purchasePrice ?? 0
  );
  const [salePrice, setSalePrice] = React.useState<number>(
    initialProduct?.salePrice ?? 0
  );
  const [promotionalPrice, setPromotionalPrice] = React.useState<number | undefined>(
    initialProduct?.promotionalPrice
  );
  const [vatRate, setVatRate] = React.useState<number>(
    initialProduct?.vatRate ?? 0
  );
  const [availability, setAvailability] = React.useState<"in_stock" | "on_order">(
    initialProduct?.availability || "in_stock"
  );
  const [warranty, setWarranty] = React.useState(
    initialProduct?.warranty || "12 mois"
  );
  const [supplier, setSupplier] = React.useState(
    initialProduct?.supplier || "Lenovo Maroc"
  );

  // Stock & Logistics
  const [quantity, setQuantity] = React.useState<number>(
    initialProduct?.quantity !== undefined ? initialProduct.quantity : 10
  );
  const [alertThreshold, setAlertThreshold] = React.useState<number>(
    initialProduct?.alertThreshold !== undefined ? initialProduct.alertThreshold : 3
  );
  const [location, setLocation] = React.useState(
    initialProduct?.location ||
      t("Magasin Principal - Rayon PC-02", "المحل الكبير - رايون PC-02")
  );
  const [serialNumber, setSerialNumber] = React.useState(
    initialProduct?.serialNumber || ""
  );
  const [trackingMode, setTrackingMode] = React.useState<"quantity" | "serial">(
    initialProduct?.trackingMode || TYPE_DEFAULTS[initialType].trackingMode
  );

  const setProductType = (nextType: ProductType) => {
    setProductTypeState(nextType);
    if (!isEdit) {
      const defaults = TYPE_DEFAULTS[nextType];
      setCategory(defaults.category);
      setSubCategory(defaults.subCategory);
      setBrand(defaults.brand);
      setTrackingMode(defaults.trackingMode);
    }
  };

  // Media
  const [images, setImages] = React.useState<string[]>(
    initialProduct?.images && initialProduct.images.length > 0
      ? initialProduct.images
      : []
  );
  const [mainImageIndex, setMainImageIndex] = React.useState<number>(
    initialProduct?.mainImageIndex || 0
  );

  // Description & Specs
  const [shortDescription, setShortDescription] = React.useState(
    initialProduct?.shortDescription || ""
  );
  const [description, setDescription] = React.useState(
    initialProduct?.description || ""
  );
  const [processor, setProcessor] = React.useState(
    initialProduct?.specs?.processor || ""
  );
  const [ram, setRam] = React.useState(
    initialProduct?.specs?.ram || ""
  );
  const [storage, setStorage] = React.useState(
    initialProduct?.specs?.storage || ""
  );
  const [gpu, setGpu] = React.useState(
    initialProduct?.specs?.gpu || ""
  );
  const [screenSize, setScreenSize] = React.useState(
    initialProduct?.specs?.screenSize || ""
  );
  const [resolution, setResolution] = React.useState(
    initialProduct?.specs?.resolution || ""
  );
  const [os, setOs] = React.useState(initialProduct?.specs?.os || "");
  const [condition, setCondition] = React.useState<ItemCondition>(
    initialProduct?.specs?.condition || "Neuf"
  );
  const [color, setColor] = React.useState(initialProduct?.specs?.color || "");
  const [batteryHealth, setBatteryHealth] = React.useState(
    initialProduct?.specs?.batteryHealth || 100
  );
  const [compatibility, setCompatibility] = React.useState(
    initialProduct?.specs?.compatibility || ""
  );
  const [connectivity, setConnectivity] = React.useState(
    initialProduct?.specs?.connectivity || ""
  );

  // Calculated Margin
  const effectiveSalePrice =
    promotionalPrice && promotionalPrice > 0 ? promotionalPrice : salePrice;
  const salePriceHT = effectiveSalePrice / (1 + vatRate / 100);
  const grossMarginDH = salePriceHT - purchasePrice;
  const marginPercent = salePriceHT > 0 ? (grossMarginDH / salePriceHT) * 100 : 0;

  const handleGenerateBarcode = () => {
    const generated = `${Math.floor(100000000000 + Math.random() * 900000000000)}`;
    setBarcode(generated);
    toast.success(
      t(
        "Code-barres interne Code 128 généré avec succès.",
        "صاوبنا ليك كود بار جديد خاص بالمحل."
      )
    );
  };

  const handleGenerateSku = () => {
    const prefix = productType.toUpperCase().slice(0, 3);
    const brandPrefix = brand.toUpperCase().slice(0, 3);
    const random = Math.floor(100 + Math.random() * 900);
    const newSku = `${prefix}-${brandPrefix}-${random}`;
    setSku(newSku);
    if (!internalRef) setInternalRef(`${brandPrefix}-${random}`);
  };

  const applyBoxOcr = (info: ParsedBoxInfo) => {
    if (info.type) {
      setProductTypeState(info.type);
      const defaults = TYPE_DEFAULTS[info.type];
      setCategory(defaults.category);
      setSubCategory(defaults.subCategory);
      if (!info.brand) setBrand(defaults.brand);
    }
    if (info.brand) setBrand(info.brand);
    if (info.name) setName(info.name);
    if (info.barcode) setBarcode(info.barcode);
    if (info.serialNumber) setSerialNumber(info.serialNumber);
    if (info.specs.processor) setProcessor(info.specs.processor);
    if (info.specs.ram) setRam(info.specs.ram);
    if (info.specs.storage) setStorage(info.specs.storage);
    if (info.specs.gpu) setGpu(info.specs.gpu);
    if (info.specs.screenSize) setScreenSize(info.specs.screenSize);
    if (info.specs.resolution) setResolution(info.specs.resolution);
    if (info.specs.os) setOs(info.specs.os);
    if (info.specs.color) setColor(info.specs.color);
    if (info.specs.connectivity) setConnectivity(info.specs.connectivity);
    toast.success(
      t(
        "Informations extraites ! Il ne reste plus qu'à saisir le prix.",
        "عمّرنا المعلومات من الكارطونة! بقى ليك غير تدخل الثمن."
      )
    );
  };

  /**
   * كنضغطو التصويرة ف البراوزر ومن بعد كنطلعوها لسوبابيز، وكنحتافظو
   * غير بالرابط. التصويرة ديال التليفون كتجي ب 2 ولا 4 ميݣا وكتخرج
   * تحت 100 كيلو — بلا هادشي، الباز المجانية كتعمر ف شي 100 سلعة.
   */
  const addImageFiles = async (files: Blob[], labels: string[]) => {
    setIsUploadingImages(true);
    let saved = 0;
    let before = 0;
    let after = 0;

    for (let i = 0; i < files.length; i++) {
      try {
        const uploaded = await uploadProductImage(files[i]);
        setImages((prev) => [...prev, uploaded.url]);
        saved += 1;
        before += uploaded.originalBytes;
        after += uploaded.storedBytes;
      } catch (error) {
        console.error("image upload failed", error);
        toast.error(
          t(
            `${labels[i]} n'a pas pu être envoyée.`,
            `${labels[i]} ما قدراتش تطلع. عاود جرّب.`
          )
        );
      }
    }

    setIsUploadingImages(false);

    if (saved > 0) {
      toast.success(
        t(
          `${saved} image(s) envoyée(s) — ${formatBytes(before)} compressés en ${formatBytes(after)}.`,
          `طلعات ${saved} ديال التصاور — من ${formatBytes(before)} ل ${formatBytes(after)}.`
        )
      );
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    // كنفرّغو الإنبوت باش يقدر يعاود يختار نفس التصويرة.
    e.target.value = "";
    if (picked.length === 0) return;

    const tooBig = picked.filter((f) => f.size > 25 * 1024 * 1024);
    tooBig.forEach((f) =>
      toast.error(
        t(
          `Le fichier ${f.name} dépasse 25 Mo.`,
          `التصويرة ${f.name} كبيرة بزاف — الحد هو 25 Mo.`
        )
      )
    );

    const ok = picked.filter((f) => f.size <= 25 * 1024 * 1024);
    if (ok.length > 0) void addImageFiles(ok, ok.map((f) => f.name));
  };

  const [isUploadingImages, setIsUploadingImages] = React.useState(false);

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    if (mainImageIndex === index) {
      setMainImageIndex(0);
    } else if (mainImageIndex > index) {
      setMainImageIndex((prev) => prev - 1);
    }
  };

  const handleCaptureImage = (blob: Blob) => {
    void addImageFiles([blob], [t("La photo", "التصويرة")]);
  };

  const checklist = {
    generalInfo: Boolean(name && sku && category),
    pricing: Boolean(salePrice > 0 && purchasePrice > 0),
    stock: Boolean(quantity >= 0 && alertThreshold >= 0),
    images: images.length > 0,
    description: Boolean(shortDescription || description),
    technicalSpecs: Boolean(
      (productType === "laptop" && processor) ||
        (productType === "smartphone" && color) ||
        (productType === "accessory" && connectivity) ||
        true
    ),
  };

  const isFormReady = Object.values(checklist).every(Boolean);

  const handleSubmit = (asDraft = false) => {
    if (!name.trim()) {
      toast.error(t("Veuillez saisir le nom du produit.", "كتب سمية السلعة عافاك."));
      return;
    }
    if (!sku.trim()) {
      toast.error(t("Veuillez renseigner le SKU.", "كتب الكود ديال السلعة (SKU) عافاك."));
      return;
    }

    const existing = products.find((p) => p.sku === sku && p.id !== initialProduct?.id);
    if (existing) {
      toast.error(
        t(
          `Le SKU "${sku}" existe déjà pour le produit "${existing.name}".`,
          `الكود "${sku}" ديجا مستعمل ف "${existing.name}" — بدّلو.`
        )
      );
      return;
    }

    const productPayload = {
      name,
      type: productType,
      internalReference: internalRef || sku,
      sku,
      barcode: barcode || sku,
      brand,
      category,
      subCategory,
      shortDescription,
      description,
      status: asDraft ? ("draft" as const) : status,
      isFeatured,
      purchasePrice,
      salePrice,
      promotionalPrice:
        promotionalPrice && promotionalPrice > 0 && promotionalPrice < salePrice
          ? promotionalPrice
          : undefined,
      vatRate,
      availability,
      warranty,
      supplier,
      quantity,
      alertThreshold,
      location,
      serialNumber,
      trackingMode,
      images,
      mainImageIndex,
      specs: {
        processor,
        ram,
        storage,
        gpu,
        screenSize,
        resolution,
        os,
        condition,
        color,
        batteryHealth,
        compatibility,
        connectivity,
      },
    };

    if (isEdit && initialProduct) {
      updateProduct(initialProduct.id, productPayload);
      toast.success(
        t("Produit mis à jour.", "تبدلات السلعة."),
        {
          description: t(
            "Enregistré dans votre base de données.",
            "تسجّلات ف الباز دوني — غادي تلقاها حتى من كايسة أخرى."
          ),
        }
      );
      router.push(`/products/${initialProduct.id}`);
    } else {
      const created = addProduct(productPayload);
      toast.success(
        t("Produit créé et ajouté au catalogue (Session Démo).", "تزادت السلعة ف الكاطالوݣ."),
        {
          description: t(
            "Disponible immédiatement à la caisse.",
            "دابا كتقدر تبيعها ف الكيس، وتسجّلات ف الباز دوني."
          ),
        }
      );
      router.push(`/products/${created.id}`);
    }
  };

  return {
    productType, setProductType,
    name, setName,
    internalRef, setInternalRef,
    sku, setSku,
    barcode, setBarcode,
    cameraOpen, setCameraOpen,
    brand, setBrand,
    category, setCategory,
    subCategory, setSubCategory,
    status, setStatus,
    isFeatured, setIsFeatured,
    purchasePrice, setPurchasePrice,
    salePrice, setSalePrice,
    promotionalPrice, setPromotionalPrice,
    vatRate, setVatRate,
    availability, setAvailability,
    warranty, setWarranty,
    supplier, setSupplier,
    quantity, setQuantity,
    alertThreshold, setAlertThreshold,
    location, setLocation,
    serialNumber, setSerialNumber,
    trackingMode, setTrackingMode,
    images, mainImageIndex, setMainImageIndex,
    shortDescription, setShortDescription,
    description, setDescription,
    processor, setProcessor,
    ram, setRam,
    storage, setStorage,
    gpu, setGpu,
    screenSize, setScreenSize,
    resolution, setResolution,
    os, setOs,
    condition, setCondition,
    color, setColor,
    batteryHealth, setBatteryHealth,
    compatibility, setCompatibility,
    connectivity, setConnectivity,
    salePriceHT, grossMarginDH, marginPercent,
    handleGenerateBarcode,
    handleGenerateSku,
    applyBoxOcr,
    handleImageUpload,
    handleCaptureImage,
    isUploadingImages,
    handleRemoveImage,
    checklist,
    isFormReady,
    handleSubmit,
    onCancel: () => router.push("/products"),
  };
}
