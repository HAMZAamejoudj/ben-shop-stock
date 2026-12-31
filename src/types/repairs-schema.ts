import { z } from "zod";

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
