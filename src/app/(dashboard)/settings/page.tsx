import { PageContainer } from "@/components/layout/page-container";
import { SettingsView } from "@/components/settings/settings-view";
import { SHOP } from "@/lib/shop";

export const metadata = {
  title: `Réglages | ${SHOP.name}`,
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
