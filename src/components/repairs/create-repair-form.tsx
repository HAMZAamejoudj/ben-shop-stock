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
  { id: "Chargeur secteur", label: "Chargeur secteur" },
  { id: "Sacoche / Housse", label: "Sacoche / Housse" },
  { id: "Câble USB", label: "Câble USB" },
  { id: "Coque de protection", label: "Coque de protection" },
  { id: "Carte mémoire SD", label: "Carte mémoire SD" },
  { id: "Carte SIM", label: "Carte SIM" },
  { id: "Batterie externe", label: "Batterie externe" },
  { id: "Boîte d'origine", label: "Boîte d'origine" },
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
      toast.error("Veuillez renseigner le nom et le téléphone du client.");
      return;
    }
    if (!isDeviceValid) {
      toast.error("Veuillez indiquer la marque et le modèle de l'appareil.");
      return;
    }
    if (!isIssueValid) {
      toast.error("Veuillez spécifier la panne déclarée.");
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
        `Ordre de réparation ${result.repair.repairNumber} créé avec succès !`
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
            <span>Retour aux réparations</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Nouvelle réparation
          </h1>
          <p className="text-xs text-slate-500">
            Création d&apos;ordre de réparation (OR), état des lieux à la réception et devis préliminaire.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            asChild
            className="text-xs sm:text-sm h-9 border-slate-200"
          >
            <Link href="/repairs">Annuler</Link>
          </Button>

          <Button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold h-9 gap-1.5 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            Créer l&apos;ordre de réparation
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
                  <span>Section A — Informations Client</span>
                </span>
                <span className="text-xs font-normal text-slate-500">
                  Étape 1/7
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
                  Sélectionner un client existant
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
                  Nouveau client / Passage comptoir
                </button>
              </div>

              {customerMode === "existing" && (
                <div className="space-y-1.5 bg-blue-50/40 p-3 rounded-xl border border-blue-100">
                  <Label className="text-xs font-semibold text-slate-700">
                    Rechercher dans le fichier client :
                  </Label>
                  <Select
                    value={selectedCustomerId}
                    onValueChange={handleSelectExistingCustomer}
                  >
                    <SelectTrigger className="h-9 text-xs bg-white border-slate-200">
                      <SelectValue placeholder="Choisir un client enregistré..." />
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
                    Nom complet du client <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    placeholder="Ex: Mohamed Alami"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="h-9 text-xs border-slate-200"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Téléphone principal <span className="text-rose-500">*</span>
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
                    Numéro WhatsApp (Notifications) :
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
                    Adresse email (optionnel) :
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
                  Adresse de résidence / Ville (optionnel) :
                </Label>
                <Input
                  placeholder="Ex: Maarif, Casablanca"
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
                  <span>Section B — Informations sur l&apos;Appareil</span>
                </span>
                <span className="text-xs font-normal text-slate-500">
                  Étape 2/7
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
              <div className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-200 text-amber-900 text-[11px] flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-amber-600 shrink-0" />
                <span>
                  <strong>Règle d&apos;intégrité magasin :</strong> Cet appareil déposé appartient au client. Il est enregistré sous un dossier de maintenance atelier et n&apos;est pas injecté dans le stock commercial vendable.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Type d&apos;appareil <span className="text-rose-500">*</span>
                  </Label>
                  <Select
                    value={deviceType}
                    onValueChange={(val) => setDeviceType(val as DeviceType)}
                  >
                    <SelectTrigger className="h-9 text-xs border-slate-200">
                      <SelectValue placeholder="Type d'appareil" />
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
                    placeholder="Ex: HP, Apple, Lenovo, Samsung..."
                    value={deviceBrand}
                    onChange={(e) => setDeviceBrand(e.target.value)}
                    className="h-9 text-xs border-slate-200"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Modèle précis <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    placeholder="Ex: EliteBook 840 G7, iPhone 14 Pro..."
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
                    Numéro de série (S/N) :
                  </Label>
                  <Input
                    placeholder="Ex: 5CG01234XYZ"
                    value={deviceSerialNumber}
                    onChange={(e) => setDeviceSerialNumber(e.target.value)}
                    className="h-9 text-xs font-mono border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Numéro IMEI (Smartphone) :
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
                    Couleur :
                  </Label>
                  <Input
                    placeholder="Ex: Gris Sidéral, Noir, Bleu..."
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
                    Configuration technique (PC) :
                  </span>
                  <div className="grid grid-cols-3 gap-3">
                    <Input
                      placeholder="Processeur (ex: Core i7-10610U)"
                      value={processor}
                      onChange={(e) => setProcessor(e.target.value)}
                      className="h-8 text-xs bg-white"
                    />
                    <Input
                      placeholder="RAM (ex: 16 Go DDR4)"
                      value={ram}
                      onChange={(e) => setRam(e.target.value)}
                      className="h-8 text-xs bg-white"
                    />
                    <Input
                      placeholder="Stockage (ex: 512 Go SSD)"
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
                    Attributs téléphone :
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      placeholder="Capacité stockage (ex: 128 Go, 256 Go)"
                      value={capacity}
                      onChange={(e) => setCapacity(e.target.value)}
                      className="h-8 text-xs bg-white"
                    />
                    <Input
                      placeholder="Réf ticket/facture Ben Alla Info (si acheté ici)"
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
                  Appareil sous garantie constructeur ou SAV magasin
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
                  <span>Section C — État des Lieux Physique à la Réception</span>
                </span>
                <span className="text-xs font-normal text-slate-500">
                  Étape 3/7
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
              {/* Security Banner */}
              <div className="p-3 rounded-xl bg-blue-50/80 border border-blue-200 text-blue-900 text-xs flex items-start gap-2.5">
                <ShieldAlert className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Sécurité & Confidentialité des Données :</strong> Conformément à la politique Ben Alla Info, ne demandez ni ne stockez jamais en clair les mots de passe, codes PIN ou schémas de déverrouillage du client.
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    État de l&apos;écran / Dalle :
                  </Label>
                  <Select
                    value={screenCondition}
                    onValueChange={setScreenCondition}
                  >
                    <SelectTrigger className="h-9 text-xs border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Intact" className="text-xs">Intact (aucun dommage)</SelectItem>
                      <SelectItem value="Rayures légères" className="text-xs">Rayures légères d&apos;usage</SelectItem>
                      <SelectItem value="Vitre fissurée" className="text-xs">Vitre fissurée (tactile ok)</SelectItem>
                      <SelectItem value="Dalle OLED/LCD brisée" className="text-xs">Dalle OLED/LCD brisée (taches/lignes)</SelectItem>
                      <SelectItem value="Écran noir" className="text-xs">Écran noir / pas d&apos;affichage</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    État du châssis / Coque :
                  </Label>
                  <Select
                    value={chassisCondition}
                    onValueChange={setChassisCondition}
                  >
                    <SelectTrigger className="h-9 text-xs border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Bon état" className="text-xs">Bon état général</SelectItem>
                      <SelectItem value="Traces d'usure normales" className="text-xs">Traces d&apos;usure normales</SelectItem>
                      <SelectItem value="Coins enfoncés / Chocs" className="text-xs">Coins enfoncés suite à choc</SelectItem>
                      <SelectItem value="Châssis voilé / Tordu" className="text-xs">Châssis voilé / déformé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    État de la batterie :
                  </Label>
                  <Select
                    value={batteryCondition}
                    onValueChange={setBatteryCondition}
                  >
                    <SelectTrigger className="h-9 text-xs border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Normale" className="text-xs">Normale</SelectItem>
                      <SelectItem value="Faible autonomie" className="text-xs">Faible autonomie</SelectItem>
                      <SelectItem value="Gonflée" className="text-xs">Batterie gonflée (urgent)</SelectItem>
                      <SelectItem value="Hors service" className="text-xs">Batterie HS / non reconnue</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Boutons physiques & touches :
                  </Label>
                  <Select
                    value={buttonsCondition}
                    onValueChange={setButtonsCondition}
                  >
                    <SelectTrigger className="h-9 text-xs border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Fonctionnels" className="text-xs">Tous fonctionnels</SelectItem>
                      <SelectItem value="Bouton Power dur" className="text-xs">Bouton Power dur / enfoncé</SelectItem>
                      <SelectItem value="Volume HS" className="text-xs">Touches volume défectueuses</SelectItem>
                      <SelectItem value="Clavier défaillant" className="text-xs">Touches clavier manquantes ou bloquées</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    État de charge / Connecteur :
                  </Label>
                  <Select
                    value={chargingCondition}
                    onValueChange={setChargingCondition}
                  >
                    <SelectTrigger className="h-9 text-xs border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Fonctionnelle" className="text-xs">Charge normale</SelectItem>
                      <SelectItem value="Faux contact port" className="text-xs">Faux contact sur le port</SelectItem>
                      <SelectItem value="Ne charge pas" className="text-xs">Ne charge pas du tout</SelectItem>
                      <SelectItem value="Port cassé" className="text-xs">Port physique arraché / cassé</SelectItem>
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
                  Appareil allumé et réactif au moment du dépôt au comptoir
                </Label>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">
                  Dommages visibles ou marques constatées :
                </Label>
                <Input
                  placeholder="Ex: Fissure coin droit, rayure sur capot arrière..."
                  value={visibleDamage}
                  onChange={(e) => setVisibleDamage(e.target.value)}
                  className="h-9 text-xs border-slate-200"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">
                  Autres observations préalables :
                </Label>
                <Textarea
                  placeholder="Notes complémentaires sur l'état physique constaté conjointement avec le client..."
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
                  <span>Section D — Accessoires Déposés avec l&apos;Appareil</span>
                </span>
                <span className="text-xs font-normal text-slate-500">
                  Étape 4/7
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-3 text-xs">
              <p className="text-slate-500">
                Cochez les éléments laissés par le client. Ils figureront sur le bon de prise en charge :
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
                  Précisions sur les accessoires (marques, état) :
                </Label>
                <Input
                  placeholder="Ex: Chargeur Apple USB-C 30W blanc, sacoche HP noire..."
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
                  <span>Section E — Panne Déclarée & Diagnostic Initial</span>
                </span>
                <span className="text-xs font-normal text-slate-500">
                  Étape 5/7
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Panne principale déclarée <span className="text-rose-500">*</span>
                  </Label>
                  <Input
                    placeholder="Ex: Ne s'allume plus du tout, surchauffe et s'éteint, écran cassé..."
                    value={reportedIssue}
                    onChange={(e) => setReportedIssue(e.target.value)}
                    className="h-9 text-xs border-slate-200 font-medium"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Niveau de priorité :
                  </Label>
                  <Select
                    value={priority}
                    onValueChange={(val) => setPriority(val as RepairPriority)}
                  >
                    <SelectTrigger className="h-9 text-xs border-slate-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low" className="text-xs">Faible (Délai souple)</SelectItem>
                      <SelectItem value="normal" className="text-xs">Normale (Standard atelier)</SelectItem>
                      <SelectItem value="urgent" className="text-xs font-semibold text-rose-600">
                        Urgente (Client prioritaire)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">
                  Description détaillée des symptômes :
                </Label>
                <Textarea
                  placeholder="Circonstances de la panne (chute, liquide, surtension), fréquence du problème, bruits anormaux..."
                  value={detailedDescription}
                  onChange={(e) => setDetailedDescription(e.target.value)}
                  className="min-h-[60px] text-xs border-slate-200"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-slate-700">
                  Symptômes visibles constatés au comptoir :
                </Label>
                <Input
                  placeholder="Ex: Écran noir, LED clignote blanc 3x, ventilateur tourne à 100%..."
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  className="h-8 text-xs border-slate-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Intervention demandée par le client :
                  </Label>
                  <Input
                    placeholder="Ex: Réparation circuit de charge, remplacement écran..."
                    value={requestedRepair}
                    onChange={(e) => setRequestedRepair(e.target.value)}
                    className="h-8 text-xs border-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Diagnostic préliminaire comptoir :
                  </Label>
                  <Input
                    placeholder="Ex: Suspicion court-circuit primaire, dalle HS..."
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
                  <span>Section F — Affectation Atelier & Calendrier</span>
                </span>
                <span className="text-xs font-normal text-slate-500">
                  Étape 6/7
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <Label className="text-xs font-semibold text-slate-700">
                    Technicien assigné <span className="text-rose-500">*</span>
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
                    Date de dépôt :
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
                    Diagnostic prévu le :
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
                    Livraison estimée :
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
                  Notes internes d&apos;atelier (confidentiel) :
                </Label>
                <Textarea
                  placeholder="Informations réservées aux techniciens et à l'encadrement atelier..."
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
                  <span>Section G — Estimation Financière & Acompte (DH)</span>
                </span>
                <span className="text-xs font-normal text-slate-500">
                  Étape 7/7
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-slate-600">
                    Frais diagnostic :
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
                    Coût estimé pièces :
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
                    Main-d&apos;œuvre estimée :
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
                    Autres frais :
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
                    Remise commerciale accordée (DH) :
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
                    Acompte perçu à l&apos;accueil (Espèces) :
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
                    Prévisualisation OR
                  </span>
                  <div className="text-xl font-mono font-black tracking-tight text-white mt-0.5">
                    {previewOrNumber}
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className="bg-blue-600/30 text-blue-300 border-blue-500/50 text-[11px] font-semibold"
                >
                  Statut : Reçu
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="p-5 space-y-4 text-xs">
              {/* Summary Items */}
              <div className="space-y-2.5 divide-y divide-slate-100">
                <div className="flex justify-between items-start pt-1">
                  <span className="text-slate-500">Client :</span>
                  <span className="font-bold text-slate-800 text-right">
                    {customerName || "Non renseigné"}
                  </span>
                </div>

                <div className="flex justify-between items-start pt-2">
                  <span className="text-slate-500">Téléphone :</span>
                  <span className="font-mono text-slate-700">
                    {customerPhone.trim() || "-"}
                  </span>
                </div>

                <div className="flex justify-between items-start pt-2">
                  <span className="text-slate-500">Appareil :</span>
                  <span className="font-semibold text-slate-800 text-right">
                    {deviceBrand} {deviceModel || "-"}
                  </span>
                </div>

                <div className="flex justify-between items-start pt-2">
                  <span className="text-slate-500">Panne :</span>
                  <span className="font-medium text-slate-700 text-right max-w-[180px] truncate">
                    {reportedIssue || "-"}
                  </span>
                </div>

                <div className="flex justify-between items-start pt-2">
                  <span className="text-slate-500">Priorité :</span>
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
                  <span className="text-slate-500">Technicien :</span>
                  <span className="text-slate-800 font-medium">
                    {technician}
                  </span>
                </div>
              </div>

              {/* Financial Box */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between text-slate-600">
                  <span>Devis total estimé (TTC) :</span>
                  <span className="font-mono font-bold text-slate-900">
                    {formatCurrency(estimatedTotalTTC)}
                  </span>
                </div>

                {depositReceived > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Acompte initial encaissé :</span>
                    <span className="font-mono font-semibold">
                      -{formatCurrency(depositReceived)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between pt-2 border-t border-slate-200 font-bold text-sm">
                  <span className="text-slate-800">Reste estimé :</span>
                  <span className="font-mono text-blue-600">
                    {formatCurrency(estimatedRemaining)}
                  </span>
                </div>
              </div>

              {/* Requirement Checklist */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Vérification des prérequis :
                </span>
                <div className="space-y-1 text-[11px]">
                  <div className="flex items-center gap-2">
                    {isCustomerValid ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                    )}
                    <span className={isCustomerValid ? "text-slate-700" : "text-amber-700"}>
                      Coordonnées client complètes
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {isDeviceValid ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                    )}
                    <span className={isDeviceValid ? "text-slate-700" : "text-amber-700"}>
                      Marque et modèle renseignés
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {isIssueValid ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                    )}
                    <span className={isIssueValid ? "text-slate-700" : "text-amber-700"}>
                      Panne principale déclarée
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
                  Créer l&apos;ordre de réparation
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  asChild
                  className="w-full text-xs h-9 border-slate-200"
                >
                  <Link href="/repairs">Annuler</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
