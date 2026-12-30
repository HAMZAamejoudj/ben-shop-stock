import { PageContainer } from "@/components/layout/page-container";
import { CustomersView } from "@/components/customers/customers-view";

export const metadata = {
  title: "Clients | Ben Alla Info Management",
  description:
    "Fichier clients : achats, réparations en cours et montants restant à encaisser.",
};

export default function CustomersPage() {
  return (
    <PageContainer className="space-y-6">
      <CustomersView />
    </PageContainer>
  );
}
