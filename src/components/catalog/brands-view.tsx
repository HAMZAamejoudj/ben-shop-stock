"use client";

import * as React from "react";
import Link from "next/link";
import { Tag, Plus, Pencil, Trash2, Search, ArrowLeft, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { useLocale } from "@/lib/i18n";
import type { ProductBrand } from "@/types/product";
import { BrandFormDialog } from "./brand-form-dialog";

export function BrandsView() {
  const { t, isDarija } = useLocale();
  const brands = useCatalogStore((s) => s.brands);
  const categories = useCatalogStore((s) => s.categories);
  const deleteBrand = useCatalogStore((s) => s.deleteBrand);
  const products = useProductsStore((s) => s.products);

  const [search, setSearch] = React.useState("");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ProductBrand | undefined>();
  const [pendingDelete, setPendingDelete] = React.useState<ProductBrand | null>(null);

  const stats = React.useMemo(() => {
    const map = new Map<string, { articles: number; units: number; value: number }>();
    for (const product of products) {
      const entry = map.get(product.brand) ?? { articles: 0, units: 0, value: 0 };
      entry.articles += 1;
      entry.units += product.quantity;
      entry.value += product.quantity * product.purchasePrice;
      map.set(product.brand, entry);
    }
    return map;
  }, [products]);

  const visible = React.useMemo(() => {
    const query = search.trim().toLowerCase();
    const list = query
      ? brands.filter(
          (b) =>
            b.name.toLowerCase().includes(query) ||
            b.category.toLowerCase().includes(query)
        )
      : brands;

    return [...list].sort(
      (a, b) => (stats.get(b.name)?.articles ?? 0) - (stats.get(a.name)?.articles ?? 0)
    );
  }, [brands, search, stats]);

  const unlisted = React.useMemo(() => {
    const known = new Set(brands.map((b) => b.name));
    return [...new Set(products.map((p) => p.brand))].filter((n) => !known.has(n));
  }, [brands, products]);

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const result = deleteBrand(pendingDelete.id);
    if (result.success) {
      toast.success(
        t(
          `Marque "${pendingDelete.name}" supprimée.`,
          `الماركة "${pendingDelete.name}" تمسحات.`
        )
      );
    } else {
      toast.error(result.error ?? t("Suppression impossible.", "ما قدرناش نمسحوها."));
    }
    setPendingDelete(null);
  };

  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#111B35] sm:text-3xl">
            <Tag className="h-7 w-7 text-[#155DFC]" />
            {t("Marques", "الماركات")}
          </h1>
          <p className="mt-1.5 text-base text-slate-600">
            {t(
              "Les constructeurs dont vous vendez du matériel, et ce que vous avez de chacun en magasin.",
              "الشركات اللي كتبيع السلعة ديالهم، وشحال عندك من كل وحدة ف المحل."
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
          {t("Nouvelle marque", "زيد ماركة")}
        </Button>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("Chercher une marque...", "قلّب على ماركة…")}
          className="h-12 ps-10"
        />
      </div>

      {unlisted.length > 0 && (
        <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          {t(
            <>
              Marques présentes sur des articles mais absentes de cette liste :{" "}
              <span className="font-semibold text-slate-800">
                {unlisted.join(", ")}
              </span>
              . Ajoutez-les pour les retrouver dans les filtres.
            </>,
            <>
              كاينين ماركات مكتوبين على السلعة ولكن ماشي ف هاد الليستة:{" "}
              <span dir="auto" className="font-semibold text-slate-800">
                {unlisted.join("، ")}
              </span>
              . زيدهم باش يبانو ليك ف الفيلتر.
            </>
          )}
        </p>
      )}

      <p className="text-sm text-slate-600">
        {t<React.ReactNode>(
          `${visible.length} marque(s) affichée(s)`,
          <>
            كاينين <span className="tabular-nums">{visible.length}</span> ديال
            الماركات
          </>
        )}
      </p>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((brand) => {
          const entry = stats.get(brand.name);
          return (
            <div
              key={brand.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  {brand.logo ? (
                    <div className="mb-3 flex h-12 w-24 items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 p-2">
                      <img
                        src={brand.logo}
                        alt={brand.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  ) : (
                    <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-base font-extrabold text-slate-700">
                      {brand.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <p dir="auto" className="truncate text-lg font-bold text-[#111B35]">
                    {brand.name}
                  </p>
                  <p dir="auto" className="truncate text-sm text-slate-600">
                    {brand.category}
                  </p>
                </div>

                <div className="flex shrink-0 gap-1.5">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-10 w-10 rounded-xl"
                    onClick={() => {
                      setEditing(brand);
                      setFormOpen(true);
                    }}
                    aria-label={t(`Modifier ${brand.name}`, `بدّل ${brand.name}`)}
                  >
                    <Pencil className="h-4 w-4 text-slate-600" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-10 w-10 rounded-xl"
                    onClick={() => setPendingDelete(brand)}
                    aria-label={t(`Supprimer ${brand.name}`, `مسح ${brand.name}`)}
                  >
                    <Trash2 className="h-4 w-4 text-rose-600" />
                  </Button>
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4">
                <div>
                  <dt className="text-sm text-slate-500">
                    {t("Articles", "شحال من سلعة")}
                  </dt>
                  <dd className="text-lg font-bold tabular-nums text-[#111B35]">
                    {entry?.articles ?? 0}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-slate-500">
                    {t("En stock", "ف الستوك")}
                  </dt>
                  <dd className="text-lg font-bold tabular-nums text-[#111B35]">
                    {entry?.units ?? 0}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-slate-500">{t("Valeur", "الثمن")}</dt>
                  <dd className="text-lg font-bold tabular-nums text-[#111B35]">
                    {formatCurrency(entry?.value ?? 0, {
                      showDecimals: false,
                      compact: true,
                    })}
                  </dd>
                </div>
              </dl>

              {(entry?.articles ?? 0) > 0 && (
                <Button
                  asChild
                  variant="outline"
                  className="mt-4 h-11 w-full gap-2 rounded-xl text-sm font-semibold"
                >
                  <Link href={`/products?brand=${encodeURIComponent(brand.name)}`}>
                    {t("Voir les articles", "شوف السلعة")}
                    {isDarija ? (
                      <ArrowLeft className="h-4 w-4" />
                    ) : (
                      <ArrowRight className="h-4 w-4" />
                    )}
                  </Link>
                </Button>
              )}
            </div>
          );
        })}
      </div>

      {visible.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <Tag className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 text-base font-semibold text-slate-700">
            {t<React.ReactNode>(
              `Aucune marque ne correspond à « ${search} »`,
              <>
                ما لقينا حتى ماركة فيها &laquo; <span dir="auto">{search}</span>{" "}
                &raquo;
              </>
            )}
          </p>
        </div>
      )}

      <BrandFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        brand={editing}
        categories={categories.map((c) => c.name)}
      />

      <AlertDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t<React.ReactNode>(
                `Supprimer la marque « ${pendingDelete?.name} » ?`,
                <>
                  واش نمسحو الماركة &laquo;{" "}
                  <span dir="auto">{pendingDelete?.name}</span> &raquo;؟
                </>
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                "Si des articles portent encore cette marque, la suppression sera refusée.",
                "إلا كانت باقي شي سلعة مكتوبة عليها هاد الماركة، ما غاديش نخلّيوك تمسحها."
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
