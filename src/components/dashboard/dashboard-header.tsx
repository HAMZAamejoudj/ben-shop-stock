"use client";

import * as React from "react";
import { Calendar as CalendarIcon, ChevronDown, Check } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DATE_PRESETS, type DatePresetId } from "@/lib/constants";
import { useUIStore } from "@/stores/ui-store";

export function DashboardHeader() {
  const { selectedDatePreset, setSelectedDatePreset } = useUIStore();

  const currentPreset =
    DATE_PRESETS.find((p) => p.id === selectedDatePreset) || DATE_PRESETS[0];

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      {/* Title & Greeting */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111B35] dark:text-white">
          Tableau de bord
        </h1>
        <p className="text-sm text-[#64748B] dark:text-slate-400">
          Bonjour <span className="font-semibold text-slate-800 dark:text-slate-200">Yassine</span> ! Voici la performance de votre magasin aujourd&apos;hui.
        </p>
      </div>

      {/* Date Filter & Status */}
      <div className="flex items-center gap-3">
        {/* Preset Selector */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#111B35] shadow-xs hover:bg-slate-50 hover:border-slate-300 transition-colors duration-150 outline-none dark:border-slate-800 dark:bg-[#0B1528] dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <CalendarIcon className="h-4 w-4 text-[#155DFC]" />
              <span>{currentPreset.label}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-48 p-1.5 rounded-xl shadow-lg">
            {DATE_PRESETS.map((preset) => (
              <DropdownMenuItem
                key={preset.id}
                onClick={() => setSelectedDatePreset(preset.id as DatePresetId)}
                className="flex items-center justify-between text-xs py-2 cursor-pointer rounded-lg"
              >
                <span>{preset.label}</span>
                {preset.id === selectedDatePreset && (
                  <Check className="h-3.5 w-3.5 text-[#155DFC]" />
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Current Date Badge */}
        <div className="hidden sm:inline-flex items-center rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600 dark:bg-slate-800/80 dark:text-slate-400">
          <span>mar. 28 janv. 2025</span>
        </div>
      </div>
    </div>
  );
}
