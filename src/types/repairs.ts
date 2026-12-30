import { z } from "zod";

export type RepairStatus =
  | "received" // Reçu
  | "diagnosis" // Diagnostic
  | "pending_quote" // En attente de validation
  | "waiting_parts" // En attente de pièce
  | "in_progress" // En cours
  | "ready" // Prêt
  | "delivered" // Livré
  | "cancelled"; // Annulé

export const REPAIR_STATUS_CONFIG: Record<
  RepairStatus,
  {
    label: string;
    description: string;
    badgeVariant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning";
    bgClass: string;
    textClass: string;
    borderClass: string;
  }
> = {
  received: {
    label: "وصل للمحل",
    description: "الكليان خلّى الجهاز، وباقي ما شافو حتى واحد",
    badgeVariant: "secondary",
    bgClass: "bg-slate-100",
    textClass: "text-slate-700",
    borderClass: "border-slate-200",
  },
  diagnosis: {
    label: "كيتشاف",
    description: "الريباراتور كيشوف فين المشكل",
    badgeVariant: "outline",
    bgClass: "bg-blue-50",
    textClass: "text-blue-700",
    borderClass: "border-blue-200",
  },
  pending_quote: {
    label: "كنتسناو الكليان",
    description: "عطيناه الثمن، وكنتسناو واش موافق",
    badgeVariant: "warning",
    bgClass: "bg-amber-50",
    textClass: "text-amber-700",
    borderClass: "border-amber-200",
  },
  waiting_parts: {
    label: "كنتسناو القطعة",
    description: "القطعة مكومندية وباقي ما وصلاتش",
    badgeVariant: "warning",
    bgClass: "bg-orange-50",
    textClass: "text-orange-700",
    borderClass: "border-orange-200",
  },
  in_progress: {
    label: "كيتصاوب",
    description: "الريباراتور خدام عليه دابا ف لاتولي",
    badgeVariant: "default",
    bgClass: "bg-indigo-50",
    textClass: "text-indigo-700",
    borderClass: "border-indigo-200",
  },
  ready: {
    label: "واجد",
    description: "تصاوب وتجرّب — عيّط للكليان يجي يهزّو",
    badgeVariant: "success",
    bgClass: "bg-emerald-50",
    textClass: "text-emerald-700",
    borderClass: "border-emerald-200",
  },
  delivered: {
    label: "هزّو الكليان",
    description: "الكليان هزّ الجهاز وخلّص",
    badgeVariant: "success",
    bgClass: "bg-teal-50",
    textClass: "text-teal-700",
    borderClass: "border-teal-200",
  },
  cancelled: {
    label: "تلغا",
    description: "الكليان ما بغاش يصاوبو، ولا الدوسي تلغا",
    badgeVariant: "destructive",
    bgClass: "bg-rose-50",
    textClass: "text-rose-700",
    borderClass: "border-rose-200",
  },
};

export const ALLOWED_STATUS_TRANSITIONS: Record<RepairStatus, RepairStatus[]> = {
  received: ["diagnosis", "cancelled"],
  diagnosis: ["pending_quote", "waiting_parts", "in_progress", "cancelled"],
  pending_quote: ["in_progress", "waiting_parts", "diagnosis", "cancelled"],
  waiting_parts: ["in_progress", "diagnosis", "cancelled"],
  in_progress: ["ready", "waiting_parts", "cancelled"],
  ready: ["delivered", "in_progress", "cancelled"],
  delivered: [], // Final state
  cancelled: ["diagnosis"], // Can reopen for re-evaluation with explicit reason
};

export type DeviceType =
  | "smartphone"
  | "laptop"
  | "desktop"
  | "gaming_pc"
  | "console"
  | "tablet"
  | "scooter"
  | "other";

