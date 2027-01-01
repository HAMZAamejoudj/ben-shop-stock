import { Suspense } from "react";
import { PageContainer } from "@/components/layout/page-container";
import { SaleDetailView } from "@/components/sales/sale-detail-view";
import { INITIAL_SALES } from "@/data/mock/sales-data";
import { SHOP } from "@/lib/shop";

interface PageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return INITIAL_SALES.map((sale) => ({
    id: sale.id,
  }));
}

export async function generateMetadata({ params }: PageProps) {
  const resolved = await params;
  return {
    title: `البيعة ${resolved.id} | ${SHOP.name}`,
    description: `كل التفاصيل ديال البيعة ${resolved.id}: السلعة، الكليان والخلاص.`,
  };
}

export default async function SaleDetailPage({ params }: PageProps) {
  const resolved = await params;

  return (
    <Suspense
      fallback={
        <PageContainer>
          <div className="h-64 flex items-center justify-center text-sm text-slate-400">
            كنحلّو البيعة…
          </div>
        </PageContainer>
      }
    >
      <PageContainer>
        <SaleDetailView saleId={resolved.id} />
      </PageContainer>
    </Suspense>
  );
}
