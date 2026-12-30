import { PageContainer } from "@/components/layout/page-container";
import { BrandsView } from "@/components/catalog/brands-view";

export const metadata = {
  title: "Marques | Ben Alla Info Management",
  description:
    "Constructeurs référencés, nombre d'articles et valeur du stock par marque.",
};

export default function BrandsPage() {
  return (
    <PageContainer className="space-y-6">
      <BrandsView />
    </PageContainer>
  );
}
