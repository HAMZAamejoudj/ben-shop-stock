import { PageContainer } from "@/components/layout/page-container";
import { PosView } from "@/components/pos/pos-view";
import { SHOP } from "@/lib/shop";

export const metadata = {
  title: `الكيس | ${SHOP.name}`,
  description: "بيع بسرعة: قلّب على السلعة ولا سكاني الكود بار.",
};

export default function PosPage() {
  return (
    <PageContainer className="max-w-[1600px] px-3 sm:px-4 lg:px-6 py-4 space-y-4">
      <PosView />
    </PageContainer>
  );
}
