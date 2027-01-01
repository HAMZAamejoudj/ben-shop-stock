import { PageContainer } from "@/components/layout/page-container";
import { ReportsView } from "@/components/reports/reports-view";
import { SHOP } from "@/lib/shop";

export const metadata = {
  title: `Rapports | ${SHOP.name}`,
  description:
    "Chiffre d'affaires, marge, TVA, rotation du stock et performance de l'atelier.",
};

export default function ReportsPage() {
  return (
    <PageContainer>
      <ReportsView />
    </PageContainer>
  );
}
