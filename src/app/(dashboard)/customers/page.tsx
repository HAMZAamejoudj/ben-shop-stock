import { PageContainer } from "@/components/layout/page-container";
import { CustomersView } from "@/components/customers/customers-view";

export const metadata = {
  title: "الكليان | Ben Alla Info",
  description:
    "دفتر الكليان: شكون كيشري، شكون عندو حاجة ف لاتولي، وشكون باقي خاصو يخلّص.",
};

export default function CustomersPage() {
  return (
    <PageContainer dir="rtl" className="space-y-6">
      <CustomersView />
    </PageContainer>
  );
}
