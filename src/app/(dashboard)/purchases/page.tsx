import { ShoppingBag } from "lucide-react";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export const metadata = {
  title: "Achats & Réceptions | Ben Alla Info Management",
};

export default function PurchasesPage() {
  return (
    <PlaceholderPage
      title="Achats & Bons de Réception"
      description="Gestion des approvisionnements, commandes d'achat et factures d'achat fournisseurs."
      moduleCode="MOD-ACH-08"
      icon={ShoppingBag}
      featuresPlanned={[
        "Création de bons de commande (BC) et bons de réception (BR)",
        "Rapprochement automatique entre commande, réception réelle et facture fournisseur",
        "Calcul des coûts d'approche et mise à jour automatique des prix de revient",
        "Suivi des délais de livraison et des reliquats de commande",
      ]}
    />
  );
}
