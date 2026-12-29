import { Suspense } from "react";
import { PageContainer } from "@/components/layout/page-container";
import { ThermalReceipt } from "@/components/sales/thermal-receipt";
import { INITIAL_SALES } from "@/data/mock/sales-data";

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
    title: `Ticket de caisse ${resolved.id} | Ben Alla Info Management`,
    description: `Impression ticket thermique 80mm/58mm pour la transaction ${resolved.id}.`,
  };
}

export default async function ReceiptPage({ params }: PageProps) {
  const resolved = await params;

  return (
    <Suspense
      fallback={
        <PageContainer>
          <div className="h-64 flex items-center justify-center text-sm text-slate-400">
            Préparation du ticket de caisse...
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
