"use client";

import * as React from "react";
import { Store, ChevronDown, Check } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useUIStore } from "@/stores/ui-store";

export function StoreSelector() {
  const { selectedStore } = useUIStore();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-1.5 sm:gap-2 rounded-xl border border-slate-200 bg-white px-2 sm:px-3 py-1.5 text-xs font-medium text-[#111B35] shadow-xs hover:bg-slate-50 hover:border-slate-300 transition-colors duration-150 outline-none shrink-0 dark:border-slate-800 dark:bg-[#0B1528] dark:text-slate-100 dark:hover:bg-slate-800"
          aria-label="Sélectionner un magasin"
        >
          <div className="flex h-5 w-5 items-center justify-center rounded-md bg-[#155DFC]/10 text-[#155DFC] shrink-0">
            <Store className="h-3.5 w-3.5" />
          </div>
          <span className="hidden sm:inline font-semibold max-w-[130px] truncate">
            {selectedStore.shortName}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64 p-1.5 rounded-xl shadow-xl">
        <DropdownMenuLabel className="text-slate-400 text-[10px] tracking-wider uppercase">
          Magasins & Points de Vente
        </DropdownMenuLabel>

        {/* Current Active Store */}
        <DropdownMenuItem className="flex items-center justify-between py-2 cursor-pointer bg-blue-50/50 dark:bg-blue-950/30 rounded-lg">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-[#155DFC] text-white flex items-center justify-center shrink-0">
              <Store className="h-4 w-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-[#111B35] dark:text-white">
                {selectedStore.name}
              </span>
              <span className="text-[10px] text-slate-400">
                {selectedStore.city} • Principal
              </span>
            </div>
          </div>
          <Check className="h-4 w-4 text-[#155DFC]" />
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <div className="px-2.5 py-1.5 text-[11px] text-slate-400 leading-normal">
          Support multi-magasins prêt pour vos futurs points de vente (Phase 2).
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