export const DEVICE_TYPE_LABELS: Record<DeviceType, string> = {
  smartphone: "تيليفون",
  laptop: "بورطابل",
  desktop: "بيسي ديال البيرو",
  gaming_pc: "بيسي ݣامر",
  console: "كونسول ديال اللعب",
  tablet: "طابليط",
  scooter: "تروتينيت",
  other: "جهاز آخر",
};

export type RepairPriority = "low" | "normal" | "urgent";

export const PRIORITY_CONFIG: Record<
  RepairPriority,
  { label: string; badgeClass: string; iconClass: string }
> = {
  low: {
    label: "ما مستعجلش",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    iconClass: "text-slate-400",
  },
  normal: {
    label: "عادي",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    iconClass: "text-blue-500",
  },
  urgent: {
    label: "مستعجل",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200 font-semibold",
    iconClass: "text-rose-500",
  },
};

export interface DeviceCondition {
  screenCondition: string;
  chassisCondition: string;
  buttonsCondition: string;
  batteryCondition: string;
  chargingCondition: string;
  poweredOnAtIntake: boolean;
  visibleDamage: string;
  otherObservations?: string;
  photos: string[]; // local preview URLs
}

export interface AccessoryDeposit {
  items: string[]; // e.g. ["Chargeur", "Sacoche", "Câble USB"]
  notes?: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
  checkedAt?: string;
  checkedBy?: string;
}

export type PartUsageStatus = "planned" | "reserved" | "used";

export interface RepairPart {
  id: string;
  repairId: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitCost: number; // Purchase price HT in DH
  unitPrice: number; // Selling price TTC to customer in DH
  status: PartUsageStatus;
  consumedAt?: string;
  inventoryMovementId?: string;
  isConsumed: boolean;
}

export type QuoteStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "rejected"
  | "superseded";

export interface RepairQuote {
  id: string;
  revisionNumber: number;
  createdAt: string;
  diagnosticFee: number;
  estimatedParts: number;
  estimatedLabor: number;
  otherFees: number;
  discount: number;
  vatRate: number; // e.g. 20
  subtotalHT: number;
  totalVAT: number;
  totalTTC: number;
  status: QuoteStatus;
  approvedAt?: string;
  customerFeedbackNotes?: string;
}

export interface RepairPayment {
  id: string;
  repairId: string;
  amount: number; // TTC in DH
  method: "cash" | "card" | "transfer";
  methodLabel: string;
  date: string;
  reference?: string;
  recordedBy: string;
  type: "deposit" | "partial" | "final";
}

export interface RepairDelivery {
  deliveredAt: string;
  deliveredBy: string;
  customerSignatureAcknowledged: boolean;
  accessoriesReturned: boolean;
  notes?: string;
}

export interface RepairActivity {
  id: string;
  repairId: string;
  action: string;
  description: string;
  timestamp: string;
  actor: string;
  details?: Record<string, unknown>;
}

export interface RepairRecord {
  id: string; // Internal ID e.g. "rep-001"
  repairNumber: string; // Public reference e.g. "OR-4588"
  createdAt: string;
  updatedAt: string;

  // Customer
  customer: {
    id?: string;
    name: string;
    phone: string;
    whatsapp?: string;
    email?: string;
    address?: string;
  };

  // Device
  device: {
    type: DeviceType;
    typeLabel: string;
    brand: string;
    model: string;
    serialNumber?: string;
    imei?: string;
    color?: string;
    warranty: boolean;
    condition: DeviceCondition;
    specs?: {
      ram?: string;
      storage?: string;
      processor?: string;
      capacity?: string;
    };
    originalSaleReference?: string;
  };

  // Accessories Left
  accessories: AccessoryDeposit;

  // Reported Breakdown & Technical Diagnosis
  issue: {
    reportedIssue: string;
    detailedDescription: string;
    symptoms: string[];
    requestedRepair: string;
    technicianDiagnosis?: string;
    diagnosticDate?: string;
    technicianRecommendations?: string;
  };

