import { PageContainer } from "@/components/layout/page-container";
import { SuppliersView } from "@/components/suppliers/suppliers-view";

export const metadata = {
  title: "Fournisseurs | Ben Alla Info Management",
  description:
    "Répertoire des fournisseurs, conditions de règlement et articles à recommander chez chacun.",
};

export default function SuppliersPage() {
  return (
    <PageContainer className="space-y-6">
      <SuppliersView />
    </PageContainer>
  );
}
