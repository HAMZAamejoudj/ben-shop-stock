import { PageContainer } from "@/components/layout/page-container";
import { BrandsView } from "@/components/catalog/brands-view";
import { SHOP } from "@/lib/shop";

export const metadata = {
  title: `الماركات | ${SHOP.name}`,
  description:
    "الماركات اللي كتبيع، شحال عندك من كل وحدة وشحال كتسوى ف الستوك.",
};

export default function BrandsPage() {
  return (
    <PageContainer className="space-y-6">
      <BrandsView />
    </PageContainer>
  );
}
