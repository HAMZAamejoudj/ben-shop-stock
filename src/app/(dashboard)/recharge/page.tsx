import { notFound } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { RechargeView } from "@/components/recharge/recharge-view";
import { FEATURES } from "@/lib/features";

export const metadata = {
  title: "التعبئة",
  description: "التعبئة بالجملة: البيع، الستوك، النسب ديال الكليان والربح.",
};

export default function RechargePage() {
  if (!FEATURES.recharge) notFound();
  return (
    <PageContainer>
      <RechargeView />
    </PageContainer>
  );
}
