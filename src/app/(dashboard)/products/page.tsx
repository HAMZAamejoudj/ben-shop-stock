import * as React from "react";
import { PageContainer } from "@/components/layout/page-container";
import { ProductsHeader } from "@/components/products/products-header";
import { ProductsStats } from "@/components/products/products-stats";
import { ProductsTable } from "@/components/products/products-table";
import { ProductsWorkspace } from "@/components/products/products-workspace";
import { SHOP } from "@/lib/shop";

export const metadata = {
  title: `السلعة | ${SHOP.name}`,
  description: "كاع السلعة ديال المحل: الأثمنة، الستوك، والكاطالوݣ.",
};

export default function ProductsPage() {
  return (
    <PageContainer className="max-w-[1600px] px-3 sm:px-5 lg:px-6 py-4 lg:py-5">
      <ProductsWorkspace>
        {/* 1. Page Header with Title and Actions */}
        <ProductsHeader />

        {/* 2. 5 KPI Summary Cards */}
        <ProductsStats />

        {/* 3. Adaptive Category Panel + Products Table / Mobile Cards */}
        <React.Suspense fallback={<div className="p-8 text-center text-sm text-slate-400">...</div>}>
          <ProductsTable />
        </React.Suspense>
      </ProductsWorkspace>
    </PageContainer>
  );
}
