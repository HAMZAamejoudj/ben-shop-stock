import { Truck } from "lucide-react";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export const metadata = {
  title: "Fournisseurs | Ben Alla Info Management",
};

export default function SuppliersPage() {
  return (
    <PlaceholderPage
      title="Fournisseurs & Distributeurs"
      description="Répertoire des partenaires grossistes et distributeurs agréés (Disway, Disty, etc.)."
      moduleCode="MOD-FRS-09"
      icon={Truck}
      featuresPlanned={[
        "Fiches fournisseurs avec contacts commerciaux, conditions de paiement et délais",
        "Suivi des règlements, échéances et dettes fournisseurs",
        "Catalogue des articles et références propres à chaque fournisseur",
        "Évaluation de la fiabilité des livraisons et des prix pratiqués",
      ]}
    />
  );
}
