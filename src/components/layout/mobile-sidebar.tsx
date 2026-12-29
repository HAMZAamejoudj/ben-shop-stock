"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Store } from "lucide-react";
import { useUIStore } from "@/stores/ui-store";
import { SidebarNavigation } from "./sidebar-navigation";

export function MobileSidebar() {
  const { mobileSidebarOpen, setMobileSidebarOpen } = useUIStore();
  const [logoError, setLogoError] = React.useState(false);

  // Close on Escape
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileSidebarOpen(false);
    };
    if (mobileSidebarOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileSidebarOpen, setMobileSidebarOpen]);

  if (!mobileSidebarOpen) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden flex" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-in fade-in-0 duration-200"
        onClick={() => setMobileSidebarOpen(false)}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className="relative flex flex-col w-72 max-w-[85vw] h-full bg-[#081A3B] border-r border-[#0F2652] text-slate-100 shadow-2xl animate-in slide-in-from-left duration-300 z-10">
        {/* Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-[#0F2652]/80 shrink-0">
          <Link
            href="/"
            onClick={() => setMobileSidebarOpen(false)}
            className="flex items-center gap-3 overflow-hidden"
          >
            {!logoError ? (
              <div className="h-9 w-9 rounded-xl bg-[#155DFC] flex items-center justify-center shrink-0">
                <Image
                  src="/images/logo.png"
                  alt="Ben Alla Info"
                  width={26}
                  height={26}
                  className="object-contain"
                  onError={() => setLogoError(true)}
                />
              </div>
            ) : (
              <div className="h-9 w-9 rounded-xl bg-[#155DFC] flex items-center justify-center text-white font-bold text-base shrink-0">
                BA
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-bold text-base tracking-tight text-white">
                Ben Alla Info
              </span>
              <span className="text-[11px] text-slate-400 font-medium">
                Gestion de votre magasin
              </span>
            </div>
          </Link>

          <button
            onClick={() => setMobileSidebarOpen(false)}
            type="button"
            className="rounded-lg p-2 text-slate-400 hover:text-white hover:bg-[#0F2652] transition-colors"
            aria-label="Fermer le menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Links */}
        <React.Suspense fallback={<div className="flex-1" />}>
          <SidebarNavigation
            collapsed={false}
            onItemClick={() => setMobileSidebarOpen(false)}
          />
        </React.Suspense>

        {/* Bottom Store Identity */}
        <div className="p-3 border-t border-[#0F2652] bg-[#06142e]/60 shrink-0">
          <div className="flex items-center gap-3 rounded-xl bg-[#0F2652]/50 p-2.5 border border-[#13336d]/50">
            <div className="h-8 w-8 rounded-lg bg-[#155DFC]/20 flex items-center justify-center text-blue-400 shrink-0">
              <Store className="h-4 w-4" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-white truncate">
                Ben Alla Info
              </span>
              <span className="text-[11px] text-slate-400 truncate">
                Magasin Ouvert • Témara
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
