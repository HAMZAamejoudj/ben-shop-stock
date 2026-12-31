import { PageContainer } from "@/components/layout/page-container";
import { DashboardWorkspace } from "@/components/dashboard/dashboard-workspace";

export default function DashboardPage() {
  return (
    <PageContainer className="max-w-[1600px] px-3 sm:px-5 lg:px-6 py-4 lg:py-5">
      <DashboardWorkspace />
    </PageContainer>
  );
}
