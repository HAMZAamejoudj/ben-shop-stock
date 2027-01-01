"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useLocale } from "@/lib/i18n";
import { useProductsStore } from "@/stores/products-store";
import { useCatalogStore } from "@/stores/catalog-store";
import type { Product, ProductType, ProductStatus, ItemCondition } from "@/types/product";
import { PRODUCT_TYPE_DEFAULTS as TYPE_DEFAULTS } from "./product-type-defaults";
import type { ParsedBoxInfo } from "@/lib/box-ocr-parser";
import { uploadProductImage, formatBytes } from "@/lib/data/product-images";
import { roundCurrency } from "@/lib/pricing";

export type ProductFormTab = "basic" | "pricing" | "inventory" | "images" | "specs";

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
  const { categories, brands, suppliers } = useCatalogStore();

  const initialType: ProductType = initialProduct?.type || "laptop";
  const [activeTab, setActiveTab] = React.useState<ProductFormTab>("basic");
  const [productType, setProductTypeState] = React.useState<ProductType>(initialType);
  const [isDirty, setIsDirty] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isLookingUpBarcode, setIsLookingUpBarcode] = React.useState(false);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  // Helper to mark form dirty and clear specific field error on change
  const markDirty = React.useCallback((fieldKey?: string) => {
    setIsDirty(true);
    if (fieldKey) {
      setFieldErrors((prev) => {
        if (!prev[fieldKey]) return prev;
        const next = { ...prev };
        delete next[fieldKey];
        return next;
      });
    }
  }, []);

  // General Info (Tab 01)
  const [name, setNameState] = React.useState(initialProduct?.name || "");
  const [internalRef, setInternalRefState] = React.useState(
    initialProduct?.internalReference || ""
  );
  const [sku, setSkuState] = React.useState(initialProduct?.sku || "");
  const [barcode, setBarcodeState] = React.useState(
    initialProduct?.barcode || scannedBarcode || ""
  );
  const [cameraOpen, setCameraOpen] = React.useState(false);
  const nameRef = React.useRef(name);
  nameRef.current = name;
  const lastLookedUpRef = React.useRef<string>("");

  const lookupBarcode = React.useCallback(
    async (rawCode: string, opts?: { silent?: boolean }) => {
      const clean = rawCode.trim();
      if (!/^[A-Za-z0-9\-_]{6,32}$/.test(clean)) return;
      if (lastLookedUpRef.current === clean && opts?.silent) return;
      lastLookedUpRef.current = clean;

      setIsLookingUpBarcode(true);
      try {
        const res = await fetch(`/api/barcode-lookup?code=${encodeURIComponent(clean)}`);
        if (!res.ok) return;
        const data = (await res.json()) as {
          found?: boolean;
          name?: string;
          brand?: string;
          productType?: ProductType;
          subCategory?: string;
          source?: string;
        };
        if (data.found && data.name) {
          if (!nameRef.current.trim()) {
            setNameState(data.name);
            markDirty("name");
          }
          if (data.productType) {
            const defaults = TYPE_DEFAULTS[data.productType];
            setProductTypeState(data.productType);
            setCategoryState(defaults.category);
            setSubCategoryState(data.subCategory || defaults.subCategory);
            setTrackingModeState(defaults.trackingMode);
            if (!data.brand) setBrandState(defaults.brand);
            markDirty("category");
          } else if (data.subCategory) {
            setSubCategoryState(data.subCategory);
          }
          if (data.brand) {
            setBrandState(data.brand);
            markDirty("brand");
          }
          toast.success(
            t(`Produit trouvé : ${data.name}`, `لقينا السلعة: ${data.name}`)
          );
        } else if (!opts?.silent) {
          toast.info(
            t(
              "Nom introuvable en ligne, saisissez-le manuellement.",
              "ما لقيناش السمية فالإنترنت، كتبها بيدك."
            )
          );
        }
      } catch {
        // Ignore network errors during optional auto-lookup
      } finally {
        setIsLookingUpBarcode(false);
      }
    },
    [markDirty, t]
  );

  // Sync ?barcode=... even if already on /products/new, and auto-lookup product name
  React.useEffect(() => {
    if (!scannedBarcode || isEdit) return;
    setBarcodeState(scannedBarcode);
    void lookupBarcode(scannedBarcode, { silent: true });
  }, [scannedBarcode, isEdit, lookupBarcode]);
  const [brand, setBrandState] = React.useState(
    initialProduct?.brand || (isEdit ? "" : TYPE_DEFAULTS[initialType].brand)
  );
  const [category, setCategoryState] = React.useState(
    initialProduct?.category || (isEdit ? "" : TYPE_DEFAULTS[initialType].category)
  );
  const [subCategory, setSubCategoryState] = React.useState(
    initialProduct?.subCategory || (isEdit ? "" : TYPE_DEFAULTS[initialType].subCategory)
  );
  const [status, setStatusState] = React.useState<ProductStatus>(
    initialProduct?.status || "active"
  );
  const [isFeatured, setIsFeaturedState] = React.useState(
    initialProduct?.isFeatured || false
  );
  const [availability, setAvailabilityState] = React.useState<"in_stock" | "on_order">(
    initialProduct?.availability || "in_stock"
  );
  const [warranty, setWarrantyState] = React.useState(
    initialProduct?.warranty || "12 mois"
  );
  const [supplier, setSupplierState] = React.useState(
    initialProduct?.supplier || (isEdit ? "" : "Lenovo Maroc")
  );
  const [shortDescription, setShortDescriptionState] = React.useState(
    initialProduct?.shortDescription || ""
  );
  const [description, setDescriptionState] = React.useState(
    initialProduct?.description || ""
  );

  // Pricing (Tab 02)
  const [purchasePrice, setPurchasePriceState] = React.useState<number>(
    initialProduct?.purchasePrice ?? 0
  );
  const [salePrice, setSalePriceState] = React.useState<number>(
    initialProduct?.salePrice ?? 0
  );
  const [promotionalPrice, setPromotionalPriceState] = React.useState<number | undefined>(
    initialProduct?.promotionalPrice
  );
  const [vatRate, setVatRateState] = React.useState<number>(
    initialProduct?.vatRate ?? 0
  );

  // Inventory (Tab 03)
  const [quantity, setQuantityState] = React.useState<number>(
    initialProduct?.quantity !== undefined ? initialProduct.quantity : 10
  );
  const [alertThreshold, setAlertThresholdState] = React.useState<number>(
    initialProduct?.alertThreshold !== undefined ? initialProduct.alertThreshold : 3
  );
  const [location, setLocationState] = React.useState(
    initialProduct?.location ||
      t("Magasin Principal - Rayon PC-02", "المحل الكبير - رايون PC-02")
  );
  const [serialNumber, setSerialNumberState] = React.useState(
    initialProduct?.serialNumber || ""
  );
  const [trackingMode, setTrackingModeState] = React.useState<"quantity" | "serial">(
    initialProduct?.trackingMode || TYPE_DEFAULTS[initialType].trackingMode
  );

  // Media (Tab 04)
  const [images, setImages] = React.useState<string[]>(
    initialProduct?.images && initialProduct.images.length > 0
      ? initialProduct.images
      : []
  );
  const [mainImageIndex, setMainImageIndexState] = React.useState<number>(
    initialProduct?.mainImageIndex || 0
  );
  const [isUploadingImages, setIsUploadingImages] = React.useState(false);

  // Technical Specs (Tab 05)
  const [processor, setProcessorState] = React.useState(
    initialProduct?.specs?.processor || ""
  );
  const [ram, setRamState] = React.useState(initialProduct?.specs?.ram || "");
  const [storage, setStorageState] = React.useState(
    initialProduct?.specs?.storage || ""
  );
  const [gpu, setGpuState] = React.useState(initialProduct?.specs?.gpu || "");
  const [screenSize, setScreenSizeState] = React.useState(
    initialProduct?.specs?.screenSize || ""
  );
  const [resolution, setResolutionState] = React.useState(
    initialProduct?.specs?.resolution || ""
  );
  const [os, setOsState] = React.useState(initialProduct?.specs?.os || "");
  const [condition, setConditionState] = React.useState<ItemCondition>(
    initialProduct?.specs?.condition || "Neuf"
  );
  const [color, setColorState] = React.useState(initialProduct?.specs?.color || "");
  const [batteryHealth, setBatteryHealthState] = React.useState(
    initialProduct?.specs?.batteryHealth || 100
  );
  const [compatibility, setCompatibilityState] = React.useState(
    initialProduct?.specs?.compatibility || ""
  );
  const [connectivity, setConnectivityState] = React.useState(
    initialProduct?.specs?.connectivity || ""
  );

  // Tracked setters
  const setName = React.useCallback((v: string) => { setNameState(v); markDirty("name"); }, [markDirty]);
  const setInternalRef = React.useCallback((v: string) => { setInternalRefState(v); markDirty(); }, [markDirty]);
  const setSku = React.useCallback((v: string) => { setSkuState(v); markDirty("sku"); }, [markDirty]);
  const setBarcode = React.useCallback((v: string) => { setBarcodeState(v); markDirty("barcode"); }, [markDirty]);
  const setBrand = React.useCallback((v: string) => { setBrandState(v); markDirty(); }, [markDirty]);
  const setCategory = React.useCallback((v: string) => { setCategoryState(v); markDirty("category"); }, [markDirty]);
  const setSubCategory = React.useCallback((v: string) => { setSubCategoryState(v); markDirty(); }, [markDirty]);
  const setStatus = React.useCallback((v: ProductStatus) => { setStatusState(v); markDirty(); }, [markDirty]);
  const setIsFeatured = React.useCallback((v: boolean) => { setIsFeaturedState(v); markDirty(); }, [markDirty]);
  const setAvailability = React.useCallback((v: "in_stock" | "on_order") => { setAvailabilityState(v); markDirty(); }, [markDirty]);
  const setWarranty = React.useCallback((v: string) => { setWarrantyState(v); markDirty(); }, [markDirty]);
  const setSupplier = React.useCallback((v: string) => { setSupplierState(v); markDirty(); }, [markDirty]);
  const setShortDescription = React.useCallback((v: string) => { setShortDescriptionState(v); markDirty(); }, [markDirty]);
  const setDescription = React.useCallback((v: string) => { setDescriptionState(v); markDirty(); }, [markDirty]);

  const setPurchasePrice = React.useCallback((v: number) => { setPurchasePriceState(v); markDirty("purchasePrice"); }, [markDirty]);
  const setSalePrice = React.useCallback((v: number) => { setSalePriceState(v); markDirty("salePrice"); }, [markDirty]);
  const setPromotionalPrice = React.useCallback((v: number | undefined) => { setPromotionalPriceState(v); markDirty("promotionalPrice"); }, [markDirty]);
  const setVatRate = React.useCallback((v: number) => { setVatRateState(v); markDirty(); }, [markDirty]);

  const setQuantity = React.useCallback((v: number) => { setQuantityState(v); markDirty("quantity"); }, [markDirty]);
  const setAlertThreshold = React.useCallback((v: number) => { setAlertThresholdState(v); markDirty("alertThreshold"); }, [markDirty]);
  const setLocation = React.useCallback((v: string) => { setLocationState(v); markDirty(); }, [markDirty]);
  const setSerialNumber = React.useCallback((v: string) => { setSerialNumberState(v); markDirty(); }, [markDirty]);
  const setTrackingMode = React.useCallback((v: "quantity" | "serial") => { setTrackingModeState(v); markDirty(); }, [markDirty]);

  const setMainImageIndex = React.useCallback((v: number) => { setMainImageIndexState(v); markDirty(); }, [markDirty]);

  const setProcessor = React.useCallback((v: string) => { setProcessorState(v); markDirty(); }, [markDirty]);
  const setRam = React.useCallback((v: string) => { setRamState(v); markDirty(); }, [markDirty]);
  const setStorage = React.useCallback((v: string) => { setStorageState(v); markDirty(); }, [markDirty]);
  const setGpu = React.useCallback((v: string) => { setGpuState(v); markDirty(); }, [markDirty]);
  const setScreenSize = React.useCallback((v: string) => { setScreenSizeState(v); markDirty(); }, [markDirty]);
  const setResolution = React.useCallback((v: string) => { setResolutionState(v); markDirty(); }, [markDirty]);
  const setOs = React.useCallback((v: string) => { setOsState(v); markDirty(); }, [markDirty]);
  const setCondition = React.useCallback((v: ItemCondition) => { setConditionState(v); markDirty(); }, [markDirty]);
  const setColor = React.useCallback((v: string) => { setColorState(v); markDirty(); }, [markDirty]);
  const setBatteryHealth = React.useCallback((v: number) => { setBatteryHealthState(v); markDirty(); }, [markDirty]);
  const setCompatibility = React.useCallback((v: string) => { setCompatibilityState(v); markDirty(); }, [markDirty]);
  const setConnectivity = React.useCallback((v: string) => { setConnectivityState(v); markDirty(); }, [markDirty]);

  const setProductType = React.useCallback(
    (nextType: ProductType) => {
      setProductTypeState(nextType);
      markDirty();
      if (!isEdit) {
        const defaults = TYPE_DEFAULTS[nextType];
        setCategoryState(defaults.category);
        setSubCategoryState(defaults.subCategory);
        setBrandState(defaults.brand);
        setTrackingModeState(defaults.trackingMode);
      }
    },
    [isEdit, markDirty]
  );

  // Warn user on browser close/refresh if there are unsaved changes
  React.useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  // Financial calculations (preserving exact existing logic)
  const effectiveSalePrice =
    promotionalPrice && promotionalPrice > 0 ? promotionalPrice : salePrice;
  const salePriceHT = roundCurrency(effectiveSalePrice / (1 + vatRate / 100));
  const vatAmount = roundCurrency(effectiveSalePrice - salePriceHT);
  const grossMarginDH = roundCurrency(salePriceHT - purchasePrice);
  const marginPercent = salePriceHT > 0 ? (grossMarginDH / salePriceHT) * 100 : 0;
  const markupPercent = purchasePrice > 0 ? (grossMarginDH / purchasePrice) * 100 : 0;

  const handleGenerateBarcode = React.useCallback(() => {
    const generated = `${Math.floor(100000000000 + Math.random() * 900000000000)}`;
    setBarcodeState(generated);
    markDirty("barcode");
    toast.success(
      t(
        "Code-barres interne Code 128 généré avec succès.",
        "صاوبنا ليك كود بار جديد خاص بالمحل."
      )
    );
  }, [markDirty, t]);

  const handleGenerateSku = React.useCallback(() => {
    const prefix = productType.toUpperCase().slice(0, 3);
    const brandPrefix = (brand || "GEN").toUpperCase().slice(0, 3);
    const random = Math.floor(100 + Math.random() * 900);
    const newSku = `${prefix}-${brandPrefix}-${random}`;
    setSkuState(newSku);
    markDirty("sku");
    if (!internalRef) setInternalRefState(`${brandPrefix}-${random}`);
  }, [brand, internalRef, markDirty, productType]);

  const applyBoxOcr = React.useCallback(
    (info: ParsedBoxInfo) => {
      if (info.type) {
        setProductTypeState(info.type);
        const defaults = TYPE_DEFAULTS[info.type];
        setCategoryState(defaults.category);
        setSubCategoryState(defaults.subCategory);
        if (!info.brand) setBrandState(defaults.brand);
      }
      if (info.brand) setBrandState(info.brand);
      if (info.name) setNameState(info.name);
      if (info.barcode) {
        setBarcodeState(info.barcode);
        if (!info.name) void lookupBarcode(info.barcode, { silent: true });
      }
      if (info.serialNumber) setSerialNumberState(info.serialNumber);
      if (info.specs.processor) setProcessorState(info.specs.processor);
      if (info.specs.ram) setRamState(info.specs.ram);
      if (info.specs.storage) setStorageState(info.specs.storage);
      if (info.specs.gpu) setGpuState(info.specs.gpu);
      if (info.specs.screenSize) setScreenSizeState(info.specs.screenSize);
      if (info.specs.resolution) setResolutionState(info.specs.resolution);
      if (info.specs.os) setOsState(info.specs.os);
      if (info.specs.color) setColorState(info.specs.color);
      if (info.specs.connectivity) setConnectivityState(info.specs.connectivity);
      if (info.specs.compatibility) setCompatibilityState(info.specs.compatibility);
      markDirty();

      /*
       * التوست كيقول اللي وقع بصح. كارطونة ديال سلعة مستوردة بلا ماركة
       * كتعطي غير الكود بار والنوع — وقول "عمّرنا المعلومات" ف هاد الحالة
       * كيخلّي المستعمل يحسب السمية تعمرات وهي خاوية.
       */
      if (info.name) {
        toast.success(
          t(
            "Informations extraites ! Il ne reste plus qu'à saisir le prix.",
            "عمّرنا المعلومات من الكارطونة! بقى ليك غير تدخل الثمن."
          )
        );
      } else if (info.barcode) {
        toast.success(
          t(
            "Code-barres enregistré. Le nom n'était pas lisible : saisissez-le.",
            "الكود بار تسجّل. السمية ما بانتش ف الكارطونة — عمّرها بيدك."
          )
        );
      } else {
        toast.info(
          t(
            "Peu d'informations lisibles sur cette boîte.",
            "هاد الكارطونة ما فيهاش بزاف ديال المعلومات المقروءة."
          )
        );
      }
    },
    [markDirty, t]
  );

  const addImageFiles = React.useCallback(
    async (files: Blob[], labels: string[]) => {
      setIsUploadingImages(true);
      let saved = 0;
      let before = 0;
      let after = 0;

      for (let i = 0; i < files.length; i++) {
        try {
          const uploaded = await uploadProductImage(files[i]);
          setImages((prev) => [...prev, uploaded.url]);
          markDirty();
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
    },
    [markDirty, t]
  );

  const handleImageUpload = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const picked = Array.from(e.target.files ?? []);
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
    },
    [addImageFiles, t]
  );

  const handleImageDrop = React.useCallback(
    (files: File[]) => {
      const valid = files.filter((f) =>
        ["image/png", "image/jpeg", "image/webp"].includes(f.type)
      );
      if (valid.length === 0) {
        toast.error(
          t(
            "Formats acceptés : PNG, JPG, WEBP uniquement.",
            "الأنواع المقبولة غير PNG و JPG و WEBP."
          )
        );
        return;
      }
      const ok = valid.filter((f) => f.size <= 25 * 1024 * 1024);
      if (ok.length > 0) void addImageFiles(ok, ok.map((f) => f.name));
    },
    [addImageFiles, t]
  );

  const handleRemoveImage = React.useCallback(
    (index: number) => {
      setImages((prev) => prev.filter((_, i) => i !== index));
      markDirty();
      if (mainImageIndex === index) {
        setMainImageIndexState(0);
      } else if (mainImageIndex > index) {
        setMainImageIndexState((prev) => prev - 1);
      }
    },
    [mainImageIndex, markDirty]
  );

  const handleCaptureImage = React.useCallback(
    (blob: Blob) => {
      void addImageFiles([blob], [t("La photo", "التصويرة")]);
    },
    [addImageFiles, t]
  );

  // Completion status across tabs
  const checklist = React.useMemo(
    () => ({
      generalInfo: Boolean(name.trim() && sku.trim() && category),
      pricing: Boolean(salePrice > 0 && purchasePrice >= 0),
      stock: Boolean(quantity >= 0 && alertThreshold >= 0),
      images: images.length > 0,
      technicalSpecs: Boolean(
        (productType === "laptop" || productType === "desktop")
          ? processor || ram || storage
          : productType === "smartphone" || productType === "tablet"
            ? storage || color
            : productType === "accessory"
              ? compatibility || connectivity
              : shortDescription || description || condition
      ),
    }),
    [
      alertThreshold,
      category,
      color,
      compatibility,
      condition,
      connectivity,
      description,
      images.length,
      name,
      processor,
      productType,
      purchasePrice,
      quantity,
      ram,
      salePrice,
      shortDescription,
      sku,
      storage,
    ]
  );

  const isFormReady = checklist.generalInfo && checklist.pricing && checklist.stock;

  const tabErrors: Record<ProductFormTab, boolean> = React.useMemo(
    () => ({
      basic: Boolean(fieldErrors.name || fieldErrors.sku || fieldErrors.barcode || fieldErrors.category),
      pricing: Boolean(fieldErrors.purchasePrice || fieldErrors.salePrice || fieldErrors.promotionalPrice),
      inventory: Boolean(fieldErrors.quantity || fieldErrors.alertThreshold),
      images: false,
      specs: false,
    }),
    [fieldErrors]
  );

  const resetForAnother = React.useCallback(() => {
    const defaults = TYPE_DEFAULTS[productType];
    setNameState("");
    setInternalRefState("");
    setSkuState("");
    setBarcodeState("");
    setShortDescriptionState("");
    setDescriptionState("");
    setPurchasePriceState(0);
    setSalePriceState(0);
    setPromotionalPriceState(undefined);
    setQuantityState(10);
    setAlertThresholdState(3);
    setSerialNumberState("");
    setTrackingModeState(defaults.trackingMode);
    setImages([]);
    setMainImageIndexState(0);
    setProcessorState("");
    setRamState("");
    setStorageState("");
    setGpuState("");
    setScreenSizeState("");
    setResolutionState("");
    setOsState("");
    setConditionState("Neuf");
    setColorState("");
    setBatteryHealthState(100);
    setCompatibilityState("");
    setConnectivityState("");
    setFieldErrors({});
    setIsDirty(false);
    setActiveTab("basic");
  }, [productType]);

  const validate = React.useCallback(
    (asDraft: boolean): { ok: boolean; firstTab?: ProductFormTab; firstFieldId?: string; firstMsg?: string } => {
      const errors: Record<string, string> = {};
      let firstTab: ProductFormTab | undefined;
      let firstFieldId: string | undefined;
      let firstMsg: string | undefined;

      const record = (tab: ProductFormTab, key: string, fieldId: string, msg: string) => {
        if (!errors[key]) errors[key] = msg;
        if (!firstTab) {
          firstTab = tab;
          firstFieldId = fieldId;
          firstMsg = msg;
        }
      };

      if (!name.trim()) {
        record("basic", "name", "product-name", t("Veuillez saisir le nom du produit.", "كتب سمية السلعة عافاك."));
      }
      if (sku.trim()) {
        const dupSku = products.find(
          (p) => p.sku.toLowerCase() === sku.trim().toLowerCase() && p.id !== initialProduct?.id
        );
        if (dupSku) {
          record(
            "basic",
            "sku",
            "sku",
            t(
              `Le SKU "${sku}" existe déjà pour "${dupSku.name}".`,
              `الكود "${sku}" ديجا مستعمل ف "${dupSku.name}" — بدّلو.`
            )
          );
        }
      }

      if (barcode.trim()) {
        const dupBarcode = products.find(
          (p) =>
            p.barcode &&
            p.barcode.toLowerCase() === barcode.trim().toLowerCase() &&
            p.id !== initialProduct?.id
        );
        if (dupBarcode) {
          record(
            "basic",
            "barcode",
            "barcode",
            t(
              `Ce code-barres est déjà utilisé par "${dupBarcode.name}".`,
              `هاد الكود بار ديجا مستعمل ف "${dupBarcode.name}".`
            )
          );
        }
      }

      if (!asDraft && salePrice <= 0) {
        record(
          "pricing",
          "salePrice",
          "price-sale",
          t("Veuillez saisir un prix de vente supérieur à 0.", "دخل ثمن البيع عافاك.")
        );
      }

      if (promotionalPrice !== undefined && promotionalPrice > 0 && salePrice > 0 && promotionalPrice >= salePrice) {
        record(
          "pricing",
          "promotionalPrice",
          "price-promo",
          t(
            "Le prix promotionnel doit être inférieur au prix de vente.",
            "ثمن البروومو خاصو يكون قل من ثمن البيع."
          )
        );
      }

      if (quantity < 0) {
        record("inventory", "quantity", "qty", t("La quantité ne peut pas être négative.", "الكمية ما خاصهاش تكون سالبة."));
      }
      if (alertThreshold < 0) {
        record("inventory", "alertThreshold", "threshold", t("Le seuil d'alerte ne peut pas être négatif.", "حد التنبيه ما خاصوش يكون سالب."));
      }

      setFieldErrors(errors);
      return { ok: Object.keys(errors).length === 0, firstTab, firstFieldId, firstMsg };
    },
    [alertThreshold, barcode, initialProduct?.id, name, products, promotionalPrice, quantity, salePrice, sku, t]
  );

  const handleSubmit = React.useCallback(
    (asDraft = false, addAnother = false) => {
      if (isSubmitting) return;

      const check = validate(asDraft);
      if (!check.ok) {
        if (check.firstTab) setActiveTab(check.firstTab);
        if (check.firstMsg) toast.error(check.firstMsg);
        if (check.firstFieldId) {
          requestAnimationFrame(() => {
            const el = document.getElementById(check.firstFieldId!);
            el?.focus();
            el?.scrollIntoView({ behavior: "smooth", block: "center" });
          });
        }
        return;
      }

      setIsSubmitting(true);

      const resolvedSku =
        sku.trim() ||
        barcode.trim() ||
        `PRD-${Date.now().toString(36).toUpperCase()}`;

      const productPayload = {
        name: name.trim(),
        type: productType,
        internalReference: internalRef.trim() || resolvedSku,
        sku: resolvedSku,
        barcode: barcode.trim() || resolvedSku,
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

      try {
        if (isEdit && initialProduct) {
          updateProduct(initialProduct.id, productPayload);
          setIsDirty(false);
          toast.success(t("Produit mis à jour.", "تبدلات السلعة."), {
            description: t(
              "Enregistré dans votre base de données.",
              "تسجّلات ف الباز دوني — غادي تلقاها حتى من كايسة أخرى."
            ),
          });
          router.push(`/products/${initialProduct.id}`);
        } else {
          const created = addProduct(productPayload);
          setIsDirty(false);
          if (addAnother) {
            toast.success(
              t("Produit ajouté ! Vous pouvez en créer un autre.", "تزادت السلعة! زيد سلعة أخرى دابا.")
            );
            resetForAnother();
          } else {
            toast.success(
              asDraft
                ? t("Brouillon enregistré.", "تسجّلات كمسودة.")
                : t("Produit créé et ajouté au catalogue.", "تزادت السلعة ف الكاطالوݣ."),
              {
                description: t(
                  "Enregistré dans votre base de données.",
                  "تسجّلات ف الباز دوني."
                ),
              }
            );
            router.push(`/products/${created.id}`);
          }
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      addProduct,
      alertThreshold,
      availability,
      barcode,
      batteryHealth,
      brand,
      category,
      color,
      compatibility,
      condition,
      connectivity,
      description,
      gpu,
      images,
      initialProduct,
      internalRef,
      isEdit,
      isFeatured,
      isSubmitting,
      location,
      mainImageIndex,
      name,
      os,
      processor,
      productType,
      promotionalPrice,
      purchasePrice,
      quantity,
      ram,
      resetForAnother,
      resolution,
      router,
      salePrice,
      screenSize,
      serialNumber,
      shortDescription,
      sku,
      status,
      storage,
      subCategory,
      supplier,
      t,
      trackingMode,
      updateProduct,
      validate,
      vatRate,
      warranty,
    ]
  );

  return {
    activeTab,
    setActiveTab,
    isDirty,
    isSubmitting,
    fieldErrors,
    tabErrors,
    catalogCategories: categories,
    catalogBrands: brands,
    catalogSuppliers: suppliers,
    productType,
    setProductType,
    name,
    setName,
    internalRef,
    setInternalRef,
    sku,
    setSku,
    barcode,
    setBarcode,
    cameraOpen,
    setCameraOpen,
    brand,
    setBrand,
    category,
    setCategory,
    subCategory,
    setSubCategory,
    status,
    setStatus,
    isFeatured,
    setIsFeatured,
    purchasePrice,
    setPurchasePrice,
    salePrice,
    setSalePrice,
    promotionalPrice,
    setPromotionalPrice,
    vatRate,
    setVatRate,
    availability,
    setAvailability,
    warranty,
    setWarranty,
    supplier,
    setSupplier,
    quantity,
    setQuantity,
    alertThreshold,
    setAlertThreshold,
    location,
    setLocation,
    serialNumber,
    setSerialNumber,
    trackingMode,
    setTrackingMode,
    images,
    mainImageIndex,
    setMainImageIndex,
    shortDescription,
    setShortDescription,
    description,
    setDescription,
    processor,
    setProcessor,
    ram,
    setRam,
    storage,
    setStorage,
    gpu,
    setGpu,
    screenSize,
    setScreenSize,
    resolution,
    setResolution,
    os,
    setOs,
    condition,
    setCondition,
    color,
    setColor,
    batteryHealth,
    setBatteryHealth,
    compatibility,
    setCompatibility,
    connectivity,
    setConnectivity,
    salePriceHT,
    vatAmount,
    grossMarginDH,
    marginPercent,
    markupPercent,
    handleGenerateBarcode,
    handleGenerateSku,
    isLookingUpBarcode,
    lookupBarcode,
    applyBoxOcr,
    handleImageUpload,
    handleImageDrop,
    handleCaptureImage,
    isUploadingImages,
    handleRemoveImage,
    checklist,
    isFormReady,
    handleSubmit,
    onCancel: () => router.push("/products"),
  };
}
