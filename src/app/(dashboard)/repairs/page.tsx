import { PageContainer } from "@/components/layout/page-container";
import { RepairsHeader } from "@/components/repairs/repairs-header";
import { RepairsStats } from "@/components/repairs/repairs-stats";
import { RepairsList } from "@/components/repairs/repairs-list";

export const metadata = {
  title: "الريباراسيون | Ben Alla Info",
  description: "كل جهاز خلّاه عندك شي كليان: فين واصل، شحال غادي يكلّف، وإمتا غادي يهزّو.",
};

export default function RepairsPage() {
  return (
    <PageContainer dir="rtl" className="space-y-6">
      {/* 1. Header with Title, Actions & CSV Export */}
      <RepairsHeader />

      {/* 2. Four plain-language workshop KPIs */}
      <RepairsStats />

      {/* 3. Repair files as readable cards, with quick filters and search */}
      <RepairsList />
    </PageContainer>
  );
}
