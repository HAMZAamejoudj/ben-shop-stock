import { Suspense } from "react";
import { PageContainer } from "@/components/layout/page-container";
import { ThermalReceipt } from "@/components/sales/thermal-receipt";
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
    title: `التشيكي ${resolved.id} | ${SHOP.name}`,
    description: `طبع التشيكي ديال البيعة ${resolved.id}: 80مم ولا 58مم.`,
  };
}

export default async function ReceiptPage({ params }: PageProps) {
  const resolved = await params;

  return (
    <Suspense
      fallback={
        <PageContainer>
          <div className="h-64 flex items-center justify-center text-sm text-slate-400">
            كنوجّدو التشيكي…
          </div>
        </PageContainer>
      }
    >
      <PageContainer className="max-w-4xl py-6">
        <ThermalReceipt saleId={resolved.id} />
      </PageContainer>
    </Suspense>
  );
}
