import { PageContainer } from "@/components/layout/page-container";
import { SalesHeader } from "@/components/sales/sales-header";
import { SalesStats } from "@/components/sales/sales-stats";
import { SalesTable } from "@/components/sales/sales-table";

export const metadata = {
  title: "البيعات | Ben Alla Info",
  description: "كل التشيكيات اللي خرجات من الكيس: شكون شرا، شنو شرا، وشحال خلّص.",
};

export default function SalesPage() {
  return (
    <PageContainer dir="rtl" className="space-y-6">
      {/* 1. العنوان والزرار */}
      <SalesHeader />

      {/* 2. ربعة أرقام مهمين */}
      <SalesStats />

      {/* 3. جدول البيعات بالقلّاب والفيلتر */}
      <SalesTable />
    </PageContainer>
  );
}
