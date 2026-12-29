import { PageContainer } from "@/components/layout/page-container";
import { CreateRepairForm } from "@/components/repairs/create-repair-form";

export const metadata = {
  title: "Nouvelle réparation | Ben Alla Info Management",
  description: "Formulaire d'admission d'appareil, état des lieux physique et création d'ordre de réparation (OR).",
};

export default function NewRepairPage() {
  return (
    <PageContainer className="max-w-[1400px] py-6 space-y-6">
      <CreateRepairForm />
    </PageContainer>
  );
}
