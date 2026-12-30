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
  grossiste: "Grossiste",
  importateur: "Importateur",
  constructeur: "Constructeur",
  particulier: "Particulier / Reprise",
};

export const PAYMENT_TERMS_LABEL: Record<PaymentTerms, string> = {
  comptant: "Paiement comptant",
  "15j": "Paiement à 15 jours",
  "30j": "Paiement à 30 jours",
  "60j": "Paiement à 60 jours",
};
