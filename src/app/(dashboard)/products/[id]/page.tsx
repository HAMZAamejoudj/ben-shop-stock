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
    title: `Fiche produit ${resolved.id} | Ben Alla Info Management`,
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const resolved = await params;
  return (
    <Suspense
      fallback={
        <PageContainer>
          <div className="h-64 flex items-center justify-center text-sm text-slate-400">
            Chargement de la fiche produit...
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
