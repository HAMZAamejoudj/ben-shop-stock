import { PageContainer } from "@/components/layout/page-container";
import { CategoriesView } from "@/components/catalog/categories-view";

export const metadata = {
  title: "Familles de produits | Ben Alla Info Management",
  description:
    "Organisation du catalogue en familles et rayons, avec le nombre d'articles et la valeur de chaque famille.",
};

export default function CategoriesPage() {
  return (
    <PageContainer className="space-y-6">
      <CategoriesView />
    </PageContainer>
  );
}
