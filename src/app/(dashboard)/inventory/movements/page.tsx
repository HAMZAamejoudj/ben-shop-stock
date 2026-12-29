"use client";

import { useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Download,
  RotateCcw,
  ChevronRight,
  Inbox,
  TrendingDown,
  TrendingUp,
  History,
} from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { InventoryNav } from "@/components/inventory/inventory-nav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useInventoryStore } from "@/stores/inventory-store";
import { useProductsStore } from "@/stores/products-store";
import { formatCurrency } from "@/lib/formatters";
import {
  getMovementPresentation,
  MOVEMENT_FILTER_GROUPS,
  formatDayGroup,
  formatClock,
  dayKey,
} from "@/lib/stock-display";
import { MovementDetailDialog } from "@/components/inventory/movement-detail-dialog";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { StockMovement } from "@/types/inventory";

/* ------------------------------------------------------------------ */
/*  One movement, rendered as a readable row — not a table cell.       */
/* ------------------------------------------------------------------ */

function MovementRow({
  movement,
  onInspect,
}: {
  movement: StockMovement;
  onInspect: (m: StockMovement) => void;
}) {
  const presentation = getMovementPresentation(movement.type, movement.quantityDelta);
  const Icon = presentation.icon;
  const isEntry = movement.quantityDelta > 0;

  return (
    <button
      type="button"
      onClick={() => onInspect(movement)}
      className="group w-full text-left rounded-2xl border border-slate-200 bg-white p-4 transition-all hover:border-[#155DFC]/40 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#155DFC] sm:p-5"
    >
      <div className="flex items-start gap-4">
        {/* Big unmistakable icon */}
        <span
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ring-1 sm:h-14 sm:w-14",
            presentation.iconClass
          )}
        >
          <Icon className="h-6 w-6 sm:h-7 sm:w-7" />
        </span>

        <div className="min-w-0 flex-1">
          {/* Line 1 — what happened + how many */}
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
            <div className="min-w-0">
              <p className="text-base font-bold leading-tight text-[#111B35] sm:text-lg">
                {presentation.label}
              </p>
              <p className="mt-0.5 text-sm text-slate-500">{presentation.hint}</p>
            </div>

            <span
              className={cn(
                "shrink-0 rounded-xl border-2 px-3 py-1 text-lg font-extrabold tabular-nums sm:text-xl",
                presentation.pillClass
              )}
            >
              {isEntry ? "+" : ""}
              {movement.quantityDelta}
            </span>
          </div>

          {/* Line 2 — which product */}
          <p className="mt-2.5 truncate text-base font-semibold text-slate-800">
            {movement.productName}
          </p>

          {/* Line 3 — stock before/after, clock, who */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 font-semibold tabular-nums text-slate-700">
              <span className="text-slate-500">{movement.previousQuantity}</span>
              <ChevronRight className="h-4 w-4 text-slate-400" />
              <span className="text-slate-900">{movement.newQuantity}</span>
              <span className="ml-0.5 font-normal text-slate-500">en stock</span>
            </span>

            <span className="text-slate-500">{formatClock(movement.createdAt)}</span>
            <span className="text-slate-500">par {movement.user}</span>

            {movement.totalCostDelta !== 0 && (
              <span
                className={cn(
                  "font-semibold tabular-nums",
                  movement.totalCostDelta > 0 ? "text-emerald-700" : "text-rose-700"
                )}
              >
                {movement.totalCostDelta > 0 ? "+" : ""}
                {formatCurrency(movement.totalCostDelta)}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}

/* ------------------------------------------------------------------ */

function MovementsContent() {
  const searchParams = useSearchParams();
  const initialProductParam = searchParams.get("product") || "all";

  const movements = useInventoryStore((state) => state.movements);
  const products = useProductsStore((state) => state.products);

  const [searchQuery, setSearchQuery] = useState("");
  const [groupFilter, setGroupFilter] = useState<string>("all");
  const [productFilter, setProductFilter] = useState<string>(initialProductParam);
  const [periodFilter, setPeriodFilter] = useState<string>("all");
  // Captured when the period is chosen, so render stays pure.
  const [periodAnchor, setPeriodAnchor] = useState(0);
  const [visibleCount, setVisibleCount] = useState(25);
  const [selectedMovement, setSelectedMovement] = useState<StockMovement | null>(null);

  const filteredMovements = useMemo(() => {
    const allowedTypes =
      groupFilter === "all"
        ? null
        : new Set(
            MOVEMENT_FILTER_GROUPS.find((g) => g.id === groupFilter)?.types ?? []
          );

    return movements.filter((mov) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const haystack = [
          mov.reference,
          mov.productName,
          mov.sku,
          mov.barcode,
          mov.reason,
          mov.user,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (allowedTypes && !allowedTypes.has(mov.type)) return false;
      if (productFilter !== "all" && mov.productId !== productFilter) return false;

      if (periodFilter !== "all" && periodAnchor > 0) {
        const diffDays = (periodAnchor - new Date(mov.createdAt).getTime()) / 86_400_000;
        if (periodFilter === "today" && diffDays > 1) return false;
        if (periodFilter === "7d" && diffDays > 7) return false;
        if (periodFilter === "30d" && diffDays > 30) return false;
      }

      return true;
    });
  }, [movements, searchQuery, groupFilter, productFilter, periodFilter, periodAnchor]);

  /** Totals for the summary strip — computed on what is actually shown. */
  const summary = useMemo(() => {
    let unitsIn = 0;
    let unitsOut = 0;
    for (const m of filteredMovements) {
      if (m.quantityDelta > 0) unitsIn += m.quantityDelta;
      else unitsOut += Math.abs(m.quantityDelta);
    }
    return { unitsIn, unitsOut, total: filteredMovements.length };
  }, [filteredMovements]);

  /** Day buckets, newest first — this is what makes the page readable. */
  const groupedByDay = useMemo(() => {
    const visible = filteredMovements.slice(0, visibleCount);
    const buckets = new Map<string, StockMovement[]>();

    for (const mov of visible) {
      const key = dayKey(mov.createdAt);
      const bucket = buckets.get(key);
      if (bucket) bucket.push(mov);
      else buckets.set(key, [mov]);
    }

    return Array.from(buckets.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([key, items]) => ({
        key,
        label: formatDayGroup(items[0].createdAt),
        items,
        unitsIn: items.reduce((s, m) => s + (m.quantityDelta > 0 ? m.quantityDelta : 0), 0),
        unitsOut: items.reduce(
          (s, m) => s + (m.quantityDelta < 0 ? Math.abs(m.quantityDelta) : 0),
          0
        ),
      }));
  }, [filteredMovements, visibleCount]);

  const hasActiveFilters =
    Boolean(searchQuery) ||
    groupFilter !== "all" ||
    productFilter !== "all" ||
    periodFilter !== "all";

  const handleResetFilters = () => {
    setSearchQuery("");
    setGroupFilter("all");
    setProductFilter("all");
    setPeriodFilter("all");
    setPeriodAnchor(0);
    setVisibleCount(25);
  };

  return (
    <div>
      <InventoryNav />

      <PageContainer className="space-y-6 pt-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#111B35] sm:text-3xl">
              <History className="h-7 w-7 text-[#155DFC]" />
              Historique du stock
            </h1>
            <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
              Tout ce qui est entré et sorti du magasin, du plus récent au plus ancien.
              Cliquez sur une ligne pour voir le détail complet.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => toast.info("L'export sera disponible avec le module Rapports.")}
            className="h-11 shrink-0 gap-2 rounded-xl"
          >
            <Download className="h-4 w-4" />
            Exporter
          </Button>
        </div>

        {/* Summary strip — three numbers, large */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
              <TrendingUp className="h-4 w-4" />
              Articles entrés
            </div>
            <p className="mt-1 text-3xl font-extrabold tabular-nums text-emerald-900">
              +{summary.unitsIn}
            </p>
          </div>

          <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-rose-800">
              <TrendingDown className="h-4 w-4" />
              Articles sortis
            </div>
            <p className="mt-1 text-3xl font-extrabold tabular-nums text-rose-900">
              −{summary.unitsOut}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <History className="h-4 w-4" />
              Opérations affichées
            </div>
            <p className="mt-1 text-3xl font-extrabold tabular-nums text-[#111B35]">
              {summary.total}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <Input
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(25);
                }}
                placeholder="Chercher un article, une référence, un code-barres…"
                className="h-12 rounded-xl border-slate-200 pl-11 text-base"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:w-auto">
              <Select
                value={groupFilter}
                onValueChange={(v) => {
                  setGroupFilter(v);
                  setVisibleCount(25);
                }}
              >
                <SelectTrigger className="h-12 rounded-xl border-slate-200 text-sm lg:w-52">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les mouvements</SelectItem>
                  {MOVEMENT_FILTER_GROUPS.map((g) => (
                    <SelectItem key={g.id} value={g.id}>
                      {g.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={periodFilter}
                onValueChange={(v) => {
                  setPeriodFilter(v);
                  setPeriodAnchor(Date.now());
                  setVisibleCount(25);
                }}
              >
                <SelectTrigger className="h-12 rounded-xl border-slate-200 text-sm lg:w-44">
                  <SelectValue placeholder="Période" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Depuis le début</SelectItem>
                  <SelectItem value="today">Aujourd&apos;hui</SelectItem>
                  <SelectItem value="7d">7 derniers jours</SelectItem>
                  <SelectItem value="30d">30 derniers jours</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={productFilter}
                onValueChange={(v) => {
                  setProductFilter(v);
                  setVisibleCount(25);
                }}
              >
                <SelectTrigger className="h-12 rounded-xl border-slate-200 text-sm lg:w-52">
                  <SelectValue placeholder="Article" />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  <SelectItem value="all">Tous les articles</SelectItem>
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
                onClick={handleResetFilters}
                className="h-12 shrink-0 gap-2 rounded-xl text-sm text-slate-600 hover:text-slate-900"
              >
                <RotateCcw className="h-4 w-4" />
                Tout afficher
              </Button>
            )}
          </div>
        </div>

        {/* Timeline */}
        {groupedByDay.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white py-20 text-center">
            <Inbox className="h-12 w-12 text-slate-300" />
            <p className="text-lg font-semibold text-slate-700">
              Aucun mouvement à afficher
            </p>
            <p className="max-w-sm text-sm text-slate-500">
              Changez les filtres ou enregistrez une entrée de marchandise pour voir
              l&apos;historique se remplir.
            </p>
            {hasActiveFilters && (
              <Button variant="outline" onClick={handleResetFilters} className="mt-1 rounded-xl">
                Tout afficher
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {groupedByDay.map((day) => (
              <section key={day.key} className="space-y-3">
                {/* Sticky day header */}
                <div className="sticky top-0 z-10 -mx-1 flex flex-wrap items-center gap-x-3 gap-y-1 bg-[#F6F8FC]/95 px-1 py-2 backdrop-blur">
                  <h2 className="text-lg font-bold capitalize text-[#111B35]">
                    {day.label}
                  </h2>
                  <span className="text-sm text-slate-500">
                    {day.items.length} opération{day.items.length > 1 ? "s" : ""}
                  </span>
                  {day.unitsIn > 0 && (
                    <span className="rounded-lg bg-emerald-100 px-2 py-0.5 text-sm font-bold tabular-nums text-emerald-800">
                      +{day.unitsIn}
                    </span>
                  )}
                  {day.unitsOut > 0 && (
                    <span className="rounded-lg bg-rose-100 px-2 py-0.5 text-sm font-bold tabular-nums text-rose-800">
                      −{day.unitsOut}
                    </span>
                  )}
                </div>

                <div className="space-y-3">
                  {day.items.map((mov) => (
                    <MovementRow key={mov.id} movement={mov} onInspect={setSelectedMovement} />
                  ))}
                </div>
              </section>
            ))}

            {visibleCount < filteredMovements.length && (
              <div className="flex justify-center pt-2">
                <Button
                  variant="outline"
                  onClick={() => setVisibleCount((c) => c + 25)}
                  className="h-12 rounded-xl px-8 text-base"
                >
                  Afficher plus ({filteredMovements.length - visibleCount} restants)
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Jump back to the catalogue */}
        <p className="pb-4 text-center text-sm text-slate-500">
          Besoin de corriger une quantité ?{" "}
          <Link href="/inventory" className="font-semibold text-[#155DFC] hover:underline">
            Retour à la vue d&apos;ensemble du stock
          </Link>
        </p>
      </PageContainer>

      <MovementDetailDialog
        movement={selectedMovement}
        open={selectedMovement !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedMovement(null);
        }}
      />
    </div>
  );
}

export default function MovementsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-slate-500">Chargement de l&apos;historique…</div>}>
      <MovementsContent />
    </Suspense>
  );
}
