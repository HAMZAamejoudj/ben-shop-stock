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
import { createClient } from "@/lib/supabase/client";
import { useLocale } from "@/lib/i18n";

export const PROFILE_STORAGE_KEY = "benalla_profile_override";

interface ProfileDisplay {
  name: string;
  email: string;
  role: string;
  initials: string;
}

function getInitials(name: string, email: string): string {
  const clean = name.trim();
  if (clean) {
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase();
  }
  return (email.slice(0, 2) || "BA").toUpperCase();
}

export function UserNav() {
  const { t } = useLocale();
  const [profile, setProfile] = React.useState<ProfileDisplay>({
    name: APP_CONFIG.currentUser.name,
    email: APP_CONFIG.currentUser.email,
    role: "owner",
    initials: APP_CONFIG.currentUser.initials,
  });

  const loadProfile = React.useCallback(async () => {
    let overrideName: string | null = null;
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { fullName?: string; shortName?: string };
        overrideName = parsed.fullName?.trim() || parsed.shortName?.trim() || null;
      }
    } catch {
      // ignore storage errors
    }

    try {
      const supabase = createClient();
      const { data: auth } = await supabase.auth.getUser();
      const user = auth.user;
      if (!user) return;

      const { data } = await supabase
        .from("profiles")
        .select("full_name, short_name, role")
        .eq("id", user.id)
        .maybeSingle();

      const email = user.email ?? APP_CONFIG.currentUser.email;
      const dbName = data?.full_name?.trim() || data?.short_name?.trim() || "";
      const name = overrideName || dbName || email.split("@")[0] || APP_CONFIG.currentUser.name;
      const role = data?.role || "owner";

      setProfile({
        name,
        email,
        role,
        initials: getInitials(name, email),
      });
    } catch {
      if (overrideName) {
        setProfile((prev) => ({
          ...prev,
          name: overrideName!,
          initials: getInitials(overrideName!, prev.email),
        }));
      }
    }
  }, []);

  React.useEffect(() => {
    loadProfile();
    const onUpdated = () => loadProfile();
    window.addEventListener("benalla:profile-updated", onUpdated);
    return () => window.removeEventListener("benalla:profile-updated", onUpdated);
  }, [loadProfile]);

  const roleLabel =
    ({
      owner: t("Propriétaire", "مول المحل"),
      manager: t("Responsable", "مسؤول"),
      cashier: t("Caissier", "كايسي"),
      technician: t("Technicien", "تكنيسيان"),
    })[profile.role] ?? t("Administrateur", "المدير");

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
            {profile.initials}
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
          </div>

          <div className="hidden sm:flex flex-col text-left">
            <span className="max-w-[130px] truncate text-xs font-semibold text-[#111B35] leading-none dark:text-white">
              {profile.name}
            </span>
            <span className="mt-0.5 text-[10px] text-slate-500 font-medium dark:text-slate-400">
              {roleLabel}
            </span>
          </div>
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56 p-1.5 rounded-xl shadow-xl">
        <DropdownMenuLabel className="font-normal py-2">
          <div className="flex flex-col space-y-1">
            <div className="flex items-center gap-1.5">
              <p className="truncate text-xs font-semibold leading-none text-[#111B35] dark:text-white">
                {profile.name}
              </p>
              <span className="inline-flex shrink-0 items-center gap-0.5 rounded px-1.5 py-0.2 text-[9px] font-semibold bg-blue-50 text-[#155DFC] dark:bg-blue-950/60 dark:text-blue-300">
                <ShieldCheck className="h-3 w-3" />
                {roleLabel}
              </span>
            </div>
            <p className="text-[11px] leading-none text-slate-400 truncate">
              {profile.email}
            </p>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <Link
            href="/settings#staff"
            className="flex items-center gap-2.5 py-2 cursor-pointer text-xs"
          >
            <User className="h-4 w-4 text-slate-400" />
            <span>{t("Mon Profil", "البروفيل ديالي")}</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <Link
            href="/settings"
            className="flex items-center gap-2.5 py-2 cursor-pointer text-xs"
          >
            <Settings className="h-4 w-4 text-slate-400" />
            <span>{t("Paramètres du magasin", "إعدادات المحل")}</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <form action="/auth/signout" method="post">
          <DropdownMenuItem asChild>
            <button
              type="submit"
              className="flex w-full items-center gap-2.5 py-2 text-xs text-rose-600 hover:text-rose-700 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>{t("Déconnexion", "تسجيل الخروج")}</span>
            </button>
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
