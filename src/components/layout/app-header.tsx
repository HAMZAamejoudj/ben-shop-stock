"use client";

import * as React from "react";
import { Search, Menu, ScanLine, Languages, Download } from "lucide-react";
import { useUIStore } from "@/stores/ui-store";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { StoreSelector } from "@/components/shared/store-selector";
import { NotificationsPopover } from "@/components/shared/notifications-popover";
import { UserNav } from "@/components/shared/user-nav";
import { TicketScanDialog } from "@/components/shared/ticket-scan-dialog";
import { usePwaStore } from "@/components/shared/pwa-register";

export function AppHeader() {
  const { setMobileSidebarOpen, toggleCommand } = useUIStore();
  const { locale, setLocale, t } = useLocale();
  const [scanOpen, setScanOpen] = React.useState(false);
  const deferredPrompt = usePwaStore((s) => s.deferredPrompt);
  const installApp = usePwaStore((s) => s.installApp);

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
    <header className="sticky top-0 z-20 flex h-14 sm:h-16 w-full items-center justify-between gap-2 border-b border-[#E8EEF5] bg-white/90 px-2.5 sm:px-6 backdrop-blur-md transition-all dark:bg-[#0B1528]/90 dark:border-[#1A2E54]">
      {/* Left: Mobile hamburger & Global Search */}
      <div className="flex items-center gap-1.5 sm:gap-3 sm:flex-1 min-w-0 max-w-xl">
        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileSidebarOpen(true)}
          type="button"
          className="flex md:hidden h-9 w-9 items-center justify-center rounded-xl text-slate-600 hover:text-[#111B35] hover:bg-slate-100 transition-colors shrink-0 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800"
          aria-label="Ouvrir le menu de navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Global Search Trigger */}
        <button
          type="button"
          onClick={toggleCommand}
          className="group flex h-9 w-9 sm:h-10 sm:w-full sm:max-w-md items-center justify-center sm:justify-start gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-0 sm:px-3.5 text-xs text-slate-500 sm:text-slate-400 hover:border-slate-300 hover:bg-white hover:text-slate-600 transition-all duration-150 shadow-2xs outline-none shrink-0 sm:shrink sm:min-w-0 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:bg-slate-900 dark:text-slate-400"
          aria-label={t("Recherche rapide", "قلّب ف التطبيق")}
        >
          <Search className="h-4 w-4 text-slate-500 sm:text-slate-400 group-hover:text-[#155DFC] transition-colors shrink-0" />
          <span className="hidden sm:inline truncate flex-1 text-left">
            {t(
              "Rechercher un produit, un client, une réparation...",
              "قلّب على سلعة، كليان، ولا ريباراسيون..."
            )}
          </span>
          <kbd className="hidden sm:inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-500 shadow-3xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <span>Ctrl</span>
            <span>+</span>
            <span>K</span>
          </kbd>
        </button>
      </div>

      {/* Right: Language Switcher, Scanner, Store Selector, Notifications, User Profile */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {/* Language Switcher (FR / الدارجة) */}
        <div
          role="group"
          aria-label={t("Choisir la langue", "ختار اللغة")}
          className="inline-flex h-9 sm:h-10 items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 sm:p-1 dark:border-slate-800 dark:bg-slate-900"
        >
          <Languages className="hidden md:block h-3.5 w-3.5 text-slate-400 mx-1.5 shrink-0" />
          <button
            type="button"
            onClick={() => setLocale("fr")}
            className={cn(
              "px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap",
              locale === "fr"
                ? "bg-white text-[#155DFC] shadow-xs dark:bg-slate-800 dark:text-blue-400"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            )}
          >
            FR
          </button>
          <button
            type="button"
            onClick={() => setLocale("darija")}
            className={cn(
              "px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap",
              locale === "darija"
                ? "bg-white text-[#155DFC] shadow-xs dark:bg-slate-800 dark:text-blue-400"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            )}
          >
            الدارجة
          </button>
        </div>

        {deferredPrompt && (
          <button
            type="button"
            onClick={() => void installApp()}
            title={t("Installer l'application", "تيليشارجي التطبيق")}
            aria-label={t("Installer l'application", "تيليشارجي التطبيق")}
            className="flex h-9 w-9 sm:h-10 sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-0 sm:px-3 text-xs font-semibold text-[#155DFC] hover:bg-blue-100 transition-colors shrink-0 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-400"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span className="hidden lg:inline">{t("Installer", "تيليشارجي")}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setScanOpen(true)}
          title={t("Scanner un ticket ou un article (F2)", "سكاني تيكي ولا سلعة (F2)")}
          aria-label={t("Scanner un ticket ou un article", "سكاني تيكي ولا سلعة")}
          className="flex h-9 w-9 sm:h-10 sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#155DFC] px-0 sm:px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 shrink-0"
        >
          <ScanLine className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
          <span className="hidden lg:inline">{t("Scanner", "سكاني")}</span>
        </button>

        <div className="hidden h-5 w-px bg-slate-200 dark:bg-slate-800 sm:block" />

        <div className="hidden sm:block">
          <StoreSelector />
        </div>

        <div className="h-5 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />

        <NotificationsPopover />

        <div className="hidden h-5 w-px bg-slate-200 dark:bg-slate-800 sm:block" />

        <UserNav />
      </div>

      <TicketScanDialog open={scanOpen} onOpenChange={setScanOpen} />
    </header>
  );
}
