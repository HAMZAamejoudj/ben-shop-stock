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
    title: `التشيكي ${resolved.id} | Ben Alla Info`,
    description: `طبع التشيكي ديال الدوسي ${resolved.id}: ورقة A4، تشيكي 80مم ولا إتيكيت.`,
  };
}

export default async function RepairReceiptPage({ params }: PageProps) {
  const resolved = await params;

  return (
    <Suspense
      fallback={
        <PageContainer dir="rtl">
          <div className="h-64 flex items-center justify-center text-sm text-slate-400">
            كنوجّدو التشيكي…
          </div>
        </PageContainer>
      }
    >
      <PageContainer dir="rtl" className="max-w-4xl py-6">
        <RepairReceipt repairId={resolved.id} />
      </PageContainer>
    </Suspense>
  );
}
