"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAVIGATION_ITEMS } from "@/lib/navigation";
import { useLocale } from "@/lib/i18n";
import { useProductsStore } from "@/stores/products-store";
import { useRepairsStore } from "@/stores/repairs-store";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface SidebarNavigationProps {
  collapsed: boolean;
  onItemClick?: () => void;
}

export function SidebarNavigation({
  collapsed,
  onItemClick,
}: SidebarNavigationProps) {
  const pathname = usePathname();
  const { isDarija } = useLocale();
  const products = useProductsStore((s) => s.products);
  const productsHydrated = useProductsStore((s) => s.hydrated);
  const repairs = useRepairsStore((s) => s.repairs);

  const stockAlertsCount = React.useMemo(
    () =>
      productsHydrated
        ? products.filter((p) => p.status !== "archived" && p.quantity <= p.alertThreshold).length
        : 0,
    [products, productsHydrated]
  );

  const openRepairsCount = React.useMemo(
    () =>
      repairs.filter((r) => r.status !== "delivered" && r.status !== "cancelled").length,
    [repairs]
  );

  return (
    <TooltipProvider delayDuration={150}>
      <nav className="flex-1 min-h-0 space-y-1.5 px-3 py-4 overflow-y-auto">
        {NAVIGATION_ITEMS.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          const label = isDarija && item.titleDarija ? item.titleDarija : item.title;

          let badgeText: string | number | undefined =
            isDarija && item.badgeDarija !== undefined ? item.badgeDarija : item.badge;
          if (item.id === "inventory") {
            badgeText =
              stockAlertsCount > 0
                ? isDarija
                  ? `${stockAlertsCount} تنبيه`
                  : `${stockAlertsCount} ${stockAlertsCount > 1 ? "alertes" : "alerte"}`
                : undefined;
          } else if (item.id === "repairs") {
            badgeText = openRepairsCount > 0 ? openRepairsCount : undefined;
          }

          const linkContent = (
            <Link
              key={item.id}
              href={item.href}
              onClick={onItemClick}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 outline-none select-none",
                isActive
                  ? "bg-[#155DFC] text-white shadow-md shadow-blue-900/30 font-semibold"
                  : "text-slate-300 hover:bg-[#0F2652]/70 hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5 shrink-0 transition-transform duration-150 group-hover:scale-105",
                  isActive ? "text-white" : "text-slate-400 group-hover:text-white"
                )}
              />

              {!collapsed && (
                <span className="truncate flex-1 text-left">{label}</span>
              )}

              {!collapsed && badgeText && (
                <span
                  className={cn(
                    "ml-auto text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0",
                    isActive
                      ? "bg-white/20 text-white"
                      : item.badgeVariant === "warning"
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      : "bg-[#155DFC]/20 text-blue-300 border border-blue-400/20"
                  )}
                >
                  {badgeText}
                </span>
              )}
            </Link>
          );

          if (collapsed) {
            return (
              <Tooltip key={item.id}>
                <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                <TooltipContent side="right" className="flex items-center gap-2">
                  <span>{label}</span>
                  {badgeText && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/20">
                      {badgeText}
                    </span>
                  )}
                </TooltipContent>
              </Tooltip>
            );
          }

          return <div key={item.id}>{linkContent}</div>;
        })}
      </nav>
    </TooltipProvider>
  );
}
