import { PageContainer } from "@/components/layout/page-container";
import { SalesHeader } from "@/components/sales/sales-header";
import { SalesStats } from "@/components/sales/sales-stats";
import { SalesTable } from "@/components/sales/sales-table";

export const metadata = {
  title: "Ventes & Facturation | Ben Alla Info Management",
  description: "Journal de l'ensemble des tickets de caisse, factures et avoirs magasin.",
};

export default function SalesPage() {
  return (
    <PageContainer className="space-y-6">
      {/* 1. Header with Title and Actions */}
      <SalesHeader />

      {/* 2. 4 Key Sales KPI Metrics */}
      <SalesStats />

      {/* 3. Sales History Table with Search, Filter & Actions */}
      <SalesTable />
    </PageContainer>
  );
}
