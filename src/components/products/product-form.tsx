"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Laptop,
  Smartphone,
  Tablet,
  Gamepad2,
  Headphones,
  Cpu,
  Bike,
  Eye,
  Barcode as BarcodeIcon,
  Upload,
  X,
  CheckCircle2,
  ArrowLeft,
  HelpCircle,
  Save,
  Check,
  Package,
  Camera,
} from "lucide-react";
import { toast } from "sonner";
import { CameraScannerDialog } from "@/components/shared/camera-scanner-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency, formatPercent } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { useProductsStore } from "@/stores/products-store";
import { PRODUCT_CATEGORIES, PRODUCT_BRANDS } from "@/data/mock/products-data";
import type { Product, ProductType, ProductStatus, ItemCondition } from "@/types/product";
import { formatWarrantyAr } from "@/lib/stock-display";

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
  const router = useRouter();
  const { addProduct, updateProduct, products } = useProductsStore();

  // Selected Type
  const [productType, setProductType] = React.useState<ProductType>(
    initialProduct?.type || "laptop"
  );

  // Form State
  const [name, setName] = React.useState(initialProduct?.name || "");
  const [internalRef, setInternalRef] = React.useState(
    initialProduct?.internalReference || ""
  );
  const [sku, setSku] = React.useState(initialProduct?.sku || "");
  const [barcode, setBarcode] = React.useState(
    initialProduct?.barcode || scannedBarcode || ""
  );
  const [cameraOpen, setCameraOpen] = React.useState(false);
  const [brand, setBrand] = React.useState(initialProduct?.brand || "Lenovo");
  const [category, setCategory] = React.useState(
    initialProduct?.category || "Laptops, Tablets & PCs"
  );
  const [subCategory, setSubCategory] = React.useState(
    initialProduct?.subCategory || "PC Gamer"
  );
  const [status, setStatus] = React.useState(initialProduct?.status || "active");
  const [isFeatured, setIsFeatured] = React.useState(
    initialProduct?.isFeatured || false
  );

  // Pricing
  const [purchasePrice, setPurchasePrice] = React.useState<number>(
    initialProduct?.purchasePrice || 8700
  );
  const [salePrice, setSalePrice] = React.useState<number>(
    initialProduct?.salePrice || 11499
  );
  const [promotionalPrice, setPromotionalPrice] = React.useState<number | undefined>(
    initialProduct?.promotionalPrice || 10499
  );
  const [vatRate, setVatRate] = React.useState<number>(
    initialProduct?.vatRate || 20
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
    initialProduct?.location || "المحل الكبير - رايون PC-02"
  );
  const [serialNumber, setSerialNumber] = React.useState(
    initialProduct?.serialNumber || "PF1Z8K3N9012"
  );
  const [trackingMode, setTrackingMode] = React.useState<"quantity" | "serial">(
    initialProduct?.trackingMode || (productType === "accessory" ? "quantity" : "serial")
  );

  // Media
  const [images, setImages] = React.useState<string[]>(
    initialProduct?.images && initialProduct.images.length > 0
      ? initialProduct.images
      : ["/images/products/legion-y540.svg"]
  );
  const [mainImageIndex, setMainImageIndex] = React.useState<number>(
    initialProduct?.mainImageIndex || 0
  );

  // Description
  const [shortDescription, setShortDescription] = React.useState(
    initialProduct?.shortDescription ||
      "PC portable gamer puissant équipé d'un écran 15,6\" 144Hz et carte dédiée GTX 1660 Ti 6Go."
  );
  const [description, setDescription] = React.useState(
    initialProduct?.description ||
      `Le Lenovo Legion Y540 est un PC portable gaming puissant et polyvalent, idéal pour le jeu, la création de contenu et les tâches exigeantes.`
  );

  // Technical Specs
  const [processor, setProcessor] = React.useState(
    initialProduct?.specs?.processor || "Intel Core i7-9750H (6 cœurs, jusqu'à 4,5 GHz)"
  );
  const [ram, setRam] = React.useState(
    initialProduct?.specs?.ram || "16 Go (DDR4 2666 MHz)"
  );
  const [storage, setStorage] = React.useState(
    initialProduct?.specs?.storage || "512 Go SSD (NVMe M.2)"
  );
  const [gpu, setGpu] = React.useState(
    initialProduct?.specs?.gpu || "NVIDIA GeForce GTX 1660 Ti (6 Go)"
  );
  const [screenSize, setScreenSize] = React.useState(
    initialProduct?.specs?.screenSize || '15,6" (1920 × 1080) - 144 Hz'
  );
  const [resolution, setResolution] = React.useState(
    initialProduct?.specs?.resolution || "Full HD 144 Hz"
  );
  const [os, setOs] = React.useState(
    initialProduct?.specs?.os || "Windows 11 Pro"
  );
  const [condition, setCondition] = React.useState<ItemCondition>(
    initialProduct?.specs?.condition || "Neuf"
  );

  // Smartphone / Tablet specific
  const [color, setColor] = React.useState(initialProduct?.specs?.color || "Noir");
  const [batteryHealth, setBatteryHealth] = React.useState(
    initialProduct?.specs?.batteryHealth || 100
  );

  // Accessory specific
  const [compatibility, setCompatibility] = React.useState(
    initialProduct?.specs?.compatibility || "Universel"
  );
  const [connectivity, setConnectivity] = React.useState(
    initialProduct?.specs?.connectivity || "USB-C / Sans fil"
  );

  // Calculated Margin
  // Effective selling price (promotional if exists)
  const effectiveSalePrice = promotionalPrice && promotionalPrice > 0 ? promotionalPrice : salePrice;
  // Sale price HT = effectiveSalePrice / (1 + vatRate / 100)
  const salePriceHT = effectiveSalePrice / (1 + vatRate / 100);
  const grossMarginDH = salePriceHT - purchasePrice;
  const marginPercent = salePriceHT > 0 ? (grossMarginDH / salePriceHT) * 100 : 0;

  // Auto-generate SKU if empty
  const handleGenerateBarcode = () => {
    const generated = `${Math.floor(100000000000 + Math.random() * 900000000000)}`;
    setBarcode(generated);
    toast.success("صاوبنا ليك كود بار جديد خاص بالمحل.");
  };

  const handleGenerateSku = () => {
    const prefix = productType.toUpperCase().slice(0, 3);
    const brandPrefix = brand.toUpperCase().slice(0, 3);
    const random = Math.floor(100 + Math.random() * 900);
    const newSku = `${prefix}-${brandPrefix}-${random}`;
    setSku(newSku);
    if (!internalRef) setInternalRef(`${brandPrefix}-${random}`);
  };

  // Image Upload handler (in-memory preview)
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newUrls: string[] = [];
      Array.from(e.target.files).forEach((file) => {
        if (file.size > 10 * 1024 * 1024) {
          toast.error(`التصويرة ${file.name} كبيرة بزاف — الحد هو 10 Mo.`);
          return;
        }
        const url = URL.createObjectURL(file);
        newUrls.push(url);
      });
      if (newUrls.length > 0) {
        setImages((prev) => [...prev, ...newUrls]);
        toast.success(`زدنا ${newUrls.length} ديال التصاور.`);
      }
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    if (mainImageIndex === index) {
      setMainImageIndex(0);
    } else if (mainImageIndex > index) {
      setMainImageIndex((prev) => prev - 1);
    }
  };

  // Verification Checklist Check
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

  // Submit Handler
  const handleSubmit = (asDraft = false) => {
    if (!name.trim()) {
      toast.error("كتب سمية السلعة عافاك.");
      return;
    }
    if (!sku.trim()) {
      toast.error("كتب الكود ديال السلعة (SKU) عافاك.");
      return;
    }

    // Check SKU uniqueness in demo store (excluding current if edit)
    const existing = products.find((p) => p.sku === sku && p.id !== initialProduct?.id);
    if (existing) {
      toast.error(`الكود "${sku}" ديجا مستعمل ف "${existing.name}" — بدّلو.`);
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
      promotionalPrice: promotionalPrice && promotionalPrice > 0 ? promotionalPrice : undefined,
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
      toast.success("تبدلات السلعة.", {
        description: "⚠ باقي بلا باز دوني — التبديل كيمشي ملي تعاود تفتح التطبيق.",
      });
      router.push(`/products/${initialProduct.id}`);
    } else {
      const created = addProduct(productPayload);
      toast.success("تزادت السلعة ف الكاطالوݣ.", {
        description: "دابا كتقدر تبيعها ف الكيس. ⚠ باقي بلا باز دوني.",
      });
      router.push(`/products/${created.id}`);
    }
  };

  const productTypeOptions: Array<{ id: ProductType; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "laptop", label: "بيسي / بورطابل", icon: Laptop },
    { id: "smartphone", label: "تيليفون", icon: Smartphone },
    { id: "tablet", label: "طابليط", icon: Tablet },
    { id: "console", label: "كونسول ديال اللعب", icon: Gamepad2 },
    { id: "accessory", label: "أكسيسوار", icon: Headphones },
    { id: "component", label: "قطعة ديال بيسي", icon: Cpu },
    { id: "scooter", label: "تروتينيت", icon: Bike },
    { id: "other", label: "حاجة أخرى", icon: Package },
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
              رجع للسلعة
            </Link>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111B35] dark:text-white">
            {isEdit ? "بدّل ف السلعة" : "زيد سلعة جديدة"}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400">
            {isEdit
              ? `كتبدل ف السلعة رقم ${initialProduct?.sku}`
              : "عمّر المعلومات ديال السلعة باش تزيدها للمحل. اللي فيه ⭐ واجب، الباقي اختياري."}
          </p>
        </div>

      </div>

      {/* Top Type Selector */}
      <Card className="rounded-2xl border-[#E8EEF5] bg-white p-4 shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <span className="text-xs font-bold text-slate-700 whitespace-nowrap dark:text-slate-300">
            أشنو هي هاد السلعة؟
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {productTypeOptions.map((opt) => {
              const Icon = opt.icon;
              const isSelected = productType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setProductType(opt.id)}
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
        {/* Left Column: Form Sections */}
        <div className="lg:col-span-8 space-y-6">
          {/* Section A: Informations générales */}
          <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-blue-50 text-[#155DFC] flex items-center justify-center dark:bg-blue-950/60 dark:text-blue-400">
                  <Package className="h-4 w-4" />
                </div>
                <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
                  المعلومات ديال السلعة
                </CardTitle>
              </div>
            </CardHeader>

            <CardContent className="p-5 space-y-4">
              {/* Product Name */}
              <div className="space-y-1.5">
                <Label htmlFor="product-name">
                  سمية السلعة <span className="text-red-500">⭐</span>
                </Label>
                <Input
                  id="product-name"
                  placeholder="مثلا: Lenovo Legion Y540 – Core i7, 16 Go RAM, 512 Go SSD"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-xl font-medium"
                />
              </div>

              {/* Internal Ref, SKU, Barcode */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="internal-ref">رقم خاص بيك (اختياري)</Label>
                  <Input
                    id="internal-ref"
                    placeholder="LEN-Y540-016"
                    value={internalRef}
                    onChange={(e) => setInternalRef(e.target.value)}
                    className="rounded-xl font-mono text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="sku">
                      الكود ديال السلعة <span className="text-red-500">⭐</span>
                    </Label>
                    <button
                      type="button"
                      onClick={handleGenerateSku}
                      className="text-[10px] text-[#155DFC] hover:underline font-semibold"
                    >
                      صاوب ليا واحد
                    </button>
                  </div>
                  <Input
                    id="sku"
                    placeholder="PC-LEN-Y540"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="rounded-xl font-mono text-xs uppercase"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="barcode">الكود بار</Label>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setCameraOpen(true)}
                        className="flex items-center gap-1 text-[10px] font-semibold text-[#155DFC] hover:underline"
                      >
                        <Camera className="h-3 w-3" />
                        سكاني الكارطونة
                      </button>
                      <button
                        type="button"
                        onClick={handleGenerateBarcode}
                        className="flex items-center gap-1 text-[10px] font-semibold text-[#155DFC] hover:underline"
                      >
                        <BarcodeIcon className="h-3 w-3" />
                        صاوب كود بار
                      </button>
                    </div>
                  </div>
                  <Input
                    id="barcode"
                    placeholder="194552593742"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    className="rounded-xl font-mono text-xs"
                  />
                  {scannedBarcode && barcode === scannedBarcode && (
                    <p className="text-[11px] text-emerald-700">
                      Code scanné repris automatiquement. Complétez le nom et le
                      prix : au prochain scan, l&apos;article sera reconnu.
                    </p>
                  )}

                  <CameraScannerDialog
                    open={cameraOpen}
                    onOpenChange={setCameraOpen}
                    onScan={(code) => {
                      setBarcode(code);
                      toast.success(`سجلنا الكود بار: ${code}`);
                    }}
                    title="سكاني الكود ديال الكارطونة"
                    description="وجّه الكاميرا للكود بار اللي مطبوع على الكارطونة."
                  />
                </div>
              </div>

              {/* Brand, Category, SubCategory */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label>الماركة</Label>
                  <Select value={brand} onValueChange={setBrand}>
                    <SelectTrigger className="rounded-xl text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRODUCT_BRANDS.map((b) => (
                        <SelectItem key={b.id} value={b.name}>
                          {b.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>النوع</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="rounded-xl text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRODUCT_CATEGORIES.map((c) => (
                        <SelectItem key={c.id} value={c.name}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>النوع الصغير</Label>
                  <Input
                    value={subCategory}
                    onChange={(e) => setSubCategory(e.target.value)}
                    placeholder="مثلا: PC Gamer، iPhone..."
                    className="rounded-xl text-xs"
                  />
                </div>
              </div>

              {/* Status and Featured Toggle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="space-y-1.5">
                  <Label>واش كتباع دابا؟</Label>
                  <Select
                    value={status}
                    onValueChange={(val) => setStatus(val as ProductStatus)}
                  >
                    <SelectTrigger className="rounded-xl text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">● إيه، كتباع دابا</SelectItem>
                      <SelectItem value="inactive">○ Inactif (Désactivé)</SelectItem>
                      <SelectItem value="draft">باقي ما كملتهاش</SelectItem>
                      <SelectItem value="archived">محبوسة، ما كتباعش</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  <div className="space-y-0.5">
                    <Label className="cursor-pointer">سلعة مهمة</Label>
                    <p className="text-[11px] text-slate-400">
                      تبان ف لوّل ف الكيس
                    </p>
                  </div>
                  <Switch checked={isFeatured} onCheckedChange={setIsFeatured} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section B: Prix & commerce */}
          <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                  <Save className="h-4 w-4" />
                </div>
                <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
                  الأثمنة والربح
                </CardTitle>
              </div>
            </CardHeader>

            <CardContent className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="price-buy">
                    بشحال شريتيها <span className="text-red-500">⭐</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="price-buy"
                      type="number"
                      step="1"
                      min={0}
                      value={purchasePrice}
                      onChange={(e) =>
                        setPurchasePrice(Math.max(0, parseFloat(e.target.value) || 0))
                      }
                      dir="ltr"
                      className="rounded-xl pr-10 text-left font-bold"
                    />
                    <span className="absolute right-3 top-2 text-xs font-semibold text-slate-400">
                      DH
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="price-sale">
                    بشحال كتبيعها <span className="text-red-500">⭐</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="price-sale"
                      type="number"
                      step="1"
                      min={0}
                      value={salePrice}
                      onChange={(e) =>
                        setSalePrice(Math.max(0, parseFloat(e.target.value) || 0))
                      }
                      dir="ltr"
                      className="rounded-xl pr-10 text-left font-bold text-[#155DFC]"
                    />
                    <span className="absolute right-3 top-2 text-xs font-semibold text-[#155DFC]">
                      DH
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="price-promo">ثمن البروومو</Label>
                  <div className="relative">
                    <Input
                      id="price-promo"
                      type="number"
                      step="1"
                      min={0}
                      placeholder="خليها خاوية إلا ما كاينش بروومو"
                      value={promotionalPrice || ""}
                      onChange={(e) =>
                        setPromotionalPrice(
                          e.target.value ? parseFloat(e.target.value) : undefined
                        )
                      }
                      dir="ltr"
                      className="rounded-xl pr-10 text-left font-bold text-emerald-600"
                    />
                    <span className="absolute right-3 top-2 text-xs font-semibold text-slate-400">
                      DH
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>الضريبة (TVA)</Label>
                  <Select
                    value={String(vatRate)}
                    onValueChange={(val) => setVatRate(parseInt(val))}
                  >
                    <SelectTrigger className="rounded-xl text-xs font-medium">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="20">20 % (العادية)</SelectItem>
                      <SelectItem value="14">14 % (الخدمات)</SelectItem>
                      <SelectItem value="10">10 % (مخفضة)</SelectItem>
                      <SelectItem value="0">0 % (معفية)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Calculated Margin Banner */}
              <div className="rounded-xl bg-emerald-50/80 border border-emerald-200/80 p-3.5 flex items-center justify-between text-xs dark:bg-emerald-950/30 dark:border-emerald-900">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-semibold text-emerald-900 dark:text-emerald-300">
                    الربح ديالك ف كل وحدة :
                  </span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    {formatPercent(marginPercent, false)} ({formatCurrency(grossMarginDH)})
                  </span>
                </div>
                <span className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80 hidden sm:inline">
                  محسوب على ثمن البيع بلا ضريبة: {formatCurrency(salePriceHT)}
                </span>
              </div>

              {/* Warranty & Supplier */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="space-y-1.5">
                  <Label>واش كاينة؟</Label>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setAvailability("in_stock")}
                      className={cn(
                        "flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all",
                        availability === "in_stock"
                          ? "bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800"
                      )}
                    >
                      كاينة ف المحل
                    </button>
                    <button
                      type="button"
                      onClick={() => setAvailability("on_order")}
                      className={cn(
                        "flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all",
                        availability === "on_order"
                          ? "bg-blue-50 border-blue-300 text-[#155DFC] dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800"
                      )}
                    >
                      كنجيبها بالكوموند
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="warranty">الݣارونتي ديال المحل</Label>
                  <Select value={warranty} onValueChange={setWarranty}>
                    <SelectTrigger className="rounded-xl text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="24 mois">24 شهر (ديال الشركة)</SelectItem>
                      <SelectItem value="12 mois">12 شهر (العادية)</SelectItem>
                      <SelectItem value="6 mois">6 شهور (مصلحة)</SelectItem>
                      <SelectItem value="3 mois">3 شهور (مستعملة)</SelectItem>
                      <SelectItem value="Sans garantie">بلا ݣارونتي</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="supplier">من عند من كتشريها</Label>
                  <Input
                    id="supplier"
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    placeholder="Disway، Disty، Lenovo Maroc..."
                    className="rounded-xl text-xs"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section C: Stock & logistique */}
          <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                  <Package className="h-4 w-4" />
                </div>
                <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
                  الستوك وبلاصتها ف المحل
                </CardTitle>
              </div>
            </CardHeader>

            <CardContent className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="qty">
                    شحال عندك منها دابا <span className="text-red-500">⭐</span>
                  </Label>
                  <Input
                    id="qty"
                    type="number"
                    min={0}
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(Math.max(0, parseInt(e.target.value) || 0))
                    }
                    className="rounded-xl font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="threshold">
                    عيّط ليا ملي توصل ل <span className="text-red-500">⭐</span>
                  </Label>
                  <Input
                    id="threshold"
                    type="number"
                    min={0}
                    value={alertThreshold}
                    onChange={(e) =>
                      setAlertThreshold(Math.max(0, parseInt(e.target.value) || 0))
                    }
                    className="rounded-xl font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="location">فين كاينة ف المحل</Label>
                  <Input
                    id="location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="مثلا: المحل الكبير — رايون PC-02"
                    className="rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Label htmlFor="serial">رقم السيري / IMEI</Label>
                    <span title="للتليفونات والبورطابلات">
                      <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
                    </span>
                  </div>
                  <Input
                    id="serial"
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    placeholder="مثلا: PF1Z8K3N9012 ولا IMEI 357..."
                    className="rounded-xl font-mono text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>كيفاش كتحسبها</Label>
                  <Select
                    value={trackingMode}
                    onValueChange={(val) => setTrackingMode(val as "quantity" | "serial")}
                  >
                    <SelectTrigger className="rounded-xl text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="serial">
                        كل وحدة بالرقم ديالها (IMEI)
                      </SelectItem>
                      <SelectItem value="quantity">
                        غير بالعدد (أكسيسوار)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section D: Médias */}
          <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-blue-50 text-[#155DFC] dark:bg-blue-950/60 dark:text-blue-400">
                  <Upload className="h-4 w-4" />
                </div>
                <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
                  التصاور
                </CardTitle>
              </div>
            </CardHeader>

            <CardContent className="p-5 space-y-4">
              {/* Drag and Drop Zone */}
              <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:border-[#155DFC] transition-colors cursor-pointer dark:border-slate-800">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  id="product-images"
                  className="hidden"
                  onChange={handleImageUpload}
                />
                <label
                  htmlFor="product-images"
                  className="cursor-pointer flex flex-col items-center justify-center space-y-2"
                >
                  <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#155DFC] flex items-center justify-center dark:bg-blue-950/60 dark:text-blue-400">
                    <Upload className="h-5 w-5" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-[#111B35] dark:text-white">
                      Glissez-déposez vos images ici ou{" "}
                      <span className="text-[#155DFC] underline">cliquez pour sélectionner</span>
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Formats acceptés : PNG, JPG, WEBP (max. 10 Mo par image)
                    </p>
                  </div>
                </label>
              </div>

              {/* Thumbnail Strip */}
              {images.length > 0 && (
                <div className="space-y-2">
                  <Label>التصاور ديال السلعة ({images.length})</Label>
                  <div className="flex flex-wrap items-center gap-3">
                    {images.map((img, idx) => (
                      <div
                        key={idx}
                        className={cn(
                          "relative group h-20 w-20 rounded-xl border-2 overflow-hidden bg-slate-50 flex items-center justify-center dark:bg-slate-900 transition-all",
                          mainImageIndex === idx
                            ? "border-[#155DFC] ring-2 ring-blue-500/20 shadow-md"
                            : "border-slate-200 hover:border-slate-300 dark:border-slate-800"
                        )}
                      >
                        {/* eslint-disable-next-js/no-img-element */}
                        <img
                          src={img}
                          alt={`Vue ${idx + 1}`}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            // Fallback if local image doesn't exist yet
                            (e.target as HTMLImageElement).src =
                              "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400&q=80";
                          }}
                        />

                        {/* Delete button */}
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute top-1 right-1 h-5 w-5 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          title="مسح التصويرة"
                        >
                          <X className="h-3 w-3" />
                        </button>

                        {/* Set Main Image Badge */}
                        <button
                          type="button"
                          onClick={() => setMainImageIndex(idx)}
                          className={cn(
                            "absolute bottom-0 inset-x-0 py-0.5 text-[9px] font-bold text-center text-white transition-opacity",
                            mainImageIndex === idx
                              ? "bg-[#155DFC]"
                              : "bg-black/60 opacity-0 group-hover:opacity-100"
                          )}
                        >
                          {mainImageIndex === idx ? "الرئيسية" : "دير هادي الرئيسية"}
                        </button>
                      </div>
                    ))}

                    <label
                      htmlFor="product-images"
                      className="h-20 w-20 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 hover:border-[#155DFC] hover:text-[#155DFC] cursor-pointer transition-colors dark:border-slate-800"
                    >
                      <Upload className="h-5 w-5" />
                      <span className="text-[10px] mt-1 font-semibold">+ Ajouter</span>
                    </label>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Section E: Description & caractéristiques */}
          <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
                الشرح والمواصفات
              </CardTitle>
            </CardHeader>

            <CardContent className="p-5 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="short-desc">شرح قصير</Label>
                <Input
                  id="short-desc"
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="جملة وحدة كتبان ف الكيس وف التشيكي..."
                  className="rounded-xl text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="full-desc">الشرح الكامل</Label>
                <Textarea
                  id="full-desc"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="كتب كلشي على السلعة: شنو فيها، لمن صالحة..."
                  className="rounded-xl text-xs leading-relaxed font-sans"
                />
              </div>
            </CardContent>
          </Card>

          {/* Section F: Caractéristiques techniques (Dynamic based on productType) */}
          <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                    <Cpu className="h-4 w-4" />
                  </div>
                  <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
                    المواصفات التقنية
                  </CardTitle>
                </div>
                <span className="text-[11px] font-semibold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full">
                  Spécifique au type
                </span>
              </div>
            </CardHeader>

            <CardContent className="p-5 space-y-4">
              {/* Laptop or Desktop fields */}
              {(productType === "laptop" || productType === "desktop") && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>البروسيسور (CPU)</Label>
                    <Input
                      value={processor}
                      onChange={(e) => setProcessor(e.target.value)}
                      placeholder="Intel Core i7-9750H, AMD Ryzen 7..."
                      className="rounded-xl text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>الرام (RAM)</Label>
                    <Input
                      value={ram}
                      onChange={(e) => setRam(e.target.value)}
                      placeholder="16 Go (DDR4 3200 MHz)"
                      className="rounded-xl text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>الديسك (التخزين)</Label>
                    <Input
                      value={storage}
                      onChange={(e) => setStorage(e.target.value)}
                      placeholder="512 Go SSD NVMe M.2"
                      className="rounded-xl text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>الكارط ݣرافيك (GPU)</Label>
                    <Input
                      value={gpu}
                      onChange={(e) => setGpu(e.target.value)}
                      placeholder="NVIDIA GeForce GTX 1660 Ti (6 Go)"
                      className="rounded-xl text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>قياس الإيكران</Label>
                    <Input
                      value={screenSize}
                      onChange={(e) => setScreenSize(e.target.value)}
                      placeholder='15,6" (1920 × 1080) - 144 Hz'
                      className="rounded-xl text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>دقة الإيكران</Label>
                    <Input
                      value={resolution}
                      onChange={(e) => setResolution(e.target.value)}
                      placeholder="1920 × 1080 (Full HD)"
                      className="rounded-xl text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>النظام (Windows...)</Label>
                    <Input
                      value={os}
                      onChange={(e) => setOs(e.target.value)}
                      placeholder="Windows 11 Pro, macOS, Linux..."
                      className="rounded-xl text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>حالة السلعة</Label>
                    <Select
                      value={condition}
                      onValueChange={(val) => setCondition(val as ItemCondition)}
                    >
                      <SelectTrigger className="rounded-xl text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Neuf">جديدة ف الكارطونة</SelectItem>
                        <SelectItem value="Reconditionné">
                          Reconditionné certifié
                        </SelectItem>
                        <SelectItem value="Occasion">مستعملة — حالة مزيانة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* Smartphone or Tablet fields */}
              {(productType === "smartphone" || productType === "tablet") && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>شحال كتخزن</Label>
                    <Input
                      value={storage}
                      onChange={(e) => setStorage(e.target.value)}
                      placeholder="128 Go, 256 Go, 512 Go..."
                      className="rounded-xl text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>اللون</Label>
                    <Input
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      placeholder="كحل، أبيض، زرق..."
                      className="rounded-xl text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>صحة البطاري (%)</Label>
                    <Input
                      type="number"
                      min={50}
                      max={100}
                      value={batteryHealth}
                      onChange={(e) =>
                        setBatteryHealth(parseInt(e.target.value) || 100)
                      }
                      className="rounded-xl text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>حالة السلعة</Label>
                    <Select
                      value={condition}
                      onValueChange={(val) => setCondition(val as ItemCondition)}
                    >
                      <SelectTrigger className="rounded-xl text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Neuf">جديدة مسدودة</SelectItem>
                        <SelectItem value="Reconditionné">مصلحة ومجربة</SelectItem>
                        <SelectItem value="Occasion">مستعملة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* Accessory fields */}
              {productType === "accessory" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>مع أشنو كتخدم</Label>
                    <Input
                      value={compatibility}
                      onChange={(e) => setCompatibility(e.target.value)}
                      placeholder="PC, Mac, iPhone, Android, PS5..."
                      className="rounded-xl text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>كيفاش كتوصل</Label>
                    <Input
                      value={connectivity}
                      onChange={(e) => setConnectivity(e.target.value)}
                      placeholder="Bluetooth، USB-C، Jack 3.5mm..."
                      className="rounded-xl text-xs"
                    />
                  </div>
                </div>
              )}

              {/* Component fields */}
              {productType === "component" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>تفاصيل القطعة</Label>
                    <Input
                      value={gpu || ram || processor}
                      onChange={(e) => setGpu(e.target.value)}
                      placeholder="الفريكونس، السوكي، الواط..."
                      className="rounded-xl text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>الحالة</Label>
                    <Select
                      value={condition}
                      onValueChange={(val) => setCondition(val as ItemCondition)}
                    >
                      <SelectTrigger className="rounded-xl text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Neuf">جديدة</SelectItem>
                        <SelectItem value="Occasion">مستعملة ومجربة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* Scooter or Other */}
              {(productType === "scooter" || productType === "other") && (
                <div className="space-y-1.5">
                  <Label>معلومات زايدة</Label>
                  <Input
                    placeholder="الموطور، لوطونومي، الڤولطاج، القياسات..."
                    className="rounded-xl text-xs"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Sticky Live Preview */}
        <div className="lg:col-span-4 sticky top-20 space-y-4">
          <Card className="rounded-2xl border-[#E8EEF5] bg-white p-5 shadow-md dark:border-[#1A2E54] dark:bg-[#0B1528] space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <span className="text-xs font-bold text-[#111B35] flex items-center gap-2 dark:text-white">
                <Eye className="h-4 w-4 text-[#155DFC]" />
                كيفاش غادي تبان
              </span>
              <span
                className={cn(
                  "text-[10px] font-bold px-2.5 py-0.5 rounded-full border",
                  isFormReady
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400"
                    : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400"
                )}
              >
                {isFormReady ? "واجدة" : "باقي ناقصة"}
              </span>
            </div>

            {/* Product Card Visual */}
            <div className="rounded-xl border border-slate-100 p-3 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/50 space-y-3">
              <div className="relative h-44 w-full rounded-xl overflow-hidden bg-white border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex items-center justify-center">
                {/* eslint-disable-next-js/no-img-element */}
                <img
                  src={
                    images[mainImageIndex] ||
                    images[0] ||
                    "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400&q=80"
                  }
                  alt={name || "تصويرة السلعة"}
                  className="h-full w-full object-contain p-2"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400&q=80";
                  }}
                />
                {isFeatured && (
                  <span className="absolute top-2 left-2 bg-amber-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-md shadow-xs">
                    Vedette
                  </span>
                )}
              </div>

              <div>
                <p className="text-[11px] text-slate-400 font-medium">
                  {brand} • {category} &gt; {subCategory}
                </p>
                <h4 className="text-sm font-bold text-[#111B35] leading-snug line-clamp-2 mt-0.5 dark:text-white">
                  {name || "باقي ما كتبتيش السمية..."}
                </h4>
              </div>

              {/* Price Row */}
              <div className="flex items-baseline gap-2 pt-1">
                {promotionalPrice && promotionalPrice > 0 ? (
                  <>
                    <span className="text-lg font-extrabold text-[#155DFC]">
                      {formatCurrency(promotionalPrice)}
                    </span>
                    <span className="text-xs line-through text-slate-400">
                      {formatCurrency(salePrice)}
                    </span>
                    <span className="text-[10px] font-bold text-red-600 bg-red-50 border border-red-200 px-1.5 py-0.2 rounded dark:bg-red-950/40 dark:text-red-400">
                      -{Math.round(((salePrice - promotionalPrice) / salePrice) * 100)}%
                    </span>
                  </>
                ) : (
                  <span className="text-lg font-extrabold text-[#111B35] dark:text-white">
                    {formatCurrency(salePrice)}
                  </span>
                )}
                <span className="text-[10px] text-slate-400">TTC</span>
              </div>

              {/* Badges */}
              <div className="flex items-center gap-2 pt-1">
                <span
                  className={cn(
                    "text-[10px] font-semibold px-2 py-0.5 rounded-full border",
                    quantity > 0
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400"
                      : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400"
                  )}
                >
                  {quantity > 0 ? `كاين ${quantity} ف الستوك` : "سالات من الستوك"}
                </span>

                <span className="text-[10px] font-medium text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                  الݣارونتي: {formatWarrantyAr(warranty)}
                </span>
              </div>
            </div>

            {/* Completeness Checklist */}
            <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <span className="text-xs font-semibold text-[#111B35] flex items-center justify-between dark:text-white">
                <span>شوف واش كمّلتي كلشي</span>
                <span className="text-[10px] text-slate-400 font-normal">
                  كمّلتي {Object.values(checklist).filter(Boolean).length} من 6
                </span>
              </span>

              <div className="space-y-1.5 text-[11px]">
                <div
                  className={cn(
                    "flex items-center gap-2 transition-colors",
                    checklist.generalInfo ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"
                  )}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>السمية والكود والماركة</span>
                </div>

                <div
                  className={cn(
                    "flex items-center gap-2 transition-colors",
                    checklist.pricing ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"
                  )}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>ثمن الشرا وثمن البيع</span>
                </div>

                <div
                  className={cn(
                    "flex items-center gap-2 transition-colors",
                    checklist.stock ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"
                  )}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>الكمية وبلاصتها ف المحل</span>
                </div>

                <div
                  className={cn(
                    "flex items-center gap-2 transition-colors",
                    checklist.images ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"
                  )}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>تصويرة وحدة على الأقل (اختياري)</span>
                </div>

                <div
                  className={cn(
                    "flex items-center gap-2 transition-colors",
                    checklist.description ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"
                  )}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>الشرح ديال السلعة</span>
                </div>

                <div
                  className={cn(
                    "flex items-center gap-2 transition-colors",
                    checklist.technicalSpecs ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400"
                  )}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>المواصفات التقنية</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button
                type="button"
                onClick={() => handleSubmit(false)}
                className="w-full h-10 rounded-xl bg-[#155DFC] hover:bg-[#1047c7] font-semibold text-white shadow-md shadow-blue-500/20 gap-2"
              >
                <Check className="h-4 w-4" />
                {isEdit ? "سجّل التبديل" : "زيد السلعة"}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => handleSubmit(true)}
                className="w-full h-9 rounded-xl text-xs gap-2 font-medium"
              >
                <Save className="h-3.5 w-3.5 text-slate-500" />
                سجّلها وكملها من بعد
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={() => router.push("/products")}
                className="w-full h-8 text-xs text-slate-500 hover:text-slate-700"
              >
                بلاتي
              </Button>
            </div>

            <p className="text-[10px] text-center text-slate-400 leading-normal">
              ⚠ باقي بلا باز دوني: اللي كتسجل كيمشي ملي تعاود تفتح التطبيق.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
