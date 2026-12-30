import { PageContainer } from "@/components/layout/page-container";
import { PurchasesView } from "@/components/purchases/purchases-view";

export const metadata = {
  title: "Achats & Réceptions | Ben Alla Info Management",
  description:
    "Commandes fournisseurs, réception de la marchandise et suivi de ce qui reste à payer.",
};

export default function PurchasesPage() {
  return (
    <PageContainer className="space-y-6">
      <PurchasesView />
    </PageContainer>
  );
}
