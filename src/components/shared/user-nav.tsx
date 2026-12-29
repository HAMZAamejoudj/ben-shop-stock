"use client";

import * as React from "react";
import Link from "next/link";
import { User, Settings, LogOut, ShieldCheck } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { APP_CONFIG } from "@/lib/constants";

export function UserNav() {
  const user = APP_CONFIG.currentUser;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2.5 rounded-xl p-1 sm:px-2.5 sm:py-1 hover:bg-slate-100 transition-colors duration-150 outline-none dark:hover:bg-slate-800"
          aria-label="Menu utilisateur"
        >
          {/* Avatar with initials */}
          <div className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#155DFC] to-[#0A3BB0] text-white text-xs font-bold shadow-xs">
            {user.initials}
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
          </div>

          <div className="hidden sm:flex flex-col text-left">
            <span className="text-xs font-semibold text-[#111B35] leading-none dark:text-white">
              {user.name}
            </span>
            <span className="text-[10px] text-slate-500 font-medium dark:text-slate-400">
              {user.role}
            </span>
          </div>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56 p-1.5 rounded-xl shadow-xl">
        <DropdownMenuLabel className="font-normal py-2">
          <div className="flex flex-col space-y-1">
            <div className="flex items-center gap-1.5">
              <p className="text-xs font-semibold leading-none text-[#111B35] dark:text-white">
                {user.name}
              </p>
              <span className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.2 text-[9px] font-semibold bg-blue-50 text-[#155DFC] dark:bg-blue-950/60 dark:text-blue-300">
                <ShieldCheck className="h-3 w-3" />
                Admin
              </span>
            </div>
            <p className="text-[11px] leading-none text-slate-400 truncate">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <Link
            href="/settings"
            className="flex items-center gap-2.5 py-2 cursor-pointer text-xs"
          >
            <User className="h-4 w-4 text-slate-400" />
            <span>Mon Profil</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <Link
            href="/settings"
            className="flex items-center gap-2.5 py-2 cursor-pointer text-xs"
          >
            <Settings className="h-4 w-4 text-slate-400" />
            <span>Paramètres du magasin</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Honest Phase 1 indication for Logout */}
        <DropdownMenuItem
          disabled
          className="flex items-center gap-2.5 py-2 text-xs text-slate-400 cursor-not-allowed opacity-60"
        >
          <LogOut className="h-4 w-4" />
          <div className="flex items-center justify-between w-full">
            <span>Déconnexion</span>
            <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded dark:bg-slate-800">
              Phase 2
            </span>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
