import { Settings } from "lucide-react";
import { PlaceholderPage } from "@/components/shared/placeholder-page";

export const metadata = {
  title: "Paramètres | Ben Alla Info Management",
};

export default function SettingsPage() {
  return (
    <PlaceholderPage
      title="Paramètres de l'Application"
      description="Configuration de l'entreprise, des utilisateurs, taxes marocaines et périphériques."
      moduleCode="MOD-CFG-12"
      icon={Settings}
      featuresPlanned={[
        "Informations juridiques du magasin (Raison sociale, IF, RC, Patente, ICE, coordonnées)",
        "Configuration des imprimantes thermiques de caisse et douchettes code-barres",
        "Gestion des rôles et permissions utilisateurs (Administrateur, Caissier, Technicien)",
        "Sauvegardes automatiques et préparation de la synchronisation cloud Supabase (Phase 2)",
      ]}
    />
  );
}
