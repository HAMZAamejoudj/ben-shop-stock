import { PageContainer } from "@/components/layout/page-container";
import { CreateRepairForm } from "@/components/repairs/create-repair-form";

export const metadata = {
  title: "دوسي جديد | Ben Alla Info",
  description: "سجّل جهاز جديد: الكليان، الجهاز، حالتو ملي وصل، والثمن التقريبي.",
};

export default function NewRepairPage() {
  return (
    <PageContainer dir="rtl" className="max-w-[1400px] py-6 space-y-6">
      <CreateRepairForm />
    </PageContainer>
  );
}
