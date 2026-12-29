import { PageContainer } from "@/components/layout/page-container";
import { PosView } from "@/components/pos/pos-view";

export const metadata = {
  title: "Caisse — Point de Vente | Ben Alla Info",
  description: "Effectuez vos ventes rapidement, par recherche ou scan de code-barres.",
};

export default function PosPage() {
  return (
    <PageContainer className="max-w-[1600px] px-3 sm:px-4 lg:px-6 py-4 space-y-4">
      <PosView />
    </PageContainer>
  );
}
