import { Users } from "lucide-react";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export const metadata = {
  title: "Clients | Ben Alla Info Management",
};

export default function CustomersPage() {
  return (
    <PlaceholderPage
      title="Fichier Clients & Fidélité"
      description="Gestion des contacts particuliers et entreprises, crédits clients et historiques."
      moduleCode="MOD-CLI-06"
      icon={Users}
      featuresPlanned={[
        "Fiches clients complètes (CIN, ICE, coordonnées, historique d'achat et réparations)",
        "Suivi des encours, limites de crédit et règlements différés",
        "Programme de fidélité et remises personnalisées pour clients réguliers",
        "Export du carnet d'adresses et historique de facturation",
      ]}
    />
  );
}
