import { PageContainer } from "@/components/layout/page-container";
import { InventoryNav } from "@/components/inventory/inventory-nav";
import { InventoryWorkspace } from "@/components/inventory/inventory-workspace";
import { SHOP } from "@/lib/shop";

export const metadata = {
  title: `الستوك ديالي | ${SHOP.name} Management`,
  description: "تدبير المخزون ديال المحل: شوف الكميات، دخل/خرج السلعة، وقيمة الستوك.",
};

export default function InventoryPage() {
  return (
    <div>
      {/* Sub-navigation tabs */}
      <InventoryNav />

      <PageContainer className="max-w-[1600px] px-3 sm:px-5 lg:px-6 py-4 lg:py-5">
        <InventoryWorkspace />
      </PageContainer>
    </div>
  );
}