  // Priority & Status
  priority: RepairPriority;
  status: RepairStatus;
  statusReason?: string;

  // Scheduling & Assignment
  technician: string;
  receptionDate: string;
  expectedDiagnosisDate?: string;
  estimatedDeliveryDate?: string;
  internalNotes?: string;

  // Technical Workflow
  checklist: ChecklistItem[];
  parts: RepairPart[];

  // Financial Estimates & Quotes
  quotes: RepairQuote[];
  currentQuote: RepairQuote;

  // Payments & Balance
  payments: RepairPayment[];
  depositReceived: number;
  totalPaid: number;
  remainingBalance: number;

  // Handover
  delivery?: RepairDelivery;

  // Activity History Timeline
  timeline: RepairActivity[];
}

export interface RepairsKPIs {
  inProgressCount: number;
  waitingDiagnosisCount: number;
  waitingPartsCount: number;
  readyCount: number;
  overdueCount: number;
  estimatedRevenue: number;
  collectedRevenue: number;
}

// ZOD SCHEMAS FOR FORM VALIDATION

export const createRepairSchema = z.object({
  // Customer
  customerId: z.string().optional(),
  customerName: z.string().min(2, "كتب سمية الكليان"),
  customerPhone: z.string().min(8, "كتب رقم تيليفون صحيح"),
  customerWhatsapp: z.string().optional(),
  customerEmail: z.string().email("Adresse email invalide").optional().or(z.literal("")),
  customerAddress: z.string().optional(),

  // Device
  deviceType: z.enum([
    "smartphone",
    "laptop",
    "desktop",
    "gaming_pc",
    "console",
    "tablet",
    "scooter",
    "other",
  ]),
  deviceBrand: z.string().min(1, "La marque est requise"),
  deviceModel: z.string().min(1, "كتب الموديل"),
  deviceSerialNumber: z.string().optional(),
  deviceImei: z.string().optional(),
  deviceColor: z.string().optional(),
  deviceWarranty: z.boolean().default(false),
  originalSaleReference: z.string().optional(),

  // Specs
  ram: z.string().optional(),
  storage: z.string().optional(),
  processor: z.string().optional(),
  capacity: z.string().optional(),

  // Condition
  screenCondition: z.string().default("Intact"),
  chassisCondition: z.string().default("حالة مزيانة"),
  buttonsCondition: z.string().default("Fonctionnels"),
  batteryCondition: z.string().default("Normale"),
  chargingCondition: z.string().default("Fonctionnelle"),
  poweredOnAtIntake: z.boolean().default(true),
  visibleDamage: z.string().default("Aucun dommage visible"),
  otherObservations: z.string().optional(),

  // Accessories
  accessoriesList: z.array(z.string()).default([]),
  accessoriesNotes: z.string().optional(),

  // Reported Issue
  reportedIssue: z.string().min(3, "كتب شنو المشكل"),
  detailedDescription: z.string().optional().default(""),
  symptoms: z.string().optional().default(""),
  requestedRepair: z.string().optional().default(""),
  initialDiagnosis: z.string().optional(),
  priority: z.enum(["low", "normal", "urgent"]).default("normal"),

  // Assignment & Planning
  technician: z.string().min(1, "ختار شكون غادي يصاوبو"),
  receptionDate: z.string().min(1, "كتب إمتا وصل"),
  expectedDiagnosisDate: z.string().optional(),
  estimatedDeliveryDate: z.string().optional(),
  internalNotes: z.string().optional(),

  // Estimate Financials
  diagnosticFee: z.number().min(0).default(0),
  estimatedPartsCost: z.number().min(0).default(0),
  estimatedLaborCost: z.number().min(0).default(0),
  otherFees: z.number().min(0).default(0),
  discountAmount: z.number().min(0).default(0),
  vatRate: z.number().default(20),
  depositReceived: z.number().min(0).default(0),
});

export type CreateRepairFormData = z.infer<typeof createRepairSchema>;
