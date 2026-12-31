import { Suspense } from "react";
import { PageContainer } from "@/components/layout/page-container";
import { ProductDetailView } from "@/components/products/product-detail-view";

interface PageProps {
  params: Promise<{ id: string }>;
}

// بلا generateStaticParams: السلعة كتسكن ف الباز دوني والـ id ديالها
// كيتصاوب تما، فما كاين حتى رابط نعرفوه قبل الوقت. نقص الفونكسيون
// كيخلي الصفحة تترندر ملي كتطلب — وهادا اللي بغينا.

export async function generateMetadata({ params }: PageProps) {
  const resolved = await params;
  return {
    title: `دوسي السلعة ${resolved.id} | Ben Alla Info`,
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const resolved = await params;
  return (
    <Suspense
      fallback={
        <PageContainer>
          <div className="h-64 flex items-center justify-center text-sm text-slate-400">
            كنحلّو دوسي السلعة…
          </div>
        </PageContainer>
      }
    >
      <PageContainer>
        <ProductDetailView productId={resolved.id} />
      </PageContainer>
    </Suspense>
  );
}
