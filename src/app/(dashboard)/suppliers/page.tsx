import { PageContainer } from "@/components/layout/page-container";
import { SuppliersView } from "@/components/suppliers/suppliers-view";

export const metadata = {
  title: "الفورنيسورات | Ben Alla Info",
  description:
    "فين كتشري، شكون كتعيّط ليه، وشنو خاصك تعاود تكوماندي عند كل واحد.",
};

export default function SuppliersPage() {
  return (
    <PageContainer dir="rtl" className="space-y-6">
      <SuppliersView />
    </PageContainer>
  );
}
