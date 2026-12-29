import { BarChart3 } from "lucide-react";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export const metadata = {
  title: "Rapports & Statistiques | Ben Alla Info Management",
};

export default function ReportsPage() {
  return (
    <PlaceholderPage
      title="Rapports d'Activité & Bilans"
      description="Analyses détaillées de rentabilité, marges brutes, rotation de stock et performances."
      moduleCode="MOD-RPT-11"
      icon={BarChart3}
      featuresPlanned={[
        "Tableau de bord financier : Chiffre d'affaires, marge brute nette et bénéfice",
        "Rapport de rotation des stocks et identification des rossignols / articles dormants",
        "Statistiques de performance par vendeur et par technicien d'atelier",
        "Génération de bilans périodiques conformes aux déclarations TVA marocaines",
      ]}
    />
  );
}
