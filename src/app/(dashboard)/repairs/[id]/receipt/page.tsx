import { Suspense } from "react";
import { PageContainer } from "@/components/layout/page-container";
import { RepairReceipt } from "@/components/repairs/repair-receipt";
import { INITIAL_REPAIRS } from "@/data/mock/repairs-data";

interface PageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return INITIAL_REPAIRS.map((repair) => ({
    id: repair.id,
  }));
}

export async function generateMetadata({ params }: PageProps) {
  const resolved = await params;
  return {
    title: `Bon de prise en charge ${resolved.id} | Ben Alla Info Management`,
    description: `Impression A4, ticket 80mm et étiquette d'atelier pour l'ordre de réparation ${resolved.id}.`,
  };
}

export default async function RepairReceiptPage({ params }: PageProps) {
  const resolved = await params;

  return (
    <Suspense
      fallback={
        <PageContainer>
          <div className="h-64 flex items-center justify-center text-sm text-slate-400">
            Préparation du bon de réparation...
          </div>
        </PageContainer>
      }
    >
      <PageContainer className="max-w-4xl py-6">
        <RepairReceipt repairId={resolved.id} />
      </PageContainer>
    </Suspense>
  );
}
