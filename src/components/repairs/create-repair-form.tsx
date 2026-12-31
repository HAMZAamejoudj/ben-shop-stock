"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRepairsStore } from "@/stores/repairs-store";
import { usePosStore } from "@/stores/pos-store";
import {
  type DeviceType,
  type RepairPriority,
  type CreateRepairFormData,
} from "@/types/repairs";
import { useLocale } from "@/lib/i18n";
import { toast } from "sonner";
import { CustomerSection } from "./create-repair-customer";
import { DeviceSection } from "./create-repair-device";
import { ConditionSection, AccessoriesSection } from "./create-repair-condition-accessories";
import { IssueSection, ScheduleSection } from "./create-repair-issue-schedule";
import { QuoteSection } from "./create-repair-quote";
import { CreateRepairSummary } from "./create-repair-summary";

export function CreateRepairForm() {
  const { t } = useLocale();
  const router = useRouter();
  const createRepair = useRepairsStore((state) => state.createRepair);
  const getNextRepairNumber = useRepairsStore((state) => state.getNextRepairNumber);
  const technicians = useRepairsStore((state) => state.technicians);
  const customers = usePosStore((state) => state.customers);

  const [customerMode, setCustomerMode] = useState<"existing" | "new">("existing");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("");

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("+212 ");
  const [customerWhatsapp, setCustomerWhatsapp] = useState("+212 ");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");

  const [deviceType, setDeviceType] = useState<DeviceType>("laptop");
  const [deviceBrand, setDeviceBrand] = useState("");
  const [deviceModel, setDeviceModel] = useState("");
  const [deviceSerialNumber, setDeviceSerialNumber] = useState("");
  const [deviceImei, setDeviceImei] = useState("");
  const [deviceColor, setDeviceColor] = useState("");
  const [deviceWarranty, setDeviceWarranty] = useState(false);
  const [originalSaleReference, setOriginalSaleReference] = useState("");

  const [ram, setRam] = useState("");
  const [storage, setStorage] = useState("");
  const [processor, setProcessor] = useState("");
  const [capacity, setCapacity] = useState("");

  const [screenCondition, setScreenCondition] = useState("Intact");
  const [chassisCondition, setChassisCondition] = useState("Bon état");
  const [buttonsCondition, setButtonsCondition] = useState("Fonctionnels");
  const [batteryCondition, setBatteryCondition] = useState("Normale");
  const [chargingCondition, setChargingCondition] = useState("Fonctionnelle");
  const [poweredOnAtIntake, setPoweredOnAtIntake] = useState(true);
  const [visibleDamage, setVisibleDamage] = useState("Aucun dommage visible");
  const [otherObservations, setOtherObservations] = useState("");

  const [selectedAccessories, setSelectedAccessories] = useState<string[]>([]);
  const [accessoriesNotes, setAccessoriesNotes] = useState("");

  const [reportedIssue, setReportedIssue] = useState("");
  const [detailedDescription, setDetailedDescription] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [requestedRepair, setRequestedRepair] = useState("");
  const [initialDiagnosis, setInitialDiagnosis] = useState("");
  const [priority, setPriority] = useState<RepairPriority>("normal");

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

  const [diagnosticFee, setDiagnosticFee] = useState<number>(100);
  const [estimatedPartsCost, setEstimatedPartsCost] = useState<number>(300);
  const [estimatedLaborCost, setEstimatedLaborCost] = useState<number>(200);
  const [otherFees, setOtherFees] = useState<number>(0);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [vatRate] = useState<number>(20);
  const [depositReceived, setDepositReceived] = useState<number>(200);

  const subtotalBrut = diagnosticFee + estimatedPartsCost + estimatedLaborCost + otherFees;
  const safeDiscount = Math.min(subtotalBrut, Math.max(0, discountAmount));
  const estimatedTotalTTC = Math.max(0, subtotalBrut - safeDiscount);
  const estimatedRemaining = Math.max(0, estimatedTotalTTC - depositReceived);

  const isCustomerValid = customerName.trim().length >= 2 && customerPhone.trim().length >= 8;
  const isDeviceValid = deviceBrand.trim().length > 0 && deviceModel.trim().length > 0;
  const isIssueValid = reportedIssue.trim().length >= 3;
  const isFormComplete = isCustomerValid && isDeviceValid && isIssueValid && technician.length > 0;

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

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!isCustomerValid) {
      toast.error(
        t(
          "Veuillez renseigner le nom et le téléphone du client.",
          "كتب سمية الكليان ورقم التيليفون ديالو."
        )
      );
      return;
    }
    if (!isDeviceValid) {
      toast.error(
        t(
          "Veuillez renseigner la marque et le modèle de l'appareil.",
          "كتب الماركة والموديل ديال الجهاز."
        )
      );
      return;
    }
    if (!isIssueValid) {
      toast.error(
        t(
          "Veuillez décrire la panne déclarée par le client.",
          "كتب شنو المشكل اللي قال ليك الكليان."
        )
      );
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

    const result = await createRepair(payload);
    if (result.success && result.repair) {
      toast.success(
        t(
          `Dossier ${result.repair.repairNumber} créé avec succès.`,
          `الدوسي ${result.repair.repairNumber} تحلّ.`
        )
      );
      router.push(`/repairs/${result.repair.id}`);
    } else {
      toast.error(
        result.error ||
          t("Échec de l'enregistrement du dossier.", "ما تسجّلش الدوسي.")
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/repairs"
            className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-blue-600 transition-colors gap-1 mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t("Retour aux réparations", "رجع للريباراسيون")}</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            {t("Nouvelle réparation", "دوسي جديد")}
          </h1>
          <p className="text-xs text-slate-500">
            {t(
              "Enregistrez un nouveau dossier : client, appareil, état des lieux et devis estimatif.",
              "حلّ دوسي جديد: سجّل الكليان، الجهاز، حالتو ملي وصل، والثمن التقريبي."
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            asChild
            className="text-xs sm:text-sm h-9 border-slate-200"
          >
            <Link href="/repairs">{t("Annuler", "خرج")}</Link>
          </Button>

          <Button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold h-9 gap-1.5 shadow-sm"
          >
            <Plus className="h-4 w-4" />
            {t("Créer le dossier", "حلّ الدوسي")}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <CustomerSection
            customerMode={customerMode}
            setCustomerMode={setCustomerMode}
            selectedCustomerId={selectedCustomerId}
            onSelectExistingCustomer={handleSelectExistingCustomer}
            customers={customers}
            customerName={customerName}
            setCustomerName={setCustomerName}
            customerPhone={customerPhone}
            setCustomerPhone={setCustomerPhone}
            customerWhatsapp={customerWhatsapp}
            setCustomerWhatsapp={setCustomerWhatsapp}
            customerEmail={customerEmail}
            setCustomerEmail={setCustomerEmail}
            customerAddress={customerAddress}
            setCustomerAddress={setCustomerAddress}
          />
          <DeviceSection
            deviceType={deviceType}
            setDeviceType={setDeviceType}
            deviceBrand={deviceBrand}
            setDeviceBrand={setDeviceBrand}
            deviceModel={deviceModel}
            setDeviceModel={setDeviceModel}
            deviceSerialNumber={deviceSerialNumber}
            setDeviceSerialNumber={setDeviceSerialNumber}
            deviceImei={deviceImei}
            setDeviceImei={setDeviceImei}
            deviceColor={deviceColor}
            setDeviceColor={setDeviceColor}
            deviceWarranty={deviceWarranty}
            setDeviceWarranty={setDeviceWarranty}
            originalSaleReference={originalSaleReference}
            setOriginalSaleReference={setOriginalSaleReference}
            processor={processor}
            setProcessor={setProcessor}
            ram={ram}
            setRam={setRam}
            storage={storage}
            setStorage={setStorage}
            capacity={capacity}
            setCapacity={setCapacity}
          />
          <ConditionSection
            screenCondition={screenCondition}
            setScreenCondition={setScreenCondition}
            chassisCondition={chassisCondition}
            setChassisCondition={setChassisCondition}
            batteryCondition={batteryCondition}
            setBatteryCondition={setBatteryCondition}
            buttonsCondition={buttonsCondition}
            setButtonsCondition={setButtonsCondition}
            chargingCondition={chargingCondition}
            setChargingCondition={setChargingCondition}
            poweredOnAtIntake={poweredOnAtIntake}
            setPoweredOnAtIntake={setPoweredOnAtIntake}
            visibleDamage={visibleDamage}
            setVisibleDamage={setVisibleDamage}
            otherObservations={otherObservations}
            setOtherObservations={setOtherObservations}
          />
          <AccessoriesSection
            selectedAccessories={selectedAccessories}
            onToggleAccessory={handleToggleAccessory}
            accessoriesNotes={accessoriesNotes}
            setAccessoriesNotes={setAccessoriesNotes}
          />
          <IssueSection
            reportedIssue={reportedIssue}
            setReportedIssue={setReportedIssue}
            priority={priority}
            setPriority={setPriority}
            detailedDescription={detailedDescription}
            setDetailedDescription={setDetailedDescription}
            symptoms={symptoms}
            setSymptoms={setSymptoms}
            requestedRepair={requestedRepair}
            setRequestedRepair={setRequestedRepair}
            initialDiagnosis={initialDiagnosis}
            setInitialDiagnosis={setInitialDiagnosis}
          />
          <ScheduleSection
            technician={technician}
            setTechnician={setTechnician}
            technicians={technicians}
            receptionDate={receptionDate}
            setReceptionDate={setReceptionDate}
            expectedDiagnosisDate={expectedDiagnosisDate}
            setExpectedDiagnosisDate={setExpectedDiagnosisDate}
            estimatedDeliveryDate={estimatedDeliveryDate}
            setEstimatedDeliveryDate={setEstimatedDeliveryDate}
            internalNotes={internalNotes}
            setInternalNotes={setInternalNotes}
          />
          <QuoteSection
            diagnosticFee={diagnosticFee}
            setDiagnosticFee={setDiagnosticFee}
            estimatedPartsCost={estimatedPartsCost}
            setEstimatedPartsCost={setEstimatedPartsCost}
            estimatedLaborCost={estimatedLaborCost}
            setEstimatedLaborCost={setEstimatedLaborCost}
            otherFees={otherFees}
            setOtherFees={setOtherFees}
            discountAmount={discountAmount}
            setDiscountAmount={setDiscountAmount}
            depositReceived={depositReceived}
            setDepositReceived={setDepositReceived}
          />
        </div>

        <CreateRepairSummary
          previewOrNumber={previewOrNumber}
          customerName={customerName}
          customerPhone={customerPhone}
          deviceBrand={deviceBrand}
          deviceModel={deviceModel}
          reportedIssue={reportedIssue}
          priority={priority}
          technician={technician}
          estimatedTotalTTC={estimatedTotalTTC}
          depositReceived={depositReceived}
          estimatedRemaining={estimatedRemaining}
          isCustomerValid={isCustomerValid}
          isDeviceValid={isDeviceValid}
          isIssueValid={isIssueValid}
          isFormComplete={isFormComplete}
        />
      </div>
    </form>
  );
}
