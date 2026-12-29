import { PageContainer } from "@/components/layout/page-container";
import { InventoryNav } from "@/components/inventory/inventory-nav";
import { InventoryHeader } from "@/components/inventory/inventory-header";
import { InventoryStats } from "@/components/inventory/inventory-stats";
import { InventoryTable } from "@/components/inventory/inventory-table";

export const metadata = {
  title: "Gestion du stock | Ben Alla Info Management",
  description: "Suivez les entrées, sorties et mouvements de marchandises de votre magasin.",
};

export default function InventoryPage() {
  return (
    <div>
      {/* Sub-navigation tabs */}
      <InventoryNav />

      <PageContainer className="space-y-6 pt-6">
        {/* Header & Demo banner */}
        <InventoryHeader />

        {/* 5 KPI Cards */}
        <InventoryStats />

        {/* Inventory Data Table with Search, Filter & Row Actions */}
        <InventoryTable />
      </PageContainer>
    </div>
  );
}
