"use client";

import * as React from "react";
import { Search, Menu, ScanLine } from "lucide-react";
import { useUIStore } from "@/stores/ui-store";
import { StoreSelector } from "@/components/shared/store-selector";
import { NotificationsPopover } from "@/components/shared/notifications-popover";
import { UserNav } from "@/components/shared/user-nav";
import { TicketScanDialog } from "@/components/shared/ticket-scan-dialog";

export function AppHeader() {
  const { setMobileSidebarOpen, toggleCommand } = useUIStore();
  const [scanOpen, setScanOpen] = React.useState(false);

  // F2 anywhere opens the counter scanner — hands stay on the barcode reader.
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "F2") {
        e.preventDefault();
        setScanOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-[#E8EEF5] bg-white/90 px-3 sm:px-6 backdrop-blur-md transition-all dark:bg-[#0B1528]/90 dark:border-[#1A2E54]">
      {/* Left: Mobile hamburger & Global Search */}
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 max-w-xl">
        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileSidebarOpen(true)}
          type="button"
          className="flex md:hidden rounded-lg p-2 text-slate-500 hover:text-[#111B35] hover:bg-slate-100 transition-colors shrink-0 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
          aria-label="Ouvrir le menu de navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Global Search Trigger */}
        <button
          type="button"
          onClick={toggleCommand}
          className="group flex h-9 sm:h-10 w-full max-w-md items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 sm:px-3.5 text-xs text-slate-400 hover:border-slate-300 hover:bg-white hover:text-slate-600 transition-all duration-150 shadow-2xs outline-none min-w-0 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-900 dark:text-slate-400"
          aria-label="Recherche rapide dans l'application"
        >
          <Search className="h-4 w-4 text-slate-400 group-hover:text-[#155DFC] transition-colors shrink-0" />
          <span className="hidden sm:inline truncate flex-1 text-left">
            Rechercher un produit, un client, une réparation...
          </span>
          <span className="inline sm:hidden truncate flex-1 text-left text-[11px]">
            Rechercher...
          </span>
          <kbd className="hidden sm:inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-500 shadow-3xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <span>Ctrl</span>
            <span>+</span>
            <span>K</span>
          </kbd>
        </button>
      </div>

      {/* Right: Store Selector, Notifications, User Profile */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 ml-2">
        <button
          type="button"
          onClick={() => setScanOpen(true)}
          title="Scanner un ticket ou un article (F2)"
          aria-label="Scanner un ticket ou un article"
          className="flex h-10 items-center gap-2 rounded-xl bg-[#155DFC] px-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 sm:px-4"
        >
          <ScanLine className="h-5 w-5 shrink-0" />
          <span className="hidden lg:inline">Scanner</span>
        </button>

        <div className="hidden h-5 w-px bg-slate-200 dark:bg-slate-800 sm:block" />

        <StoreSelector />

        <div className="h-5 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />

        <NotificationsPopover />

        <div className="h-5 w-px bg-slate-200 dark:bg-slate-800" />

        <UserNav />
      </div>

      <TicketScanDialog open={scanOpen} onOpenChange={setScanOpen} />
    </header>
  );
}
