import { PageContainer } from "@/components/layout/page-container";
import { CategoriesView } from "@/components/catalog/categories-view";

export const metadata = {
  title: "الكاتيݣوريات | Ben Alla Info",
  description:
    "كيفاش مرتّبة السلعة ف المحل: كل حاجة عندها كاتيݣوري ورايون.",
};

export default function CategoriesPage() {
  return (
    <PageContainer dir="rtl" className="space-y-6">
      <CategoriesView />
    </PageContainer>
  );
}
