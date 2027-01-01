"use client";

import * as React from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Store,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_CONFIG } from "@/lib/constants";
import { useUIStore } from "@/stores/ui-store";
import { useLocale } from "@/lib/i18n";
import { SidebarNavigation } from "./sidebar-navigation";
import { BrandLogo, BrandMark } from "./brand-logo";
import { SidebarInstallCard } from "@/components/shared/sidebar-install-card";
import { SHOP } from "@/lib/shop";

export function AppSidebar() {
  const { sidebarCollapsed, toggleSidebar, setSidebarCollapsed } = useUIStore();
  const { t } = useLocale();

  // Restore collapsed preference on client mount
  React.useEffect(() => {
    try {
      const stored = localStorage.getItem(APP_CONFIG.storageKeys.sidebarCollapsed);
      if (stored !== null) {
        setSidebarCollapsed(stored === "true");
      }
    } catch {
      // ignore
    }
  }, [setSidebarCollapsed]);

  return (
    <aside
      aria-label="Navigation principale"
      className={cn(
        "hidden md:flex flex-col fixed inset-y-0 left-0 z-30 transition-all duration-300 ease-in-out",
        "bg-[#081A3B] text-slate-100",
        sidebarCollapsed ? "w-20" : "w-64"
      )}
    >
      {/* Brand Header — full-bleed white bar aligned with AppHeader */}
      <div className="flex h-16 items-center justify-between gap-2 bg-white px-3 border-b border-r border-[#E8EEF5] shadow-2xs shrink-0">
        <Link
          href="/"
          aria-label={`${SHOP.name} - Tableau de bord`}
          className={cn(
            "flex items-center overflow-hidden transition-all duration-200 outline-none rounded-lg min-w-0",
            "focus-visible:ring-2 focus-visible:ring-blue-400",
            sidebarCollapsed ? "justify-center" : "flex-1 justify-start"
          )}
        >
          {sidebarCollapsed ? (
            <BrandMark size={32} className="shadow-none border border-slate-200" />
          ) : (
            <BrandLogo width={172} variant="bare" priority className="w-full px-1" />
          )}
        </Link>

        <button
          type="button"
          onClick={toggleSidebar}
          title={
            sidebarCollapsed
              ? t("Agrandir le menu", "كبّر المينو")
              : t("Réduire le menu", "صغّر المينو")
          }
          aria-label={
            sidebarCollapsed
              ? t("Agrandir le menu", "كبّر المينو")
              : t("Réduire le menu", "صغّر المينو")
          }
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Navigation Links */}
      <React.Suspense fallback={<div className="flex-1" />}>
        <SidebarNavigation collapsed={sidebarCollapsed} />
      </React.Suspense>

      {/* PWA Install Card */}
      <SidebarInstallCard collapsed={sidebarCollapsed} />

      {/* Collapse / Expand Toggle Button */}
      <div className="px-3 py-2 border-t border-[#0F2652]/70 shrink-0">
        <button
          onClick={toggleSidebar}
          type="button"
          aria-label={
            sidebarCollapsed
              ? t("Agrandir le menu", "كبّر المينو")
              : t("Réduire le menu", "صغّر المينو")
          }
          className={cn(
            "w-full flex items-center gap-2 rounded-lg py-2 px-3 text-xs font-medium text-slate-400 hover:text-white hover:bg-[#0F2652]/60 transition-colors duration-150 outline-none",
            sidebarCollapsed ? "justify-center px-0" : "justify-between"
          )}
        >
          {!sidebarCollapsed && (
            <span>{t("Réduire la barre latérale", "صغّر المينو")}</span>
          )}
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Store Identity Area at the bottom */}
      <div className="p-3 border-t border-[#0F2652] shrink-0 bg-[#06142e]/60">
        {!sidebarCollapsed ? (
          <div className="flex items-center gap-3 rounded-xl bg-[#0F2652]/50 p-2.5 border border-[#13336d]/50">
            <div className="h-8 w-8 rounded-lg bg-[#155DFC]/20 border border-[#155DFC]/30 flex items-center justify-center text-[#155DFC] shrink-0">
              <Store className="h-4 w-4 text-blue-400" />
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-white truncate">
                  {SHOP.name}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" title="Magasin ouvert" />
              </div>
              <span className="text-[11px] text-slate-400 truncate">
                {t("Gestion de votre magasin", "تسيير المحل ديالك")}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-1">
            <div
              className="h-9 w-9 rounded-xl bg-[#0F2652]/50 border border-[#13336d]/50 flex items-center justify-center text-blue-400"
              title={`${SHOP.name} - Gestion de votre magasin`}
            >
              <Store className="h-4 w-4" />
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
