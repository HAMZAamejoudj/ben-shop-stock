import { PageContainer } from "@/components/layout/page-container";
import { CustomersView } from "@/components/customers/customers-view";
import { SHOP } from "@/lib/shop";

export const metadata = {
  title: `الكليان | ${SHOP.name}`,
  description:
    "دفتر الكليان: شكون كيشري، شكون عندو حاجة ف لاتولي، وشكون باقي خاصو يخلّص.",
};

export default function CustomersPage() {
  return (
    <PageContainer className="space-y-6">
      <CustomersView />
    </PageContainer>
  );
}
