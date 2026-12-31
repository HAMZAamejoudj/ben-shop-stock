"use client";

import * as React from "react";
import { Truck, Plus, Search, AlertTriangle } from "lucide-react";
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
import { SupplierFormDialog } from "./supplier-form-dialog";
import type { Supplier } from "@/types/partners";
import {
  SupplierCard,
  FilterChip,
  SummaryCard,
  type SupplierStats,
} from "./supplier-card";

type Filter = "active" | "reorder" | "all";

export function SuppliersView() {
  const { t } = useLocale();
  const suppliers = useCatalogStore((s) => s.suppliers);
  const deleteSupplier = useCatalogStore((s) => s.deleteSupplier);
  const products = useProductsStore((s) => s.products);

  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<Filter>("active");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Supplier | undefined>();
  const [pendingDelete, setPendingDelete] = React.useState<Supplier | null>(null);

  const stats = React.useMemo(() => {
    const map = new Map<string, SupplierStats>();

    for (const product of products) {
      const entry = map.get(product.supplier) ?? {
        articles: 0,
        units: 0,
        value: 0,
        toReorder: 0,
      };
      entry.articles += 1;
      entry.units += product.quantity;
      entry.value += product.quantity * product.purchasePrice;
      if (product.quantity <= product.alertThreshold) entry.toReorder += 1;
      map.set(product.supplier, entry);
    }

    return map;
  }, [products]);

  const unlisted = React.useMemo(() => {
    const known = new Set(suppliers.map((s) => s.name));
    return [...new Set(products.map((p) => p.supplier))].filter(
      (n) => n && !known.has(n)
    );
  }, [suppliers, products]);

  const counts = React.useMemo(() => {
    const active = suppliers.filter((s) => s.isActive).length;
    const reorder = suppliers.filter(
      (s) => (stats.get(s.name)?.toReorder ?? 0) > 0
    ).length;
    return { active, reorder, all: suppliers.length };
  }, [suppliers, stats]);

  const visible = React.useMemo(() => {
    const query = search.trim().toLowerCase();

    return suppliers
      .filter((supplier) => {
        if (filter === "active" && !supplier.isActive) return false;
        if (filter === "reorder" && (stats.get(supplier.name)?.toReorder ?? 0) === 0) {
          return false;
        }
        if (!query) return true;
        return (
          supplier.name.toLowerCase().includes(query) ||
          supplier.contactName.toLowerCase().includes(query) ||
          supplier.city.toLowerCase().includes(query) ||
          supplier.phone.includes(query)
        );
      })
      .sort((a, b) => {
        const ra = stats.get(a.name)?.toReorder ?? 0;
        const rb = stats.get(b.name)?.toReorder ?? 0;
        if (ra !== rb) return rb - ra;
        return (stats.get(b.name)?.articles ?? 0) - (stats.get(a.name)?.articles ?? 0);
      });
  }, [suppliers, search, filter, stats]);

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const result = deleteSupplier(pendingDelete.id);
    if (result.success) {
      toast.success(
        t(`${pendingDelete.name} supprimé.`, `${pendingDelete.name} تمسح.`)
      );
    } else {
      toast.error(result.error ?? t("Suppression impossible.", "ما قدرناش نمسحوه."));
    }
    setPendingDelete(null);
  };

  const totalToReorder = [...stats.values()].reduce((n, s) => n + s.toReorder, 0);

  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#111B35] sm:text-3xl">
            <Truck className="h-7 w-7 text-[#155DFC]" />
            {t("Mes fournisseurs", "الفورنيسورات ديالي")}
          </h1>
          <p className="mt-1.5 text-base text-slate-600">
            {t(
              "Chez qui vous achetez, qui appeler, et ce qu'il faut recommander chez chacun.",
              "فين كتشري، شكون كتعيّط ليه، وشنو خاصك تعاود تكوماندي عند كل واحد."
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
          {t("Nouveau fournisseur", "زيد فورنيسور جديد")}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <SummaryCard
          label={t("Fournisseurs actifs", "الفورنيسورات اللي كنخدمو معاهم")}
          value={String(counts.active)}
        />
        <SummaryCard
          label={t("Articles à recommander", "سلعة خاصك تعاود تكوماندي")}
          value={String(totalToReorder)}
          tone={totalToReorder > 0 ? "warn" : undefined}
        />
        <SummaryCard
          label={t("Valeur du stock fournie", "ثمن الستوك اللي جابوه")}
          value={formatCurrency(
            [...stats.values()].reduce((sum, s) => sum + s.value, 0),
            { showDecimals: false }
          )}
        />
      </div>

      {unlisted.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3.5">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="text-base font-bold text-amber-900">
              {t<React.ReactNode>(
                `${unlisted.length} fournisseur(s) sans fiche`,
                <>
                  <span className="tabular-nums">{unlisted.length}</span> ديال
                  الفورنيسورات بلا دوسي
                </>
              )}
            </p>
            <p className="text-sm text-amber-700">
              {t<React.ReactNode>(
                `Des articles viennent de : ${unlisted.join(", ")}. Créez leur fiche pour avoir le contact sous la main.`,
                <>
                  كاينة سلعة جاية من: <span dir="auto">{unlisted.join("، ")}</span>.
                  صاوب ليهم دوسي باش يكون عندك التيليفون ديالهم ف يدك.
                </>
              )}
            </p>
          </div>
        </div>
      )}

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap gap-2">
          <FilterChip active={filter === "active"} onClick={() => setFilter("active")} count={counts.active}>
            {t("Actifs", "كنخدم معاهم")}
          </FilterChip>
          <FilterChip
            active={filter === "reorder"}
            onClick={() => setFilter("reorder")}
            count={counts.reorder}
            tone="warn"
          >
            {t("À recommander", "خاصك تكوماندي عندهم")}
          </FilterChip>
          <FilterChip active={filter === "all"} onClick={() => setFilter("all")} count={counts.all}>
            {t("Tous", "كلهم")}
          </FilterChip>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(
              "Nom, contact, ville, téléphone...",
              "السمية، الشخص، المدينة ولا التيليفون…"
            )}
            className="h-12 ps-10"
          />
        </div>

        <p className="text-sm text-slate-600">
          {t<React.ReactNode>(
            `${visible.length} fournisseur(s) affiché(s)`,
            <>
              كاينين <span className="tabular-nums">{visible.length}</span> ديال
              الفورنيسورات
            </>
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((supplier) => (
          <SupplierCard
            key={supplier.id}
            supplier={supplier}
            entry={stats.get(supplier.name)}
            onEdit={() => {
              setEditing(supplier);
              setFormOpen(true);
            }}
            onDelete={() => setPendingDelete(supplier)}
          />
        ))}
      </div>

      {visible.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <Truck className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 text-base font-semibold text-slate-700">
            {t("Aucun fournisseur ne correspond", "ما لقينا حتى فورنيسور")}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {t("Changez le filtre ou la recherche.", "بدّل الفيلتر ولا اللي كتقلّب عليه.")}
          </p>
        </div>
      )}

      <SupplierFormDialog
        supplier={editing}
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
                `Supprimer le fournisseur « ${pendingDelete?.name} » ?`,
                <>
                  واش نمسحو الفورنيسور &laquo;{" "}
                  <span dir="auto">{pendingDelete?.name}</span> &raquo;؟
                </>
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                "Si des articles viennent encore de lui, la suppression sera refusée : passez-le en inactif à la place.",
                "إلا كانت باقي شي سلعة جاية منو، ما غاديش نخلّيوك تمسحو. ف هاد الحالة دير عليه “موقّف” عوض ما تمسحو."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Annuler", "سمح")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-rose-600 text-white hover:bg-rose-700"
            >
              {t("Supprimer", "إيه، مسحو")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
