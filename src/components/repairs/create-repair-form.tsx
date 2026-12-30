"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  Laptop,
  ShieldAlert,
  Calendar,
  Coins,
  CheckCircle2,
  AlertCircle,
  Plus,
  ArrowLeft,
  Camera,
  Paperclip,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useRepairsStore } from "@/stores/repairs-store";
import { usePosStore } from "@/stores/pos-store";
import { formatCurrency } from "@/lib/formatters";
import {
  DEVICE_TYPE_LABELS,
  type DeviceType,
  type RepairPriority,
  type CreateRepairFormData,
} from "@/types/repairs";
import { toast } from "sonner";

const ACCESSORY_OPTIONS = [
  { id: "Chargeur secteur", label: "شارجور" },
  { id: "Sacoche / Housse", label: "ساكوش ولا كوك" },
  { id: "Câble USB", label: "كابل USB" },
  { id: "Coque de protection", label: "كوك ديال الحماية" },
  { id: "Carte mémoire SD", label: "كارط ميموار SD" },
  { id: "Carte SIM", label: "كارط SIM" },
  { id: "Batterie externe", label: "باطري إكسترن" },
  { id: "Boîte d'origine", label: "الكارطونة الأصلية" },
];

export function CreateRepairForm() {
  const router = useRouter();
  const createRepair = useRepairsStore((state) => state.createRepair);
  const getNextRepairNumber = useRepairsStore((state) => state.getNextRepairNumber);
  const technicians = useRepairsStore((state) => state.technicians);
  const customers = usePosStore((state) => state.customers);

  // Form State
  const [customerMode, setCustomerMode] = useState<"existing" | "new">("existing");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");

  // Customer fields
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("+212 ");
  const [customerWhatsapp, setCustomerWhatsapp] = useState("+212 ");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");

  // Device fields
  const [deviceType, setDeviceType] = useState<DeviceType>("laptop");
  const [deviceBrand, setDeviceBrand] = useState("");
  const [deviceModel, setDeviceModel] = useState("");
  const [deviceSerialNumber, setDeviceSerialNumber] = useState("");
  const [deviceImei, setDeviceImei] = useState("");
  const [deviceColor, setDeviceColor] = useState("");
  const [deviceWarranty, setDeviceWarranty] = useState(false);
  const [originalSaleReference, setOriginalSaleReference] = useState("");

  // Specs
  const [ram, setRam] = useState("");
  const [storage, setStorage] = useState("");
  const [processor, setProcessor] = useState("");
  const [capacity, setCapacity] = useState("");

  // Condition
  const [screenCondition, setScreenCondition] = useState("Intact");
  const [chassisCondition, setChassisCondition] = useState("Bon état");
  const [buttonsCondition, setButtonsCondition] = useState("Fonctionnels");
  const [batteryCondition, setBatteryCondition] = useState("Normale");
  const [chargingCondition, setChargingCondition] = useState("Fonctionnelle");
  const [poweredOnAtIntake, setPoweredOnAtIntake] = useState(true);
  const [visibleDamage, setVisibleDamage] = useState("Aucun dommage visible");
  const [otherObservations, setOtherObservations] = useState("");

  // Accessories
  const [selectedAccessories, setSelectedAccessories] = useState<string[]>([]);
  const [accessoriesNotes, setAccessoriesNotes] = useState("");

  // Issue
  const [reportedIssue, setReportedIssue] = useState("");
  const [detailedDescription, setDetailedDescription] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [requestedRepair, setRequestedRepair] = useState("");
  const [initialDiagnosis, setInitialDiagnosis] = useState("");
  const [priority, setPriority] = useState<RepairPriority>("normal");

  // Assignment
  const [technician, setTechnician] = useState(technicians[0] || "Rachid (Atelier)");
  const [receptionDate, setReceptionDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [expectedDiagnosisDate, setExpectedDiagnosisDate] = useState(() =>
    new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  );
  const [estimatedDeliveryDate, setEstimatedDeliveryDate] = useState(() =>
    new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10)
  );
  const previewOrNumber = getNextRepairNumber();
  const [internalNotes, setInternalNotes] = useState("");

  // Financials
  const [diagnosticFee, setDiagnosticFee] = useState<number>(100);
  const [estimatedPartsCost, setEstimatedPartsCost] = useState<number>(300);
  const [estimatedLaborCost, setEstimatedLaborCost] = useState<number>(200);
  const [otherFees, setOtherFees] = useState<number>(0);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [vatRate] = useState<number>(20);
  const [depositReceived, setDepositReceived] = useState<number>(200);

  // Calculations
  const subtotalBrut = diagnosticFee + estimatedPartsCost + estimatedLaborCost + otherFees;
  const safeDiscount = Math.min(subtotalBrut, Math.max(0, discountAmount));
  const estimatedTotalTTC = Math.max(0, subtotalBrut - safeDiscount);
  const estimatedRemaining = Math.max(0, estimatedTotalTTC - depositReceived);

  // Validation status
  const isCustomerValid = customerName.trim().length >= 2 && customerPhone.trim().length >= 8;
  const isDeviceValid = deviceBrand.trim().length > 0 && deviceModel.trim().length > 0;
  const isIssueValid = reportedIssue.trim().length >= 3;
  const isFormComplete = isCustomerValid && isDeviceValid && isIssueValid && technician.length > 0;

  // Handle Customer Selection
  const handleSelectExistingCustomer = (id: string) => {
    setSelectedCustomerId(id);
    const found = customers.find((c) => c.id === id);
    if (found) {
      setCustomerName(found.name);
      setCustomerPhone(found.phone);
      setCustomerWhatsapp(found.phone);
      setCustomerEmail(found.email || "");
    }
  };

  const handleToggleAccessory = (accId: string) => {
    setSelectedAccessories((prev) =>
      prev.includes(accId) ? prev.filter((a) => a !== accId) : [...prev, accId]
    );
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!isCustomerValid) {
      toast.error("كتب سمية الكليان ورقم التيليفون ديالو.");
      return;
    }
    if (!isDeviceValid) {
      toast.error("كتب الماركة والموديل ديال الجهاز.");
      return;
    }
    if (!isIssueValid) {
      toast.error("كتب شنو المشكل اللي قال ليك الكليان.");
      return;
    }

    const payload: CreateRepairFormData = {
      customerId: selectedCustomerId || undefined,
      customerName,
      customerPhone,
      customerWhatsapp,
      customerEmail: customerEmail || undefined,
      customerAddress: customerAddress || undefined,

      deviceType,
      deviceBrand,
      deviceModel,
      deviceSerialNumber: deviceSerialNumber || undefined,
      deviceImei: deviceImei || undefined,
      deviceColor: deviceColor || undefined,
      deviceWarranty,
      originalSaleReference: originalSaleReference || undefined,

      ram: ram || undefined,
      storage: storage || undefined,
      processor: processor || undefined,
      capacity: capacity || undefined,

      screenCondition,
      chassisCondition,
      buttonsCondition,
      batteryCondition,
      chargingCondition,
      poweredOnAtIntake,
      visibleDamage,
      otherObservations: otherObservations || undefined,

      accessoriesList: selectedAccessories,
      accessoriesNotes: accessoriesNotes || undefined,

      reportedIssue,
      detailedDescription,
      symptoms,
      requestedRepair,
      initialDiagnosis: initialDiagnosis || undefined,
      priority,

      technician,
      receptionDate,
      expectedDiagnosisDate,
      estimatedDeliveryDate,
      internalNotes: internalNotes || undefined,

      diagnosticFee,
      estimatedPartsCost,
      estimatedLaborCost,
      otherFees,
      discountAmount: safeDiscount,
      vatRate,
      depositReceived,
    };

    const result = createRepair(payload);

    if (result.success && result.repair) {
      toast.success(
        `الدوسي ${result.repair.repairNumber} تحلّ.`
      );
      router.push(`/repairs/${result.repair.id}`);
    } else {
      toast.error(result.error || "Échec de l'enregistrement du dossier.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Page Title & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/repairs"
            className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors gap-1 mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>رجع للريباراسيون</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            دوسي جديد
          </h1>
          <p className="text-xs text-slate-500">
            حلّ دوسي جديد: سجّل الكليان، الجهاز، حالتو ملي وصل، والثمن التقريبي.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            asChild
            className="text-xs sm:text-sm h-9 border-slate-200"
          >
            <Link href="/repairs">خرج</Link>
          </Button>

          <Button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold h-9 gap-1.5 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            حلّ الدوسي
          </Button>
        </div>
      </div>

      {/* Main 2-Column Grid (8 cols Form / 4 cols Summary) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Form Sections (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* SECTION A — CUSTOMER INFORMATION */}
          <Card className="border-slate-200 shadow-2xs">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3.5 px-4 sm:px-5">
              <CardTitle className="text-sm font-bold text-slate-800 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <User className="h-4 w-4 text-blue-600" />
                  <span>القسم A — الكليان</span>
                </span>
                <span className="text-xs font-normal text-slate-500">
                  1 من 7
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
              {/* Existing vs New toggle */}
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <button
                  type="button"
                  onClick={() => setCustomerMode("existing")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    customerMode === "existing"
                      ? "bg-blue-600 text-white shadow-2xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  ختار كليان قديم
                </button>
                <button
                  type="button"
                  onClick={() => setCustomerMode("new")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    customerMode === "new"
                      ? "bg-blue-600 text-white shadow-2xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  كليان جديد
                </button>
              </div>

              {customerMode === "existing" && (
                <div className="space-y-1.5 bg-blue-50/40 p-3 rounded-xl border border-blue-100">
                  <Label className="text-xs font-semibold text-slate-700">
                    قلّب ف الكليان:
                  </Label>
                  <Select
                    value={selectedCustomerId}
                    onValueChange={handleSelectExistingCustomer}
                  >
                    <SelectTrigger className="h-9 text-xs bg-white border-slate-200">
                      <SelectValue placeholder="ختار كليان مسجّل…" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((c) => (
                        <SelectItem key={c.id} value={c.id} className="text-xs">
                          {c.name} — {c.phone} {c.email ? `(${c.email})` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    السمية كاملة <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    placeholder="مثلا: محمد العلمي"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="h-9 text-xs border-slate-200"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    رقم التيليفون <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    placeholder="+212 661 234 567"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="h-9 text-xs font-mono border-slate-200"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    رقم واتساب (باش تعيّط ليه):
                  </Label>
                  <Input
                    placeholder="+212 661 234 567"
                    value={customerWhatsapp}
                    onChange={(e) => setCustomerWhatsapp(e.target.value)}
                    className="h-9 text-xs font-mono border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    الإيميل (ماشي إجباري):
                  </Label>
                  <Input
                    type="email"
                    placeholder="client@domaine.ma"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="h-9 text-xs border-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">
                  العنوان / المدينة (ماشي إجباري):
                </Label>
                <Input
                  placeholder="مثلا: المعاريف، الدار البيضا"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="h-9 text-xs border-slate-200"
                />
              </div>
            </CardContent>
          </Card>

          {/* SECTION B — DEVICE INFORMATION */}
          <Card className="border-slate-200 shadow-2xs">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3.5 px-4 sm:px-5">
              <CardTitle className="text-sm font-bold text-slate-800 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Laptop className="h-4 w-4 text-blue-600" />
                  <span>القسم B — الجهاز</span>
                </span>
                <span className="text-xs font-normal text-slate-500">
                  2 من 7
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
              <div className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-200 text-amber-900 text-[11px] flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" />
                <span>
                  <strong>قاعدة ديال المحل:</strong> هاد الجهاز ديال الكليان. كيتسجّل ف دوسي ديال الريباراسيون، وما كيدخلش للستوك ديال السلعة اللي كتباع.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    نوع الجهاز <span className="text-rose-500">*</span>
                  </Label>
                  <Select
                    value={deviceType}
                    onValueChange={(val) => setDeviceType(val as DeviceType)}
                  >
                    <SelectTrigger className="h-9 text-xs border-slate-200">
                      <SelectValue placeholder="نوع الجهاز" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(DEVICE_TYPE_LABELS).map(([k, label]) => (
                        <SelectItem key={k} value={k} className="text-xs">
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Marque <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    placeholder="مثلا: HP، Apple، Lenovo، Samsung…"
                    value={deviceBrand}
                    onChange={(e) => setDeviceBrand(e.target.value)}
                    className="h-9 text-xs border-slate-200"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    الموديل بالضبط <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    placeholder="مثلا: EliteBook 840 G7، iPhone 14 Pro…"
                    value={deviceModel}
                    onChange={(e) => setDeviceModel(e.target.value)}
                    className="h-9 text-xs border-slate-200"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    رقم السيري (S/N):
                  </Label>
                  <Input
                    placeholder="مثلا: 5CG01234XYZ"
                    value={deviceSerialNumber}
                    onChange={(e) => setDeviceSerialNumber(e.target.value)}
                    className="h-9 text-xs font-mono border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    رقم IMEI (ديال التيليفون):
                  </Label>
                  <Input
                    placeholder="Ex: 357894123456789"
                    value={deviceImei}
                    onChange={(e) => setDeviceImei(e.target.value)}
                    className="h-9 text-xs font-mono border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    اللون:
                  </Label>
                  <Input
                    placeholder="مثلا: رمادي، كحل، زرق…"
                    value={deviceColor}
                    onChange={(e) => setDeviceColor(e.target.value)}
                    className="h-9 text-xs border-slate-200"
                  />
                </div>
              </div>

              {/* Technical specs conditional on device type */}
              {(deviceType === "laptop" || deviceType === "desktop" || deviceType === "gaming_pc") && (
                <div className="p-3 bg-slate-50/60 rounded-xl border border-slate-200 space-y-2">
                  <span className="font-semibold text-xs text-slate-800 block">
                    معلومات البيسي:
                  </span>
                  <div className="grid grid-cols-3 gap-3">
                    <Input
                      placeholder="البروسيسور"
                      value={processor}
                      onChange={(e) => setProcessor(e.target.value)}
                      className="h-8 text-xs bg-white"
                    />
                    <Input
                      placeholder="الرام (16 Go)"
                      value={ram}
                      onChange={(e) => setRam(e.target.value)}
                      className="h-8 text-xs bg-white"
                    />
                    <Input
                      placeholder="الديسك (512 Go)"
                      value={storage}
                      onChange={(e) => setStorage(e.target.value)}
                      className="h-8 text-xs bg-white"
                    />
                  </div>
                </div>
              )}

              {deviceType === "smartphone" && (
                <div className="p-3 bg-slate-50/60 rounded-xl border border-slate-200 space-y-2">
                  <span className="font-semibold text-xs text-slate-800 block">
                    معلومات التيليفون:
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      placeholder="السعة (128 Go)"
                      value={capacity}
                      onChange={(e) => setCapacity(e.target.value)}
                      className="h-8 text-xs bg-white"
                    />
                    <Input
                      placeholder="رقم التشيكي ولا الفاتورة (إلا شراه من عندك)"
                      value={originalSaleReference}
                      onChange={(e) => setOriginalSaleReference(e.target.value)}
                      className="h-8 text-xs bg-white"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-2 pt-1">
                <Checkbox
                  id="dev-warranty"
                  checked={deviceWarranty}
                  onCheckedChange={(c) => setDeviceWarranty(Boolean(c))}
                />
                <Label
                  htmlFor="dev-warranty"
                  className="text-xs font-medium text-slate-700 cursor-pointer"
                >
                  مازال ف الݣارانتي (ديال المصنع ولا ديال المحل)
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* SECTION C — DEVICE CONDITION & SAFETY */}
          <Card className="border-slate-200 shadow-2xs">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3.5 px-4 sm:px-5">
              <CardTitle className="text-sm font-bold text-slate-800 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Camera className="h-4 w-4 text-blue-600" />
                  <span>القسم C — حالة الجهاز ملي وصل</span>
                </span>
                <span className="text-xs font-normal text-slate-500">
                  3 من 7
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
              {/* Security Banner */}
              <div className="p-3 rounded-xl bg-blue-50/80 border border-blue-200 text-blue-900 text-xs flex items-start gap-2.5">
                <ShieldAlert className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <strong>الأمان والسرية:</strong> ما تطلبش من الكليان الكود، الموط دو پاس ولا الشيما ديال الحل، وما تكتبهومش هنا.
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    الإيكران:
                  </Label>
                  <Select
                    value={screenCondition}
                    onValueChange={setScreenCondition}
                  >
                    <SelectTrigger className="h-9 text-xs border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Intact" className="text-xs">ما فيه والو</SelectItem>
                      <SelectItem value="Rayures légères" className="text-xs">شوية ديال الخدوش عادي</SelectItem>
                      <SelectItem value="Vitre fissurée" className="text-xs">الزاج مشقوق (التاكتيل خدام)</SelectItem>
                      <SelectItem value="Dalle OLED/LCD brisée" className="text-xs">الإيكران متهرس (بقع ولا خطوط)</SelectItem>
                      <SelectItem value="Écran noir" className="text-xs">الإيكران كحل، ما كيورّي والو</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    الشاسي:
                  </Label>
                  <Select
                    value={chassisCondition}
                    onValueChange={setChassisCondition}
                  >
                    <SelectTrigger className="h-9 text-xs border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Bon état" className="text-xs">حالة مزيانة</SelectItem>
                      <SelectItem value="Traces d'usure normales" className="text-xs">شوية ديال التهراس عادي</SelectItem>
                      <SelectItem value="Coins enfoncés / Chocs" className="text-xs">الركنات داخلين من ضربة</SelectItem>
                      <SelectItem value="Châssis voilé / Tordu" className="text-xs">الشاسي معوّج</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    البطارية:
                  </Label>
                  <Select
                    value={batteryCondition}
                    onValueChange={setBatteryCondition}
                  >
                    <SelectTrigger className="h-9 text-xs border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Normale" className="text-xs">عادية</SelectItem>
                      <SelectItem value="Faible autonomie" className="text-xs">ما كتقادش بزاف</SelectItem>
                      <SelectItem value="Gonflée" className="text-xs">البطارية منفوخة (مستعجل)</SelectItem>
                      <SelectItem value="Hors service" className="text-xs">البطارية خاسرة ولا ما كتبانش</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    البوطونات:
                  </Label>
                  <Select
                    value={buttonsCondition}
                    onValueChange={setButtonsCondition}
                  >
                    <SelectTrigger className="h-9 text-xs border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Fonctionnels" className="text-xs">كاملين خدامين</SelectItem>
                      <SelectItem value="Bouton Power dur" className="text-xs">بوطون الطفي قاسح ولا داخل</SelectItem>
                      <SelectItem value="Volume HS" className="text-xs">بوطونات الصوت خاسرين</SelectItem>
                      <SelectItem value="Clavier défaillant" className="text-xs">بوطونات الكلافيي ناقصين ولا مقفولين</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    بلاصة الشارجور:
                  </Label>
                  <Select
                    value={chargingCondition}
                    onValueChange={setChargingCondition}
                  >
                    <SelectTrigger className="h-9 text-xs border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Fonctionnelle" className="text-xs">كيشرجي عادي</SelectItem>
                      <SelectItem value="Faux contact port" className="text-xs">البورط كيقطع</SelectItem>
                      <SelectItem value="Ne charge pas" className="text-xs">ما كيشرجيش بالمرة</SelectItem>
                      <SelectItem value="Port cassé" className="text-xs">البورط متقلّع ولا متهرس</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <Checkbox
                  id="dev-power"
                  checked={poweredOnAtIntake}
                  onCheckedChange={(c) => setPoweredOnAtIntake(Boolean(c))}
                />
                <Label
                  htmlFor="dev-power"
                  className="text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  الجهاز كان كيشعل وكيخدم ملي وصل للمحل
                </Label>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">
                  العطب اللي كيبان:
                </Label>
                <Input
                  placeholder="مثلا: شقّ ف الركنة اليمنى، خدش ف الغطا ديال اللور…"
                  value={visibleDamage}
                  onChange={(e) => setVisibleDamage(e.target.value)}
                  className="h-9 text-xs border-slate-200"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">
                  ملاحظات أخرى:
                </Label>
                <Textarea
                  placeholder="ملاحظات أخرى على حالة الجهاز، شفتيها مع الكليان…"
                  value={otherObservations}
                  onChange={(e) => setOtherObservations(e.target.value)}
                  className="min-h-[50px] text-xs border-slate-200"
                />
              </div>
            </CardContent>
          </Card>

          {/* SECTION D — ACCESSORIES LEFT */}
          <Card className="border-slate-200 shadow-2xs">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3.5 px-4 sm:px-5">
              <CardTitle className="text-sm font-bold text-slate-800 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Paperclip className="h-4 w-4 text-blue-600" />
                  <span>القسم D — الحوايج اللي خلّا معاه</span>
                </span>
                <span className="text-xs font-normal text-slate-500">
                  4 من 7
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-3 text-xs">
              <p className="text-slate-500">
                عمّر الخانات ديال الحوايج اللي خلّا معاه. غادي يتكتبو ف التشيكي:
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {ACCESSORY_OPTIONS.map((acc) => {
                  const isChecked = selectedAccessories.includes(acc.id);
                  return (
                    <div
                      key={acc.id}
                      onClick={() => handleToggleAccessory(acc.id)}
                      className={`flex items-center space-x-2 p-2.5 rounded-xl border transition-all cursor-pointer ${
                        isChecked
                          ? "bg-blue-50/80 border-blue-500 font-semibold text-blue-900"
                          : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <Checkbox
                        id={`acc-${acc.id}`}
                        checked={isChecked}
                        onCheckedChange={() => handleToggleAccessory(acc.id)}
                      />
                      <Label
                        htmlFor={`acc-${acc.id}`}
                        className="text-xs cursor-pointer select-none"
                      >
                        {acc.label}
                      </Label>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-1 pt-1">
                <Label className="text-xs text-slate-600">
                  تفاصيل على الحوايج (الماركة، الحالة):
                </Label>
                <Input
                  placeholder="مثلا: شارجور Apple USB-C 30W بيض، ساكوش HP كحلة…"
                  value={accessoriesNotes}
                  onChange={(e) => setAccessoriesNotes(e.target.value)}
                  className="h-8 text-xs border-slate-200"
                />
              </div>
            </CardContent>
          </Card>

          {/* SECTION E — REPORTED ISSUE */}
          <Card className="border-slate-200 shadow-2xs">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3.5 px-4 sm:px-5">
              <CardTitle className="text-sm font-bold text-slate-800 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-rose-600" />
                  <span>القسم E — المشكل وأول نظرة</span>
                </span>
                <span className="text-xs font-normal text-slate-500">
                  5 من 7
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    شنو قال ليك الكليان <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    placeholder="مثلا: ما بقاش كيقلع، كيسخون وكيطفى، الإيكران متهرس…"
                    value={reportedIssue}
                    onChange={(e) => setReportedIssue(e.target.value)}
                    className="h-9 text-xs border-slate-200 font-medium"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    مستعجل ولا لا:
                  </Label>
                  <Select
                    value={priority}
                    onValueChange={(val) => setPriority(val as RepairPriority)}
                  >
                    <SelectTrigger className="h-9 text-xs border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low" className="text-xs">ما مستعجلش</SelectItem>
                      <SelectItem value="normal" className="text-xs">عادي</SelectItem>
                      <SelectItem value="urgent" className="text-xs font-semibold text-rose-600">
                        مستعجل
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">
                  الشرح كامل:
                </Label>
                <Textarea
                  placeholder="كيفاش وقع (طاح، دخل ليه الما، كوران)، شحال من مرة، واش كيصوّت…"
                  value={detailedDescription}
                  onChange={(e) => setDetailedDescription(e.target.value)}
                  className="min-h-[60px] text-xs border-slate-200"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">
                  شنو شفتي نتا ف المحل:
                </Label>
                <Input
                  placeholder="مثلا: الإيكران كحل، الضو كيشعل 3 مرات، الفونتيلاتور كيدور بزاف…"
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  className="h-8 text-xs border-slate-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    شنو طلب منك الكليان:
                  </Label>
                  <Input
                    placeholder="مثلا: صاوب سيركوي ديال الشارج، بدّل الإيكران…"
                    value={requestedRepair}
                    onChange={(e) => setRequestedRepair(e.target.value)}
                    className="h-8 text-xs border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    أول نظرة ديالك:
                  </Label>
                  <Input
                    placeholder="مثلا: يمكن كور سيركوي، الإيكران خاسر…"
                    value={initialDiagnosis}
                    onChange={(e) => setInitialDiagnosis(e.target.value)}
                    className="h-8 text-xs border-slate-200"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SECTION F — ASSIGNMENT & SCHEDULING */}
          <Card className="border-slate-200 shadow-2xs">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3.5 px-4 sm:px-5">
              <CardTitle className="text-sm font-bold text-slate-800 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-blue-600" />
                  <span>القسم F — شكون غادي يصاوبو وإمتا</span>
                </span>
                <span className="text-xs font-normal text-slate-500">
                  6 من 7
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    شكون غادي يصاوبو <span className="text-rose-500">*</span>
                  </Label>
                  <Select value={technician} onValueChange={setTechnician}>
                    <SelectTrigger className="h-9 text-xs border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {technicians.map((t) => (
                        <SelectItem key={t} value={t} className="text-xs">
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    وصل نهار:
                  </Label>
                  <Input
                    type="date"
                    value={receptionDate}
                    onChange={(e) => setReceptionDate(e.target.value)}
                    className="h-9 text-xs font-mono border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    غادي نشوفوه نهار:
                  </Label>
                  <Input
                    type="date"
                    value={expectedDiagnosisDate}
                    onChange={(e) => setExpectedDiagnosisDate(e.target.value)}
                    className="h-9 text-xs font-mono border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    غادي يخرج نهار:
                  </Label>
                  <Input
                    type="date"
                    value={estimatedDeliveryDate}
                    onChange={(e) => setEstimatedDeliveryDate(e.target.value)}
                    className="h-9 text-xs font-mono border-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">
                  ملاحظات داخلية (غير ليك):
                </Label>
                <Textarea
                  placeholder="معلومات غير ليك وللريباراتور…"
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  className="min-h-[50px] text-xs border-slate-200"
                />
              </div>
            </CardContent>
          </Card>

          {/* SECTION G — FINANCIAL ESTIMATE */}
          <Card className="border-slate-200 shadow-2xs">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3.5 px-4 sm:px-5">
              <CardTitle className="text-sm font-bold text-slate-800 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Coins className="h-4 w-4 text-emerald-600" />
                  <span>القسم G — الثمن والأفانس (DH)</span>
                </span>
                <span className="text-xs font-normal text-slate-500">
                  7 من 7
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-slate-600">
                    ثمن الكشف:
                  </Label>
                  <Input
                    type="number"
                    min={0}
                    value={diagnosticFee}
                    onChange={(e) => setDiagnosticFee(parseFloat(e.target.value) || 0)}
                    className="h-8 text-xs font-mono border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-slate-600">
                    ثمن القطع:
                  </Label>
                  <Input
                    type="number"
                    min={0}
                    value={estimatedPartsCost}
                    onChange={(e) => setEstimatedPartsCost(parseFloat(e.target.value) || 0)}
                    className="h-8 text-xs font-mono border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-slate-600">
                    اليد العاملة:
                  </Label>
                  <Input
                    type="number"
                    min={0}
                    value={estimatedLaborCost}
                    onChange={(e) => setEstimatedLaborCost(parseFloat(e.target.value) || 0)}
                    className="h-8 text-xs font-mono border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-slate-600">
                    مصاريف أخرى:
                  </Label>
                  <Input
                    type="number"
                    min={0}
                    value={otherFees}
                    onChange={(e) => setOtherFees(parseFloat(e.target.value) || 0)}
                    className="h-8 text-xs font-mono border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-slate-600">
                    الريميز (DH):
                  </Label>
                  <Input
                    type="number"
                    min={0}
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(parseFloat(e.target.value) || 0)}
                    className="h-8 text-xs font-mono border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-emerald-700">
                    الأفانس اللي خدا (كاش):
                  </Label>
                  <Input
                    type="number"
                    min={0}
                    value={depositReceived}
                    onChange={(e) => setDepositReceived(parseFloat(e.target.value) || 0)}
                    className="h-8 text-xs font-mono font-bold text-emerald-700 border-emerald-200 bg-emerald-50/40"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Sticky Summary Panel (4 cols) */}
        <div className="lg:col-span-4 sticky top-6 space-y-5">
          <Card className="border-slate-200 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-900 text-white py-4 px-5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
                    نظرة على التشيكي
                  </span>
                  <div className="text-xl font-mono font-black tracking-tight text-white mt-0.5">
                    {previewOrNumber}
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className="bg-blue-600/30 text-blue-300 border-blue-500/50 text-[11px] font-semibold"
                >
                  المرحلة: وصل للمحل
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="p-5 space-y-4 text-xs">
              {/* Summary Items */}
              <div className="space-y-2.5 divide-y divide-slate-100">
                <div className="flex justify-between items-start pt-1">
                  <span className="text-slate-500">الكليان:</span>
                  <span className="font-bold text-slate-800 text-right">
                    {customerName || "Non renseigné"}
                  </span>
                </div>

                <div className="flex justify-between items-start pt-2">
                  <span className="text-slate-500">التيليفون:</span>
                  <span className="font-mono text-slate-700">
                    {customerPhone.trim() || "-"}
                  </span>
                </div>

                <div className="flex justify-between items-start pt-2">
                  <span className="text-slate-500">الجهاز:</span>
                  <span className="font-semibold text-slate-800 text-right">
                    {deviceBrand} {deviceModel || "-"}
                  </span>
                </div>

                <div className="flex justify-between items-start pt-2">
                  <span className="text-slate-500">المشكل:</span>
                  <span className="font-medium text-slate-700 text-right max-w-[180px] truncate">
                    {reportedIssue || "-"}
                  </span>
                </div>

                <div className="flex justify-between items-start pt-2">
                  <span className="text-slate-500">مستعجل:</span>
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-bold ${
                      priority === "urgent"
                        ? "bg-rose-50 text-rose-700 border-rose-200"
                        : "bg-blue-50 text-blue-700 border-blue-200"
                    }`}
                  >
                    {priority === "urgent" ? "Urgente" : "Normale"}
                  </Badge>
                </div>

                <div className="flex justify-between items-start pt-2">
                  <span className="text-slate-500">الريباراتور:</span>
                  <span className="text-slate-800 font-medium">
                    {technician}
                  </span>
                </div>
              </div>

              {/* Financial Box */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between text-slate-600">
                  <span>الثمن كامل تقريبا:</span>
                  <span className="whitespace-nowrap font-mono font-bold tabular-nums text-slate-900">
                    {formatCurrency(estimatedTotalTTC)}
                  </span>
                </div>

                {depositReceived > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>الأفانس:</span>
                    <span className="whitespace-nowrap font-mono font-semibold tabular-nums">
                      -{formatCurrency(depositReceived)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between pt-2 border-t border-slate-200 font-bold text-sm">
                  <span className="text-slate-800">باقي عليه تقريبا:</span>
                  <span className="whitespace-nowrap font-mono tabular-nums text-blue-600">
                    {formatCurrency(estimatedRemaining)}
                  </span>
                </div>
              </div>

              {/* Requirement Checklist */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  واش كمّلتي كلشي:
                </span>
                <div className="space-y-1 text-[11px]">
                  <div className="flex items-center gap-2">
                    {isCustomerValid ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                    )}
                    <span className={isCustomerValid ? "text-slate-700" : "text-amber-700"}>
                      معلومات الكليان كاملة
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {isDeviceValid ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                    )}
                    <span className={isDeviceValid ? "text-slate-700" : "text-amber-700"}>
                      الماركة والموديل
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {isIssueValid ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                    )}
                    <span className={isIssueValid ? "text-slate-700" : "text-amber-700"}>
                      شنو قال ليك الكليان
                    </span>
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 space-y-2">
                <Button
                  type="submit"
                  disabled={!isFormComplete}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs h-10 shadow-sm"
                >
                  <Plus className="h-4 w-4 mr-1.5" />
                  حلّ الدوسي
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  asChild
                  className="w-full text-xs h-9 border-slate-200"
                >
                  <Link href="/repairs">خرج</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
