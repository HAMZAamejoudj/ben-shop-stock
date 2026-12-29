import { PageContainer } from "@/components/layout/page-container";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardStats } from "@/components/dashboard/dashboard-stats";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { SalesChart } from "@/components/dashboard/sales-chart";
import { CategoryDistributionChart } from "@/components/dashboard/category-distribution-chart";
import { LowStockAlerts } from "@/components/dashboard/low-stock-alerts";
import { RecentSales } from "@/components/dashboard/recent-sales";
import { RecentRepairs } from "@/components/dashboard/recent-repairs";

export default function DashboardPage() {
  return (
    <PageContainer className="space-y-6">
      {/* 1. Header with greeting and date filters */}
      <DashboardHeader />

      {/* 2. Section A: 4 Key Performance Indicator cards */}
      <DashboardStats />

      {/* 3. Section G: Quick Actions strip */}
      <QuickActions />

      {/* 4. Section B & C: Sales Analytics and Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 xl:col-span-8">
          <SalesChart />
        </div>
        <div className="lg:col-span-5 xl:col-span-4">
          <CategoryDistributionChart />
        </div>
      </div>

      {/* 5. Section D, E, F: Stock Alerts, Recent Sales, Recent Repairs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        <LowStockAlerts />
        <RecentSales />
        <RecentRepairs />
      </div>
    </PageContainer>
  );
}
