"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  RotateCcw,
  ChevronDown,
  PackageSearch,
  Plus,
  Minus,
  Scale,
  Smartphone,
  Laptop,
  Monitor,
  Gamepad2,
  Tablet,
  Cable,
  Cpu,
  Bike,
  Package,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useProductsStore } from "@/stores/products-store";
import { formatCurrency } from "@/lib/formatters";
import { getStockLevel, getStockBarPercent, type StockLevelId } from "@/lib/stock-display";
import { QuickEntryModal } from "./quick-entry-modal";
import { QuickExitModal } from "./quick-exit-modal";
import { StockAdjustmentModal } from "./stock-adjustment-modal";
import { cn } from "@/lib/utils";
import type { Product, ProductType } from "@/types/product";

/* ------------------------------------------------------------------ */
/*  A picture for every family, so the page is scannable without reading */
/* ------------------------------------------------------------------ */

const TYPE_ICON: Record<ProductType, LucideIcon> = {
  smartphone: Smartphone,
  laptop: Laptop,
  desktop: Monitor,
  tablet: Tablet,
  console: Gamepad2,
  component: Cpu,
  accessory: Cable,
  scooter: Bike,
  other: Package,
};

/** Picks the icon of the family most represented in a category. */
function categoryIcon(items: Product[]): LucideIcon {
  const tally = new Map<ProductType, number>();
  for (const p of items) tally.set(p.type, (tally.get(p.type) ?? 0) + 1);

  let best: ProductType = "other";
  let bestCount = -1;
  for (const [type, count] of tally) {
    if (count > bestCount) {
      best = type;
      bestCount = count;
    }
  }
  return TYPE_ICON[best] ?? Package;
}

/* ------------------------------------------------------------------ */
/*  One article — a card on mobile, a wide row on desktop              */
/* ------------------------------------------------------------------ */

