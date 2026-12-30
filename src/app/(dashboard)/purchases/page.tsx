import { PageContainer } from "@/components/layout/page-container";
import { PurchasesView } from "@/components/purchases/purchases-view";

export const metadata = {
  title: "الشريان | Ben Alla Info",
  description:
    "الكوموندات اللي درتي عند الفورنيسورات، السلعة اللي وصلات، وشحال باقي خاصك تخلّص.",
};

export default function PurchasesPage() {
  return (
    <PageContainer dir="rtl" className="space-y-6">
      <PurchasesView />
    </PageContainer>
  );
}
