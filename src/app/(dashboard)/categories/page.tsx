import { FolderTree } from "lucide-react";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export const metadata = {
  title: "Catégories | Ben Alla Info Management",
};

export default function CategoriesPage() {
  return (
    <PlaceholderPage
      title="Catégories & Familles de Produits"
      description="Organisation hiérarchique du catalogue en familles et sous-familles."
      moduleCode="MOD-CAT-03"
      icon={FolderTree}
      featuresPlanned={[
        "Arborescence dynamique par drag-and-drop des catégories et sous-catégories",
        "Attributs personnalisés par catégorie (ex: taille écran, socket CPU)",
        "Affectation en masse des articles à une catégorie",
        "Statistiques de chiffre d'affaires et marge par famille",
      ]}
    />
  );
}
