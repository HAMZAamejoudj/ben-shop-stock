import { Tag } from "lucide-react";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export const metadata = {
  title: "Marques | Ben Alla Info Management",
};

export default function BrandsPage() {
  return (
    <PlaceholderPage
      title="Marques & Constructeurs"
      description="Gestion des marques partenaires (HP, Lenovo, Samsung, Apple, Asus, MSI, etc.)."
      moduleCode="MOD-MRQ-10"
      icon={Tag}
      featuresPlanned={[
        "Fiches constructeurs avec logos officiels et conditions de garantie",
        "Liaison directe avec les centres de service agréés pour les prises en charge sous garantie",
        "Statistiques de vente et marges générées par marque",
        "Téléchargement des listes de prix et catalogues constructeurs",
      ]}
    />
  );
}
