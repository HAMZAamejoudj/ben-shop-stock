"use client";

import * as React from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Store,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_CONFIG } from "@/lib/constants";
import { useUIStore } from "@/stores/ui-store";
import { SidebarNavigation } from "./sidebar-navigation";
import { BrandLogo, BrandMark } from "./brand-logo";

export function AppSidebar() {
  const { sidebarCollapsed, toggleSidebar, setSidebarCollapsed } = useUIStore();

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
        "hidden md:flex flex-col fixed inset-y-0 left-0 z-30 transition-all duration-300 ease-in-out border-r",
        "bg-[#081A3B] border-[#0F2652] text-slate-100",
        sidebarCollapsed ? "w-20" : "w-64"
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between px-3 border-b border-[#0F2652]/80 shrink-0">
        <Link
          href="/"
          aria-label="Ben Alla Info - Tableau de bord"
          className={cn(
            "flex items-center overflow-hidden transition-all duration-200 outline-none rounded-lg",
            "focus-visible:ring-2 focus-visible:ring-blue-400",
            sidebarCollapsed ? "justify-center w-full" : "justify-start w-full"
          )}
        >
          {sidebarCollapsed ? (
            <BrandMark size={36} />
          ) : (
            <BrandLogo width={168} variant="plate" priority className="w-full" />
          )}
        </Link>
      </div>

      {/* Navigation Links */}
      <React.Suspense fallback={<div className="flex-1" />}>
        <SidebarNavigation collapsed={sidebarCollapsed} />
      </React.Suspense>

      {/* Collapse / Expand Toggle Button */}
      <div className="px-3 py-2 border-t border-[#0F2652]/70 shrink-0">
        <button
          onClick={toggleSidebar}
          type="button"
          aria-label={sidebarCollapsed ? "Agrandir le menu" : "Réduire le menu"}
          className={cn(
            "w-full flex items-center gap-2 rounded-lg py-2 px-3 text-xs font-medium text-slate-400 hover:text-white hover:bg-[#0F2652]/60 transition-colors duration-150 outline-none",
            sidebarCollapsed ? "justify-center px-0" : "justify-between"
          )}
        >
          {!sidebarCollapsed && <span>Réduire la barre latérale</span>}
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
                  Ben Alla Info
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" title="Magasin ouvert" />
              </div>
              <span className="text-[11px] text-slate-400 truncate">
                Gestion de votre magasin
              </span>
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-1">
            <div
              className="h-9 w-9 rounded-xl bg-[#0F2652]/50 border border-[#13336d]/50 flex items-center justify-center text-blue-400"
              title="Ben Alla Info - Gestion de votre magasin"
            >
              <Store className="h-4 w-4" />
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
