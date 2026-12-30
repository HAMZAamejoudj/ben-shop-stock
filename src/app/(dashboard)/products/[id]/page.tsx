import { Suspense } from "react";
import { PageContainer } from "@/components/layout/page-container";
import { ProductDetailView } from "@/components/products/product-detail-view";
import { INITIAL_PRODUCTS } from "@/data/mock/products-data";

interface PageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return INITIAL_PRODUCTS.map((p) => ({
    id: p.id,
  }));
}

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
        <PageContainer dir="rtl">
          <div className="h-64 flex items-center justify-center text-sm text-slate-400">
            كنحلّو دوسي السلعة…
          </div>
        </PageContainer>
      }
    >
      <PageContainer dir="rtl">
        <ProductDetailView productId={resolved.id} />
      </PageContainer>
    </Suspense>
  );
}
