import { PageContainer } from "@/components/layout/page-container";
import { CreateRepairForm } from "@/components/repairs/create-repair-form";
import { SHOP } from "@/lib/shop";

export const metadata = {
  title: `دوسي جديد | ${SHOP.name}`,
  description: "سجّل جهاز جديد: الكليان، الجهاز، حالتو ملي وصل، والثمن التقريبي.",
};

export default function NewRepairPage() {
  return (
    <PageContainer className="max-w-[1400px] py-6 space-y-6">
      <CreateRepairForm />
    </PageContainer>
  );
}
