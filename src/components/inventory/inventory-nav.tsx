"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  ArrowDownToLine,
  ArrowUpFromLine,
  History,
  ClipboardCheck,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useProductsStore } from "@/stores/products-store";
import { useInventoryStore } from "@/stores/inventory-store";
import { useLocale } from "@/lib/i18n";

export function InventoryNav() {
  const { t, isDarija } = useLocale();
  const pathname = usePathname();
  const products = useProductsStore((state) => state.products);
  const countSessions = useInventoryStore((state) => state.countSessions);

  const lowStockCount = products.filter(
    (p) => p.quantity <= p.alertThreshold
  ).length;

  const activeSessionsCount = countSessions.filter(
    (s) => s.status === "in_progress" || s.status === "pending_approval"
  ).length;

  const tabs = [
    {
      title: t("Mon stock", "الستوك ديالي"),
      href: "/inventory",
      icon: Boxes,
      exact: true,
    },
    {
      title: t("Entrée de marchandise", "سلعة داخلة"),
      href: "/inventory/receipts/new",
      icon: ArrowDownToLine,
    },
    {
      title: t("Sortie de marchandise", "سلعة خارجة"),
      href: "/inventory/outputs/new",
      icon: ArrowUpFromLine,
    },
    {
      title: t("Historique", "كلشي اللي وقع"),
      href: "/inventory/movements",
      icon: History,
    },
    {
      title: t("Comptage en magasin", "حساب المحل"),
      href: "/inventory/counts",
      icon: ClipboardCheck,
      badge: activeSessionsCount > 0 ? activeSessionsCount : undefined,
      badgeVariant: "blue",
    },
    {
      title: t("À recommander", "خاصك تكومندي"),
      href: "/inventory/alerts",
      icon: AlertTriangle,
      badge: lowStockCount > 0 ? lowStockCount : undefined,
      badgeVariant: "amber",
    },
  ];

  return (
    <div
      dir={isDarija ? "rtl" : "ltr"}
      className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0B1528]"
    >
      <div className="flex items-center gap-1 overflow-x-auto px-3 py-1.5 scrollbar-none sm:px-6 max-w-[1600px] mx-auto">
        {tabs.map((tab) => {
          const isActive = tab.exact
            ? pathname === tab.href
            : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          const Icon = tab.icon;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "group inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all duration-150 shrink-0",
                isActive
                  ? "bg-[#155DFC]/10 text-[#155DFC] font-semibold dark:bg-blue-950/60 dark:text-blue-400"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  isActive
                    ? "text-[#155DFC] dark:text-blue-400"
                    : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                )}
              />
              <span>{tab.title}</span>
              {tab.badge !== undefined && (
                <span
                  className={cn(
                    "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold leading-none",
                    tab.badgeVariant === "amber"
                      ? "bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800"
                      : "bg-blue-100 text-blue-700 border border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800"
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
