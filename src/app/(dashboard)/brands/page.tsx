import { PageContainer } from "@/components/layout/page-container";
import { BrandsView } from "@/components/catalog/brands-view";

export const metadata = {
  title: "الماركات | Ben Alla Info",
  description:
    "الماركات اللي كتبيع، شحال عندك من كل وحدة وشحال كتسوى ف الستوك.",
};

export default function BrandsPage() {
  return (
    <PageContainer dir="rtl" className="space-y-6">
      <BrandsView />
    </PageContainer>
  );
}
