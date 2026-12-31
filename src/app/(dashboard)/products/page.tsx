import * as React from "react";
import { PageContainer } from "@/components/layout/page-container";
import { ProductsHeader } from "@/components/products/products-header";
import { ProductsStats } from "@/components/products/products-stats";
import { ProductsTable } from "@/components/products/products-table";

export const metadata = {
  title: "السلعة | Ben Alla Info",
  description: "كاع السلعة ديال المحل: الأثمنة، الستوك، والكاطالوݣ.",
};

export default function ProductsPage() {
  return (
    <PageContainer className="space-y-6">
      {/* 1. Page Header with Title and Actions */}
      <ProductsHeader />

      {/* 2. 5 KPI Summary Cards */}
      <ProductsStats />

      {/* 3. Products Data Table with Filters, Sorting, Selection, Actions */}
      <React.Suspense fallback={<div className="p-8 text-center text-sm text-slate-400">...</div>}>
        <ProductsTable />
      </React.Suspense>
    </PageContainer>
  );
}
