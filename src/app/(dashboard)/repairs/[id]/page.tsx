import { Suspense } from "react";
import { PageContainer } from "@/components/layout/page-container";
import { RepairDetailView } from "@/components/repairs/repair-detail-view";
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
    title: `Dossier de réparation ${resolved.id} | Ben Alla Info Management`,
    description: `Fiche complète d'intervention technique, pièces et diagnostic pour ${resolved.id}.`,
  };
}

export default async function RepairDetailPage({ params }: PageProps) {
  const resolved = await params;

  return (
    <Suspense
      fallback={
        <PageContainer>
          <div className="h-64 flex items-center justify-center text-sm text-slate-400">
            Chargement du dossier de réparation...
          </div>
        </PageContainer>
      }
    >
      <PageContainer className="max-w-[1400px] py-6">
        <RepairDetailView repairId={resolved.id} />
      </PageContainer>
    </Suspense>
  );
}
