import { PageContainer } from "@/components/layout/page-container";
import { SuppliersView } from "@/components/suppliers/suppliers-view";
import { SHOP } from "@/lib/shop";

export const metadata = {
  title: `الفورنيسورات | ${SHOP.name}`,
  description:
    "فين كتشري، شكون كتعيّط ليه، وشنو خاصك تعاود تكوماندي عند كل واحد.",
};

export default function SuppliersPage() {
  return (
    <PageContainer className="space-y-6">
      <SuppliersView />
    </PageContainer>
  );
}
