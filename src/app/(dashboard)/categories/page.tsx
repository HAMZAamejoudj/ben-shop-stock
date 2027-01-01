import { PageContainer } from "@/components/layout/page-container";
import { CategoriesView } from "@/components/catalog/categories-view";
import { SHOP } from "@/lib/shop";

export const metadata = {
  title: `الأنواع | ${SHOP.name}`,
  description:
    "تسيير الكاتيكوريات ديال السلع، تتبع الستوك وصحة المخزون لكل كاتيكوري.",
};

export default function CategoriesPage() {
  return (
    <PageContainer className="max-w-[1600px] px-3 sm:px-5 lg:px-6 py-4 lg:py-5">
      <CategoriesView />
    </PageContainer>
  );
}