function ArticleRow({
  product,
  onEntry,
  onExit,
  onAdjust,
}: {
  product: Product;
  onEntry: (p: Product) => void;
  onExit: (p: Product) => void;
  onAdjust: (p: Product) => void;
}) {
  const level = getStockLevel(product);
  const barPercent = getStockBarPercent(product);
  const image = product.images[product.mainImageIndex] || product.images[0];

  return (
    <div className="flex flex-col gap-4 border-t border-slate-100 p-4 first:border-t-0 transition-colors hover:bg-slate-50/70 xl:flex-row xl:items-center xl:gap-5 xl:p-5">
      {/* Photo + identity */}
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white">
          {image ? (
            <Image
              src={image}
              alt=""
              width={64}
              height={64}
              className="h-full w-full object-contain p-1"
            />
          ) : (
            <Package className="h-7 w-7 text-slate-300" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <Link
            href={`/products/${product.id}`}
            className="line-clamp-2 text-base font-bold leading-snug text-[#111B35] hover:text-[#155DFC] sm:text-lg"
          >
            {product.name}
          </Link>
          <p className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-500">
            <span className="whitespace-nowrap">{product.brand}</span>
            <span className="text-slate-300">•</span>
            <span className="whitespace-nowrap font-mono text-xs">{product.sku}</span>
            {product.trackingMode === "serial" && (
              <span className="whitespace-nowrap rounded bg-violet-100 px-1.5 py-0.5 text-xs font-semibold text-violet-700">
                Suivi par IMEI
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5 xl:contents">
      {/* How much is left — the number the owner actually looks for */}
      <div className="flex shrink-0 items-center gap-5 sm:w-64 xl:w-64">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold tabular-nums leading-none text-[#111B35]">
              {product.quantity}
            </span>
            <span className="text-sm text-slate-500">
              {product.quantity > 1 ? "unités" : "unité"}
            </span>
          </div>

          {/* Visual shelf gauge */}
          <div
            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200"
            role="img"
            aria-label={`Niveau de stock : ${level.label}`}
          >
            <div
              className={cn("h-full rounded-full transition-all", level.barClass)}
              style={{ width: `${Math.max(barPercent, product.quantity > 0 ? 6 : 0)}%` }}
            />
          </div>

          <p className="mt-1.5 text-xs text-slate-500">
            Alerte sous {product.alertThreshold} · {formatCurrency(product.salePrice)}
          </p>
        </div>

        <span
          className={cn(
            "shrink-0 rounded-xl border px-3 py-2 text-center text-xs font-bold leading-tight",
            level.badgeClass
          )}
        >
          {level.label}
        </span>
      </div>

      {/* Three plain actions */}
      <div className="flex shrink-0 gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => onEntry(product)}
          className="h-11 flex-1 gap-1.5 rounded-xl border-emerald-300 px-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 sm:flex-none"
        >
          <Plus className="h-4 w-4" />
          Entrée
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => onExit(product)}
          disabled={product.quantity <= 0}
          className="h-11 flex-1 gap-1.5 rounded-xl border-rose-300 px-3 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-40 sm:flex-none"
        >
          <Minus className="h-4 w-4" />
          Sortie
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => onAdjust(product)}
          aria-label={`Corriger le stock de ${product.name}`}
          className="h-11 w-11 shrink-0 rounded-xl border-slate-300 p-0 text-slate-600 hover:bg-slate-100"
        >
          <Scale className="h-4 w-4" />
        </Button>
      </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function InventoryCategoryView() {
  const products = useProductsStore((state) => state.products);

  const [searchQuery, setSearchQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<StockLevelId | "all">("all");
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [entryOpen, setEntryOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);

  const openEntry = (p: Product) => {
    setSelectedProduct(p);
    setEntryOpen(true);
  };
  const openExit = (p: Product) => {
    setSelectedProduct(p);
    setExitOpen(true);
  };
  const openAdjust = (p: Product) => {
    setSelectedProduct(p);
    setAdjustOpen(true);
  };

  /** Filter first, then bucket per category. */
  const categories = useMemo(() => {
    const matches = products.filter((p) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const haystack = [p.name, p.sku, p.barcode, p.internalReference, p.brand]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (levelFilter !== "all" && getStockLevel(p).id !== levelFilter) return false;
      return true;
    });

    const buckets = new Map<string, Product[]>();
    for (const p of matches) {
      const key = p.category || "Sans catégorie";
      const bucket = buckets.get(key);
      if (bucket) bucket.push(p);
      else buckets.set(key, [p]);
    }

    return Array.from(buckets.entries())
      .map(([name, items]) => {
        const sorted = [...items].sort((a, b) => a.quantity - b.quantity);
        return {
          name,
          items: sorted,
          icon: categoryIcon(sorted),
          units: sorted.reduce((s, p) => s + p.quantity, 0),
          value: sorted.reduce((s, p) => s + p.quantity * (p.purchasePrice || 0), 0),
          needsAttention: sorted.filter((p) => {
            const id = getStockLevel(p).id;
            return id === "out" || id === "critical" || id === "low";
          }).length,
        };
      })
      .sort((a, b) => b.needsAttention - a.needsAttention || a.name.localeCompare(b.name));
  }, [products, searchQuery, levelFilter]);

  const totalShown = categories.reduce((s, c) => s + c.items.length, 0);
  const hasActiveFilters = Boolean(searchQuery) || levelFilter !== "all";

  const toggleCategory = (name: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  return (
    <div className="space-y-5">
      {/* Search + plain-language level filter */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Chercher un article, une marque ou scanner un code-barres…"
              className="h-12 rounded-xl border-slate-200 pl-11 text-base"
            />
          </div>

          <Select
            value={levelFilter}
            onValueChange={(v) => setLevelFilter(v as StockLevelId | "all")}
          >
            <SelectTrigger className="h-12 rounded-xl border-slate-200 text-sm lg:w-64">
              <SelectValue placeholder="Niveau de stock" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tout le stock</SelectItem>
              <SelectItem value="out">Épuisé — à commander d&apos;urgence</SelectItem>
              <SelectItem value="critical">Presque fini</SelectItem>
              <SelectItem value="low">Stock bas</SelectItem>
              <SelectItem value="ok">Stock suffisant</SelectItem>
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setSearchQuery("");
                setLevelFilter("all");
              }}
              className="h-12 shrink-0 gap-2 rounded-xl text-sm text-slate-600 hover:text-slate-900"
            >
              <RotateCcw className="h-4 w-4" />
              Tout afficher
            </Button>
          )}
        </div>

        <p className="mt-3 text-sm text-slate-500">
          <span className="font-semibold text-slate-700">{totalShown}</span> article
          {totalShown > 1 ? "s" : ""} dans{" "}
          <span className="font-semibold text-slate-700">{categories.length}</span> catégorie
          {categories.length > 1 ? "s" : ""}
        </p>
      </div>

      {/* Categories */}
      {categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white py-20 text-center">
          <PackageSearch className="h-12 w-12 text-slate-300" />
          <p className="text-lg font-semibold text-slate-700">Aucun article trouvé</p>
          <p className="max-w-sm text-sm text-slate-500">
            Essayez un autre mot, ou affichez tout le stock.
          </p>
          {hasActiveFilters && (
            <Button
              variant="outline"
              className="mt-1 rounded-xl"
              onClick={() => {
                setSearchQuery("");
                setLevelFilter("all");
              }}
            >
              Tout afficher
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {categories.map((category) => {
            const isOpen = !collapsed.has(category.name);
            const Icon = category.icon;

            return (
              <section
                key={category.name}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                {/* Category header */}
                <button
                  type="button"
                  onClick={() => toggleCategory(category.name)}
                  aria-expanded={isOpen}
                  className="w-full bg-slate-50/80 p-4 text-left transition-colors hover:bg-slate-100/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#155DFC] sm:p-5"
                >
                  <div className="flex items-center gap-3 sm:gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#155DFC]/10 text-[#155DFC] sm:h-12 sm:w-12">
                      <Icon className="h-6 w-6" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <h2 className="text-base font-bold leading-snug text-[#111B35] sm:truncate sm:text-xl">
                        {category.name}
                      </h2>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-slate-600">
                        <span className="whitespace-nowrap">
                          <span className="font-semibold text-slate-800">
                            {category.items.length}
                          </span>{" "}
                          article{category.items.length > 1 ? "s" : ""}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="whitespace-nowrap">
                          <span className="font-semibold text-slate-800">
                            {category.units}
                          </span>{" "}
                          en stock
                        </span>
                        <span className="hidden text-slate-300 lg:inline">•</span>
                        <span className="hidden whitespace-nowrap lg:inline">
                          valeur {formatCurrency(category.value, { showDecimals: false })}
                        </span>
                      </p>
                    </div>

                    {category.needsAttention > 0 && (
                      <span className="hidden shrink-0 whitespace-nowrap rounded-xl border border-amber-300 bg-amber-100 px-3 py-1.5 text-sm font-bold text-amber-800 sm:inline-block">
                        {category.needsAttention} à recommander
                      </span>
                    )}

                    <ChevronDown
                      className={cn(
                        "h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200",
                        !isOpen && "-rotate-90"
                      )}
                    />
                  </div>

                  {/* On a phone the badge gets its own line instead of crushing the title */}
                  {category.needsAttention > 0 && (
                    <span className="mt-3 inline-block rounded-xl border border-amber-300 bg-amber-100 px-3 py-1.5 text-sm font-bold text-amber-800 sm:hidden">
                      {category.needsAttention} à recommander
                    </span>
                  )}
                </button>

                {isOpen && (
                  <div>
                    {category.items.map((product) => (
                      <ArticleRow
                        key={product.id}
                        product={product}
                        onEntry={openEntry}
                        onExit={openExit}
                        onAdjust={openAdjust}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Stock operation modals */}
      <QuickEntryModal
        product={selectedProduct}
        open={entryOpen}
        onOpenChange={setEntryOpen}
      />
      <QuickExitModal product={selectedProduct} open={exitOpen} onOpenChange={setExitOpen} />
      <StockAdjustmentModal
        product={selectedProduct}
        open={adjustOpen}
        onOpenChange={setAdjustOpen}
      />
    </div>
  );
}
