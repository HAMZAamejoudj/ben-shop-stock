/** Suppliers the shop buys from, and the shape of a supplier's file. */

export type SupplierKind =
  | "grossiste"
  | "importateur"
  | "constructeur"
  | "particulier";

/** How long the supplier gives you to pay. */
export type PaymentTerms = "comptant" | "15j" | "30j" | "60j";

export interface Supplier {
  id: string;
  name: string;
  kind: SupplierKind;
  /** Person you actually call. */
  contactName: string;
  phone: string;
  email?: string;
  city: string;
  address?: string;
  /** Identifiant Commun de l'Entreprise — on every Moroccan invoice. */
  ice?: string;
  paymentTerms: PaymentTerms;
  notes?: string;
  isActive: boolean;
  createdAt: string;
}

export const SUPPLIER_KIND_LABEL: Record<SupplierKind, string> = {
  grossiste: "ݣروسيست",
  importateur: "كيستورد من برا",
  constructeur: "الشركة اللي كتصنع",
  particulier: "واحد عادي / شرا مستعمل",
};

/**
 * Short on the card, where four of them sit in a row; the dialog has room
 * for the sentence.
 */
export const PAYMENT_TERMS_LABEL: Record<PaymentTerms, string> = {
  comptant: "كاش دغيا",
  "15j": "من بعد 15 يوم",
  "30j": "من بعد 30 يوم",
  "60j": "من بعد 60 يوم",
};
