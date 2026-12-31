"use client";

import Link from "next/link";
import {
  Pencil,
  Trash2,
  Boxes,
  ArrowLeft,
  ArrowRight,
  Laptop,
  Smartphone,
  Cpu,
  Gamepad2,
  Headphones,
  Bike,
  Monitor,
  Printer,
  Camera,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import type { ProductCategory } from "@/types/product";
import { cn } from "@/lib/utils";

export interface CategoryStats {
  articles: number;
  units: number;
  value: number;
  toReorder: number;
  bySub: Map<string, number>;
}

function getCategoryIcon(category: ProductCategory): {
  icon: LucideIcon;
  badgeClass: string;
} {
  const id = category.id.toLowerCase();
  const name = category.name.toLowerCase();

  if (id.includes("pieces") || name.includes("pièces")) {
    return { icon: Wrench, badgeClass: "bg-slate-100 text-slate-700" };
  }
  if (
    id.includes("component") ||
    id.includes("composant") ||
    name.includes("قطع") ||
    name.includes("هاردوير") ||
    name.includes("composant")
  ) {
    return { icon: Cpu, badgeClass: "bg-amber-50 text-amber-600" };
  }
  if (id.includes("ecran") || name.includes("écran") || name.includes("moniteur")) {
    return { icon: Monitor, badgeClass: "bg-indigo-50 text-indigo-600" };
  }
  if (
    id.includes("laptop") ||
    id.includes("pc-portables") ||
    id.includes("pc-bureau") ||
    name.includes("بيسي") ||
    name.includes("بورطابل") ||
    name.includes("pc") ||
    name.includes("ordinateur")
  ) {
    return { icon: Laptop, badgeClass: "bg-blue-50 text-[#155DFC]" };
  }
  if (
    id.includes("smartphone") ||
    name.includes("تيليفون") ||
    name.includes("téléphone") ||
    name.includes("mobile")
  ) {
    return { icon: Smartphone, badgeClass: "bg-violet-50 text-violet-600" };
  }
  if (
    id.includes("gaming") ||
    id.includes("consoles") ||
    name.includes("كونسول") ||
    name.includes("ݣيمينݣ") ||
    name.includes("console")
  ) {
    return { icon: Gamepad2, badgeClass: "bg-rose-50 text-rose-600" };
  }
  if (
    id.includes("accessor") ||
    id.includes("peripher") ||
    name.includes("أكسيسوار") ||
    name.includes("accessoire") ||
    name.includes("périphérique")
  ) {
    return { icon: Headphones, badgeClass: "bg-emerald-50 text-emerald-600" };
  }
  if (
    id.includes("scooter") ||
    id.includes("trottinette") ||
    name.includes("تروتينيت") ||
    name.includes("trottinette")
  ) {
    return { icon: Bike, badgeClass: "bg-cyan-50 text-cyan-600" };
  }
  if (id.includes("imprimante") || name.includes("imprimante")) {
    return { icon: Printer, badgeClass: "bg-teal-50 text-teal-600" };
  }
  if (id.includes("photo") || name.includes("photo") || name.includes("caméra")) {
    return { icon: Camera, badgeClass: "bg-sky-50 text-sky-600" };
  }
  return { icon: Boxes, badgeClass: "bg-slate-100 text-slate-600" };
}

export function CategoryCard({
  category,
  entry,
  onEdit,
  onDelete,
}: {
  category: ProductCategory;
  entry?: CategoryStats;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { t, isDarija } = useLocale();
  const { icon: CategoryIcon, badgeClass } = getCategoryIcon(category);

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-slate-300 hover:shadow-sm">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={cn(
                "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
                badgeClass
              )}
            >
              <CategoryIcon className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <p dir="auto" className="truncate text-base font-bold text-[#111B35] sm:text-lg">
                {category.name}
              </p>
              <p className="text-xs text-slate-500">
                <span className="tabular-nums">{category.subCategories.length}</span>{" "}
                {t("rayon(s)", "رايون")}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 gap-1.5">
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-xl"
              onClick={onEdit}
              aria-label={t(`Modifier ${category.name}`, `بدّل ${category.name}`)}
            >
              <Pencil className="h-3.5 w-3.5 text-slate-600" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-xl"
              onClick={onDelete}
              aria-label={t(`Supprimer ${category.name}`, `مسح ${category.name}`)}
            >
              <Trash2 className="h-3.5 w-3.5 text-rose-600" />
            </Button>
          </div>
        </div>

        {(entry?.toReorder ?? 0) > 0 && (
          <div className="mt-3">
            <span className="inline-flex items-center rounded-lg bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              <span className="tabular-nums mr-1">{entry?.toReorder}</span>
              {t("à recommander", "خاصك تكوماندي")}
            </span>
          </div>
        )}

        <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3.5">
          <div>
            <dt className="text-xs text-slate-500">
              {t("Articles", "شحال من سلعة")}
            </dt>
            <dd className="text-base font-bold tabular-nums text-[#111B35]">
              {entry?.articles ?? 0}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">{t("En stock", "ف الستوك")}</dt>
            <dd className="text-base font-bold tabular-nums text-[#111B35]">
              {entry?.units ?? 0}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">{t("Valeur", "الثمن")}</dt>
            <dd className="text-base font-bold tabular-nums text-[#111B35]">
              {formatCurrency(entry?.value ?? 0, {
                showDecimals: false,
                compact: true,
              })}
            </dd>
          </div>
        </dl>

        {category.subCategories.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
            {category.subCategories.map((sub) => (
              <span
                key={sub}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
              >
                <span className="truncate max-w-[140px]" dir="auto">
                  {sub}
                </span>
                <span className="font-bold tabular-nums text-slate-500">
                  {entry?.bySub.get(sub) ?? 0}
                </span>
              </span>
            ))}
          </div>
        )}
      </div>

      <Button
        asChild
        variant="outline"
        className="mt-4 h-10 w-full gap-2 rounded-xl text-xs sm:text-sm font-semibold"
      >
        <Link href={`/products?category=${encodeURIComponent(category.name)}`}>
          {t("Voir les articles", "شوف السلعة")}
          {isDarija ? (
            <ArrowLeft className="h-4 w-4" />
          ) : (
            <ArrowRight className="h-4 w-4" />
          )}
        </Link>
      </Button>
    </div>
  );
}
