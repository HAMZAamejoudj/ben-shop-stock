import { PageContainer } from "@/components/layout/page-container";
import { InventoryNav } from "@/components/inventory/inventory-nav";
import { InventoryHeader } from "@/components/inventory/inventory-header";
import { InventoryStats } from "@/components/inventory/inventory-stats";
import { InventoryCategoryView } from "@/components/inventory/inventory-category-view";

export const metadata = {
  title: "الستوك | Ben Alla Info",
  description: "كلشي اللي عندك ف المحل: السلعة الداخلة، الخارجة، وشحال باقي.",
};

export default function InventoryPage() {
  return (
    <div>
      {/* Sub-navigation tabs */}
      <InventoryNav />

      <PageContainer dir="rtl" className="space-y-6 pt-6">
        {/* Header & primary actions */}
        <InventoryHeader />

        {/* 4 plain-language KPI cards */}
        <InventoryStats />

        {/* Stock grouped by category, with per-article entry / exit / correction */}
        <InventoryCategoryView />
      </PageContainer>
    </div>
  );
}
