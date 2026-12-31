"use client";

import * as React from "react";
import {
  Laptop,
  Monitor,
  Smartphone,
  Tablet,
  Gamepad2,
  Cpu,
  Headphones,
  Bike,
  Package,
  Layers,
  ChevronLeft,
} from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Product, ProductCategory } from "@/types/product";

interface ProductsCategoryPanelProps {
  products: Product[];
  categories: ProductCategory[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onCollapse?: () => void;
  collapsible?: boolean;
}

function getCategoryIcon(name: string) {
  const n = name.toLowerCase();
  if (n.includes("portable") || n.includes("laptop")) return Laptop;
  if (n.includes("bureau") || n.includes("desktop") || n.includes("tv") || n.includes("écran"))
    return Monitor;
  if (n.includes("smartphone") || n.includes("téléphone")) return Smartphone;
  if (n.includes("tablette")) return Tablet;
  if (n.includes("console") || n.includes("jeu")) return Gamepad2;
  if (n.includes("composant")) return Cpu;
  if (n.includes("trottinette")) return Bike;
  if (n.includes("périphérique") || n.includes("accessoire")) return Headphones;
  return Package;
}

export function ProductsCategoryPanel({
  products,
  categories,
  selectedCategory,
  onSelectCategory,
  onCollapse,
  collapsible = false,
}: ProductsCategoryPanelProps) {
  const { t, isDarija } = useLocale();

  const counts = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      map.set(p.category, (map.get(p.category) ?? 0) + 1);
    }
    return map;
  }, [products]);

  return (
    <aside
      aria-label={t("Catégories de produits", "أقسام السلعة")}
      className="w-60 shrink-0 rounded-2xl border border-[#E8EEF5] bg-white p-3 shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528] space-y-2"
    >
      <div className="flex items-center justify-between px-2 py-1">
        <h2 className="text-xs font-bold text-[#111B35] dark:text-white">
          {t("Catégories", "الأقسام (الأنواع)")}
        </h2>
        {collapsible && onCollapse && (
          <button
            type="button"
            onClick={onCollapse}
            className="h-7 w-7 rounded-lg text-slate-400 hover:text-[#111B35] hover:bg-slate-100 flex items-center justify-center dark:hover:bg-slate-800 dark:hover:text-white"
            title={t("Réduire le panneau", "صغّر القائمة")}
          >
            <ChevronLeft className={cn("h-4 w-4", isDarija && "rotate-180")} />
          </button>
        )}
      </div>

      <div className="space-y-1">
        <button
          type="button"
          onClick={() => onSelectCategory("all")}
          className={cn(
            "w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-colors",
            selectedCategory === "all"
              ? "bg-[#155DFC] text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-100 hover:text-[#111B35] dark:text-slate-300 dark:hover:bg-slate-800"
          )}
        >
          <span className="flex items-center gap-2 truncate">
            <Layers className="h-4 w-4 shrink-0" />
            <span className="truncate">{t("Toutes", "الكل")}</span>
          </span>
          <span
            className={cn(
              "text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded-md",
              selectedCategory === "all"
                ? "bg-white/20 text-white"
                : "text-slate-500 dark:text-slate-400"
            )}
          >
            {products.length}
          </span>
        </button>

        {categories.map((cat) => {
          const Icon = getCategoryIcon(cat.name);
          const count = counts.get(cat.name) ?? 0;
          const isActive = selectedCategory === cat.name;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.name)}
              className={cn(
                "w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-colors",
                isActive
                  ? "bg-[#155DFC] text-white font-semibold shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-[#111B35] dark:text-slate-300 dark:hover:bg-slate-800"
              )}
            >
              <span className="flex items-center gap-2 truncate">
                <Icon className="h-4 w-4 shrink-0 opacity-80" />
                <span className="truncate">{cat.name}</span>
              </span>
              <span
                className={cn(
                  "text-[11px] font-semibold tabular-nums",
                  isActive ? "text-white" : "text-slate-400"
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
