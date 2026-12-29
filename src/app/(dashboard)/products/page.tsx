import { PageContainer } from "@/components/layout/page-container";
import { ProductsHeader } from "@/components/products/products-header";
import { ProductsStats } from "@/components/products/products-stats";
import { ProductsTable } from "@/components/products/products-table";

export const metadata = {
  title: "Produits | Ben Alla Info Management",
  description: "Gestion complète du catalogue informatique, smartphones, accessoires et tarifs.",
};

export default function ProductsPage() {
  return (
    <PageContainer className="space-y-6">
      {/* 1. Page Header with Title and Actions */}
      <ProductsHeader />

      {/* 2. 5 KPI Summary Cards */}
      <ProductsStats />

      {/* 3. Products Data Table with Filters, Sorting, Selection, Actions */}
      <ProductsTable />
    </PageContainer>
  );
}
