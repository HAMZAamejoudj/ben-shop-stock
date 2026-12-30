"use client";

import * as React from "react";
import Link from "next/link";
import {
  ChevronDown,
  FolderTree,
  Pencil,
  Plus,
  Trash2,
  Boxes,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useCatalogStore } from "@/stores/catalog-store";
import { useProductsStore } from "@/stores/products-store";
import { formatCurrency } from "@/lib/formatters";
import { CategoryFormDialog } from "./category-form-dialog";
import type { ProductCategory } from "@/types/product";
import { cn } from "@/lib/utils";

export function CategoriesView() {
  const categories = useCatalogStore((s) => s.categories);
  const deleteCategory = useCatalogStore((s) => s.deleteCategory);
  const products = useProductsStore((s) => s.products);

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ProductCategory | undefined>();
  const [pendingDelete, setPendingDelete] = React.useState<ProductCategory | null>(null);
  const [expanded, setExpanded] = React.useState<string[]>([]);

  /** Per family: how many articles, what they are worth, what is running out. */
  const stats = React.useMemo(() => {
    const map = new Map<
      string,
      { articles: number; units: number; value: number; toReorder: number; bySub: Map<string, number> }
    >();

    for (const category of categories) {
      map.set(category.name, {
        articles: 0,
        units: 0,
        value: 0,
        toReorder: 0,
        bySub: new Map(),
      });
    }

    for (const product of products) {
      const entry = map.get(product.category);
      if (!entry) continue;
      entry.articles += 1;
      entry.units += product.quantity;
      entry.value += product.quantity * product.purchasePrice;
      if (product.quantity <= product.alertThreshold) entry.toReorder += 1;
      entry.bySub.set(
        product.subCategory,
        (entry.bySub.get(product.subCategory) ?? 0) + 1
      );
    }

    return map;
  }, [categories, products]);

  /** Articles whose family no longer exists would be invisible otherwise. */
  const orphans = React.useMemo(() => {
    const known = new Set(categories.map((c) => c.name));
    return products.filter((p) => !known.has(p.category));
  }, [categories, products]);

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const result = deleteCategory(pendingDelete.id);
    if (result.success) {
      toast.success(`Famille "${pendingDelete.name}" supprimée.`);
    } else {
      toast.error(result.error ?? "Suppression impossible.");
    }
    setPendingDelete(null);
  };

  const totalArticles = products.length;

  return (
    <>
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#111B35] sm:text-3xl">
            <FolderTree className="h-7 w-7 text-[#155DFC]" />
            Familles de produits
          </h1>
          <p className="mt-1.5 text-base text-slate-600">
            Le rangement de votre magasin : chaque article appartient à une famille
            et à un rayon.
          </p>
        </div>

        <Button
          onClick={() => {
            setEditing(undefined);
            setFormOpen(true);
          }}
          className="h-12 gap-2 rounded-xl bg-[#155DFC] text-sm font-semibold text-white hover:bg-[#1150DC]"
        >
          <Plus className="h-4 w-4" />
          Nouvelle famille
        </Button>
      </div>

      {/* Totals */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <SummaryCard label="Familles" value={String(categories.length)} />
        <SummaryCard label="Articles rangés" value={String(totalArticles)} />
        <SummaryCard
          label="Rayons au total"
          value={String(categories.reduce((n, c) => n + c.subCategories.length, 0))}
        />
      </div>

      {orphans.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3.5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="text-base font-bold text-amber-900">
              {orphans.length} article(s) sans famille connue
            </p>
            <p className="text-sm text-amber-700">
              Ils sont rangés sous un nom qui n&apos;existe plus :{" "}
              {[...new Set(orphans.map((p) => p.category))].join(", ")}.
            </p>
          </div>
        </div>
      )}

      {/* Families */}
      <div className="space-y-3">
        {categories.map((category) => {
          const entry = stats.get(category.name);
          const isOpen = expanded.includes(category.id);

          return (
            <div
              key={category.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() =>
                    setExpanded((prev) =>
                      prev.includes(category.id)
                        ? prev.filter((id) => id !== category.id)
                        : [...prev, category.id]
                    )
                  }
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#155DFC]">
                    <Boxes className="h-5 w-5" />
                  </span>

                  <span className="min-w-0">
                    <span className="flex items-center gap-2">
                      <span className="text-base font-bold text-[#111B35] sm:text-lg">
                        {category.name}
                      </span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 shrink-0 text-slate-400 transition-transform",
                          isOpen && "rotate-180"
                        )}
                      />
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-slate-600">
                      <span className="whitespace-nowrap">
                        {entry?.articles ?? 0} article(s)
                      </span>
                      <span className="whitespace-nowrap">
                        {entry?.units ?? 0} en stock
                      </span>
                      <span className="hidden whitespace-nowrap lg:inline">
                        {formatCurrency(entry?.value ?? 0, { showDecimals: false })}
                      </span>
                      <span className="whitespace-nowrap">
                        {category.subCategories.length} rayon(s)
                      </span>
                    </span>
                  </span>
                </button>

                <div className="flex items-center gap-2 sm:shrink-0">
                  {(entry?.toReorder ?? 0) > 0 && (
                    <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-sm font-semibold text-amber-800">
                      {entry?.toReorder} à recommander
                    </span>
                  )}
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-10 w-10 rounded-xl"
                    onClick={() => {
                      setEditing(category);
                      setFormOpen(true);
                    }}
                    aria-label={`Modifier ${category.name}`}
                  >
                    <Pencil className="h-4 w-4 text-slate-600" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-10 w-10 rounded-xl"
                    onClick={() => setPendingDelete(category)}
                    aria-label={`Supprimer ${category.name}`}
                  >
                    <Trash2 className="h-4 w-4 text-rose-600" />
                  </Button>
                </div>
              </div>

              {isOpen && (
                <div className="border-t border-slate-200 bg-slate-50/70 p-4">
                  {category.subCategories.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      Aucun rayon dans cette famille.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                      {category.subCategories.map((sub) => (
                        <div
                          key={sub}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5"
                        >
                          <span className="min-w-0 truncate text-sm font-medium text-slate-800">
                            {sub}
                          </span>
                          <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-0.5 text-sm font-semibold text-slate-700">
                            {entry?.bySub.get(sub) ?? 0}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <Button
                    asChild
                    variant="outline"
                    className="mt-3 h-11 gap-2 rounded-xl text-sm font-semibold"
                  >
                    <Link
                      href={`/products?category=${encodeURIComponent(category.name)}`}
                    >
                      Voir les articles de cette famille
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <CategoryFormDialog
        category={editing}
        open={formOpen}
        onOpenChange={setFormOpen}
      />

      <AlertDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Supprimer la famille « {pendingDelete?.name} » ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              La famille et ses {pendingDelete?.subCategories.length ?? 0} rayon(s)
              seront retirés. Si des articles y sont encore rangés, la suppression
              sera refusée.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-rose-600 text-white hover:bg-rose-700"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <span className="text-sm font-semibold text-slate-600">{label}</span>
      <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#111B35]">
        {value}
      </p>
    </div>
  );
}
