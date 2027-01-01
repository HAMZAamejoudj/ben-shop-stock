import { PageContainer } from "@/components/layout/page-container";
import { PurchasesView } from "@/components/purchases/purchases-view";
import { SHOP } from "@/lib/shop";

export const metadata = {
  title: `الشريان | ${SHOP.name}`,
  description:
    "الكوموندات اللي درتي عند الفورنيسورات، السلعة اللي وصلات، وشحال باقي خاصك تخلّص.",
};

export default function PurchasesPage() {
  return (
    <PageContainer className="space-y-6">
      <PurchasesView />
    </PageContainer>
  );
}
