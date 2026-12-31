"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { APP_CONFIG } from "@/lib/constants";
import { useUIStore } from "@/stores/ui-store";
import { useLocale } from "@/lib/i18n";
import { AppSidebar } from "./app-sidebar";
import { MobileSidebar } from "./mobile-sidebar";
import { AppHeader } from "./app-header";
import { CommandMenu } from "@/components/shared/command-menu";
import { StockBarcodeScanner } from "@/components/inventory/stock-barcode-scanner";

interface DashboardShellProps {
  children: React.ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const { sidebarCollapsed, setLocale } = useUIStore();
  const { t } = useLocale();

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(APP_CONFIG.storageKeys.locale);
      if (saved === "fr" || saved === "darija") {
        setLocale(saved);
      }
    } catch {
      // ignore
    }
  }, [setLocale]);

  return (
    <div className="min-h-screen bg-[#F6F8FC] dark:bg-[#070D19] flex">
      {/* Fixed Desktop Sidebar */}
      <AppSidebar />

      {/* Mobile Drawer */}
      <MobileSidebar />

      {/* Global Command Palette */}
      <CommandMenu />

      {/* Global Barcode Scanner Modal */}
      <StockBarcodeScanner />

      {/* Main Content Area */}
      <div
        className={cn(
          "flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out",
          sidebarCollapsed ? "md:pl-20" : "md:pl-64"
        )}
      >
        <AppHeader />
        <main className="flex-1 pb-12 overflow-y-auto">
          <React.Suspense
            fallback={
              <div className="p-8 text-center text-sm text-slate-400">
                {t("Chargement...", "جاري التحميل...")}
              </div>
            }
          >
            {children}
          </React.Suspense>
        </main>
      </div>
    </div>
  );
}
