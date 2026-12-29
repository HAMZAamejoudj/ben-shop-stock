import { PageContainer } from "@/components/layout/page-container";
import { RepairsHeader } from "@/components/repairs/repairs-header";
import { RepairsStats } from "@/components/repairs/repairs-stats";
import { RepairsTable } from "@/components/repairs/repairs-table";

export const metadata = {
  title: "Gestion des réparations | Ben Alla Info Management",
  description: "Gérez les appareils déposés, les diagnostics, les interventions et les livraisons.",
};

export default function RepairsPage() {
  return (
    <PageContainer className="space-y-6">
      {/* 1. Header with Title, Actions & CSV Export */}
      <RepairsHeader />

      {/* 2. 6 Workshop KPI Metrics */}
      <RepairsStats />

      {/* 3. Interactive Repairs Table with Search & Multi-Filters */}
      <RepairsTable />
    </PageContainer>
  );
}
