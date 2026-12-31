"use client";

import { useState, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Download,
  Inbox,
  TrendingDown,
  TrendingUp,
  History,
} from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { InventoryNav } from "@/components/inventory/inventory-nav";
import { Button } from "@/components/ui/button";
import { useInventoryStore } from "@/stores/inventory-store";
import { useProductsStore } from "@/stores/products-store";
import {
  getMovementFilterGroups,
  formatDayGroup,
  dayKey,
} from "@/lib/stock-display";
import { useLocale } from "@/lib/i18n";
import { MovementDetailDialog } from "@/components/inventory/movement-detail-dialog";
import { MovementRow } from "@/components/inventory/movement-row";
import { MovementFilters } from "@/components/inventory/movement-filters";
import { toast } from "sonner";
import type { StockMovement } from "@/types/inventory";

function MovementsContent() {
  const { t, locale } = useLocale();
  const searchParams = useSearchParams();
  const initialProductParam = searchParams.get("product") || "all";

  const movements = useInventoryStore((state) => state.movements);
  const products = useProductsStore((state) => state.products);
  const filterGroups = useMemo(() => getMovementFilterGroups(locale), [locale]);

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
            filterGroups.find((g) => g.id === groupFilter)?.types ?? []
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
  }, [movements, searchQuery, groupFilter, productFilter, periodFilter, periodAnchor, filterGroups]);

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
        label: formatDayGroup(items[0].createdAt, locale),
        items,
        unitsIn: items.reduce((s, m) => s + (m.quantityDelta > 0 ? m.quantityDelta : 0), 0),
        unitsOut: items.reduce(
          (s, m) => s + (m.quantityDelta < 0 ? Math.abs(m.quantityDelta) : 0),
          0
        ),
      }));
  }, [filteredMovements, visibleCount, locale]);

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
              {t("Historique du stock", "كلشي اللي وقع ف الستوك")}
            </h1>
            <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
              {t(
                "Tout ce qui est entré et sorti du magasin, du plus récent au plus ancien. Cliquez sur une ligne pour voir le détail complet.",
                "كلشي اللي دخل وخرج من المحل، من الجديد للقديم. دوس على شي سطر باش تشوف كاع التفاصيل: شكون دارها، إمتا، وعلاش."
              )}
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() =>
              toast.info(
                t(
                  "L'export sera disponible avec le module Rapports.",
                  "الإكسبور غادي يكون مع صفحة الرابورات."
                )
              )
            }
            className="h-11 shrink-0 gap-2 rounded-xl"
          >
            <Download className="h-4 w-4" />
            {t("Exporter", "خرّج الليستة")}
          </Button>
        </div>

        {/* Summary strip — three numbers, large */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
              <TrendingUp className="h-4 w-4" />
              {t("Articles entrés", "سلعة دخلات")}
            </div>
            <p className="mt-1 text-3xl font-extrabold tabular-nums text-emerald-900">
              +{summary.unitsIn}
            </p>
          </div>

          <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-rose-800">
              <TrendingDown className="h-4 w-4" />
              {t("Articles sortis", "سلعة خرجات")}
            </div>
            <p className="mt-1 text-3xl font-extrabold tabular-nums text-rose-900">
              −{summary.unitsOut}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <History className="h-4 w-4" />
              {t("Opérations affichées", "عمليات مبيّنة")}
            </div>
            <p className="mt-1 text-3xl font-extrabold tabular-nums text-[#111B35]">
              {summary.total}
            </p>
          </div>
        </div>

        {/* Filters */}
        <MovementFilters
          searchQuery={searchQuery}
          groupFilter={groupFilter}
          periodFilter={periodFilter}
          productFilter={productFilter}
          filterGroups={filterGroups}
          products={products}
          hasActiveFilters={hasActiveFilters}
          onSearchChange={(val) => {
            setSearchQuery(val);
            setVisibleCount(25);
          }}
          onGroupChange={(val) => {
            setGroupFilter(val);
            setVisibleCount(25);
          }}
          onPeriodChange={(val) => {
            setPeriodFilter(val);
            setPeriodAnchor(Date.now());
            setVisibleCount(25);
          }}
          onProductChange={(val) => {
            setProductFilter(val);
            setVisibleCount(25);
          }}
          onReset={handleResetFilters}
        />

        {/* Timeline */}
        {groupedByDay.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white py-20 text-center">
            <Inbox className="h-12 w-12 text-slate-300" />
            <p className="text-lg font-semibold text-slate-700">
              {t("Aucun mouvement à afficher", "ما كاينة حتى حركة")}
            </p>
            <p className="max-w-sm text-sm text-slate-500">
              {t(
                "Changez les filtres ou enregistrez une entrée de marchandise pour voir l'historique se remplir.",
                "بدّل الفيلتر، ولا سجّل شي سلعة داخلة وغادي تبان هنا."
              )}
            </p>
            {hasActiveFilters && (
              <Button variant="outline" onClick={handleResetFilters} className="mt-1 rounded-xl">
                {t("Tout afficher", "وري كلشي")}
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
                    {t(
                      `${day.items.length} opération${day.items.length > 1 ? "s" : ""}`,
                      `${day.items.length} عملية`
                    )}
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
                  {t(
                    `Afficher plus (${filteredMovements.length - visibleCount} restants)`,
                    `وري كثر (${filteredMovements.length - visibleCount} باقيين)`
                  )}
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Jump back to the catalogue */}
        <p className="pb-4 text-center text-sm text-slate-500">
          {t("Besoin de corriger une quantité ?", "بغيتي تصحح شي كمية؟")}{" "}
          <Link href="/inventory" className="font-semibold text-[#155DFC] hover:underline">
            {t("Retour à la vue d'ensemble du stock", "رجع للستوك")}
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
