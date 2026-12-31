"use client";

import { Search, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLocale } from "@/lib/i18n";
import type { Product } from "@/types/product";

interface FilterGroup {
  id: string;
  label: string;
}

interface MovementFiltersProps {
  searchQuery: string;
  groupFilter: string;
  periodFilter: string;
  productFilter: string;
  filterGroups: FilterGroup[];
  products: Product[];
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onGroupChange: (value: string) => void;
  onPeriodChange: (value: string) => void;
  onProductChange: (value: string) => void;
  onReset: () => void;
}

export function MovementFilters({
  searchQuery,
  groupFilter,
  periodFilter,
  productFilter,
  filterGroups,
  products,
  hasActiveFilters,
  onSearchChange,
  onGroupChange,
  onPeriodChange,
  onProductChange,
  onReset,
}: MovementFiltersProps) {
  const { t } = useLocale();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t(
              "Chercher un article, une référence ou un code-barres…",
              "قلّب على سلعة، رقم، ولا كود بار…"
            )}
            className="h-12 rounded-xl border-slate-200 pl-11 text-base"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:w-auto">
          <Select value={groupFilter} onValueChange={onGroupChange}>
            <SelectTrigger className="h-12 rounded-xl border-slate-200 text-sm lg:w-52">
              <SelectValue placeholder={t("Type", "النوع")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("Tous les mouvements", "كاع الحركات")}</SelectItem>
              {filterGroups.map((g) => (
                <SelectItem key={g.id} value={g.id}>
                  {g.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={periodFilter} onValueChange={onPeriodChange}>
            <SelectTrigger className="h-12 rounded-xl border-slate-200 text-sm lg:w-44">
              <SelectValue placeholder={t("Période", "الوقت")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("Depuis le début", "من البداية")}</SelectItem>
              <SelectItem value="today">{t("Aujourd'hui", "اليوم")}</SelectItem>
              <SelectItem value="7d">{t("7 derniers jours", "آخر 7 أيام")}</SelectItem>
              <SelectItem value="30d">{t("30 derniers jours", "آخر 30 يوم")}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={productFilter} onValueChange={onProductChange}>
            <SelectTrigger className="h-12 rounded-xl border-slate-200 text-sm lg:w-52">
              <SelectValue placeholder={t("Article", "السلعة")} />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              <SelectItem value="all">{t("Tous les articles", "كاع السلع")}</SelectItem>
              {products.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            onClick={onReset}
            className="h-12 shrink-0 gap-2 rounded-xl text-sm text-slate-600 hover:text-slate-900"
          >
            <RotateCcw className="h-4 w-4" />
            {t("Tout afficher", "وري كلشي")}
          </Button>
        )}
      </div>
    </div>
  );
}
