"use client";

import * as React from "react";
import { FolderTree, Plus, AlertTriangle } from "lucide-react";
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
import { useLocale } from "@/lib/i18n";
import { CategoryFormDialog } from "./category-form-dialog";
import type { ProductCategory } from "@/types/product";
import { CategoryCard, type CategoryStats } from "./category-card";

export function CategoriesView() {
  const { t } = useLocale();
  const categories = useCatalogStore((s) => s.categories);
  const deleteCategory = useCatalogStore((s) => s.deleteCategory);
  const products = useProductsStore((s) => s.products);

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ProductCategory | undefined>();
  const [pendingDelete, setPendingDelete] = React.useState<ProductCategory | null>(null);

  const stats = React.useMemo(() => {
    const map = new Map<string, CategoryStats>();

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

  const orphans = React.useMemo(() => {
    const known = new Set(categories.map((c) => c.name));
    return products.filter((p) => !known.has(p.category));
  }, [categories, products]);

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const result = deleteCategory(pendingDelete.id);
    if (result.success) {
      toast.success(
        t(
          `Famille "${pendingDelete.name}" supprimée.`,
          `الكاتيݣوري "${pendingDelete.name}" تمسحات.`
        )
      );
    } else {
      toast.error(result.error ?? t("Suppression impossible.", "ما قدرناش نمسحوها."));
    }
    setPendingDelete(null);
  };

  const totalArticles = products.length;

  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#111B35] sm:text-3xl">
            <FolderTree className="h-7 w-7 text-[#155DFC]" />
            {t("Familles de produits", "الكاتيݣوريات")}
          </h1>
          <p className="mt-1.5 text-base text-slate-600">
            {t(
              "Le rangement de votre magasin : chaque article appartient à une famille et à un rayon.",
              "كيفاش مرتّب المحل ديالك: كل سلعة عندها كاتيݣوري (مثلا “تيليفونات”) وعندها رايون داخل فيها (مثلا “Samsung”)."
            )}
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
          {t("Nouvelle famille", "زيد كاتيݣوري")}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <SummaryCard
          label={t("Familles", "الكاتيݣوريات")}
          value={String(categories.length)}
        />
        <SummaryCard
          label={t("Articles rangés", "السلعة المرتّبة")}
          value={String(totalArticles)}
        />
        <SummaryCard
          label={t("Rayons au total", "كل الرايونات")}
          value={String(categories.reduce((n, c) => n + c.subCategories.length, 0))}
        />
      </div>

      {orphans.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3.5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="text-base font-bold text-amber-900">
              {t<React.ReactNode>(
                `${orphans.length} article(s) sans famille connue`,
                <>
                  <span className="tabular-nums">{orphans.length}</span> ديال
                  السلع بلا كاتيݣوري
                </>
              )}
            </p>
            <p className="text-sm text-amber-700">
              {t<React.ReactNode>(
                `Ils sont rangés sous un nom qui n'existe plus : ${[...new Set(orphans.map((p) => p.category))].join(", ")}.`,
                <>
                  مرتّبين تحت سمية ما بقاتش كاينة:{" "}
                  <span dir="auto">
                    {[...new Set(orphans.map((p) => p.category))].join("، ")}
                  </span>
                  .
                </>
              )}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            entry={stats.get(category.name)}
            onEdit={() => {
              setEditing(category);
              setFormOpen(true);
            }}
            onDelete={() => setPendingDelete(category)}
          />
        ))}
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
              {t<React.ReactNode>(
                `Supprimer la famille « ${pendingDelete?.name} » ?`,
                <>
                  واش نمسحو الكاتيݣوري &laquo;{" "}
                  <span dir="auto">{pendingDelete?.name}</span> &raquo;؟
                </>
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t<React.ReactNode>(
                `La famille et ses ${pendingDelete?.subCategories.length ?? 0} rayon(s) seront retirés. Si des articles y sont encore rangés, la suppression sera refusée.`,
                <>
                  غادي تتمسح هي و{" "}
                  <span className="tabular-nums">
                    {pendingDelete?.subCategories.length ?? 0}
                  </span>{" "}
                  ديال الرايونات اللي فيها. إلا كانت باقي شي سلعة مرتّبة فيها، ما
                  غاديش نخلّيوك تمسحها.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Annuler", "سمح")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-rose-600 text-white hover:bg-rose-700"
            >
              {t("Supprimer", "إيه، مسحها")}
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
