import { PageContainer } from "@/components/layout/page-container";
import { SettingsView } from "@/components/settings/settings-view";

export const metadata = {
  title: "Réglages | Ben Alla Info",
  description:
    "Informations du magasin, identifiants légaux, ticket de caisse et accès.",
};

export default function SettingsPage() {
  return (
    <PageContainer>
      <SettingsView />
    </PageContainer>
  );
}
