import { PageContainer } from "@/components/layout/page-container";
import { RepairsHeader } from "@/components/repairs/repairs-header";
import { RepairsStats } from "@/components/repairs/repairs-stats";
import { RepairsList } from "@/components/repairs/repairs-list";
import { SHOP } from "@/lib/shop";

export const metadata = {
  title: `Liste des réparations | ${SHOP.name}`,
  description: "Vue liste complète des dossiers de réparation.",
};

export default function RepairsListPage() {
  return (
    <PageContainer className="space-y-6">
      {/* 1. Header with Title, Actions & CSV Export */}
      <RepairsHeader />

      {/* 2. Four plain-language workshop KPIs */}
      <RepairsStats />

      {/* 3. Repair files as readable cards, with quick filters and search */}
      <RepairsList />
    </PageContainer>
  );
}
