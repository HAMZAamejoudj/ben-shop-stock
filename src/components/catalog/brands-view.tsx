"use client";

import * as React from "react";
import Link from "next/link";
import { Tag, Plus, Pencil, Trash2, Search, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCatalogStore } from "@/stores/catalog-store";
import { useProductsStore } from "@/stores/products-store";
import { formatCurrency } from "@/lib/formatters";
import type { ProductBrand } from "@/types/product";

export function BrandsView() {
  const brands = useCatalogStore((s) => s.brands);
  const categories = useCatalogStore((s) => s.categories);
  const deleteBrand = useCatalogStore((s) => s.deleteBrand);
  const products = useProductsStore((s) => s.products);

  const [search, setSearch] = React.useState("");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ProductBrand | undefined>();
  const [pendingDelete, setPendingDelete] = React.useState<ProductBrand | null>(null);

  /** Articles, units and stock value carried by each brand. */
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

    // Busiest brands first: that is the order the counter cares about.
    return [...list].sort(
      (a, b) => (stats.get(b.name)?.articles ?? 0) - (stats.get(a.name)?.articles ?? 0)
    );
  }, [brands, search, stats]);

  /** Brands written on articles but missing from the list. */
  const unlisted = React.useMemo(() => {
    const known = new Set(brands.map((b) => b.name));
    return [...new Set(products.map((p) => p.brand))].filter((n) => !known.has(n));
  }, [brands, products]);

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const result = deleteBrand(pendingDelete.id);
    if (result.success) {
      toast.success(`الماركة "${pendingDelete.name}" تمسحات.`);
    } else {
      toast.error(result.error ?? "ما قدرناش نمسحوها.");
    }
    setPendingDelete(null);
  };

  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#111B35] sm:text-3xl">
            <Tag className="h-7 w-7 text-[#155DFC]" />
            الماركات
          </h1>
          <p className="mt-1.5 text-base text-slate-600">
            الشركات اللي كتبيع السلعة ديالهم، وشحال عندك من كل وحدة ف المحل.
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
          زيد ماركة
        </Button>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="قلّب على ماركة…"
          className="h-12 ps-10"
        />
      </div>

      {unlisted.length > 0 && (
        <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
          كاينين ماركات مكتوبين على السلعة ولكن ماشي ف هاد الليستة:{" "}
          <span dir="auto" className="font-semibold text-slate-800">
            {unlisted.join("، ")}
          </span>
          . زيدهم باش يبانو ليك ف الفيلتر.
        </p>
      )}

      <p className="text-sm text-slate-600">
        كاينين <span className="tabular-nums">{visible.length}</span> ديال
        الماركات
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
                  {/* أول حرفين عوض اللوݣو، حيت المحل ما صيفطش واحد. */}
                  <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-base font-extrabold text-slate-700">
                    {brand.name.slice(0, 2).toUpperCase()}
                  </span>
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
                    aria-label={`بدّل ${brand.name}`}
                  >
                    <Pencil className="h-4 w-4 text-slate-600" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-10 w-10 rounded-xl"
                    onClick={() => setPendingDelete(brand)}
                    aria-label={`مسح ${brand.name}`}
                  >
                    <Trash2 className="h-4 w-4 text-rose-600" />
                  </Button>
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4">
                <div>
                  <dt className="text-sm text-slate-500">شحال من سلعة</dt>
                  <dd className="text-lg font-bold tabular-nums text-[#111B35]">
                    {entry?.articles ?? 0}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-slate-500">ف الستوك</dt>
                  <dd className="text-lg font-bold tabular-nums text-[#111B35]">
                    {entry?.units ?? 0}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-slate-500">الثمن</dt>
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
                    شوف السلعة
                    <ArrowLeft className="h-4 w-4" />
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
            ما لقينا حتى ماركة فيها &laquo; <span dir="auto">{search}</span>{" "}
            &raquo;
          </p>
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent dir="rtl" className="sm:max-w-md">
          {formOpen && (
            <BrandFormBody
              brand={editing}
              categories={categories.map((c) => c.name)}
              onDone={() => setFormOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
      >
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>
              واش نمسحو الماركة &laquo;{" "}
              <span dir="auto">{pendingDelete?.name}</span> &raquo;؟
            </AlertDialogTitle>
            <AlertDialogDescription>
              إلا كانت باقي شي سلعة مكتوبة عليها هاد الماركة، ما غاديش نخلّيوك
              تمسحها.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>سمح</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-rose-600 text-white hover:bg-rose-700"
            >
              إيه، مسحها
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function BrandFormBody({
  brand,
  categories,
  onDone,
}: {
  brand?: ProductBrand;
  categories: string[];
  onDone: () => void;
}) {
  const addBrand = useCatalogStore((s) => s.addBrand);
  const updateBrand = useCatalogStore((s) => s.updateBrand);

  const [name, setName] = React.useState(brand?.name ?? "");
  const [category, setCategory] = React.useState(brand?.category ?? categories[0] ?? "");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const result = brand
      ? updateBrand(brand.id, name, category)
      : addBrand(name, category);

    if (!result.success) {
      toast.error(result.error ?? "ما قدرناش نسجّلوها.");
      return;
    }
    toast.success(
      brand ? `الماركة "${name.trim()}" تبدّلات.` : `الماركة "${name.trim()}" تزادت.`
    );
    onDone();
  };

  return (
    <form onSubmit={submit}>
      <DialogHeader>
        <DialogTitle>{brand ? "بدّل الماركة" : "ماركة جديدة"}</DialogTitle>
        <DialogDescription>
          الكاتيݣوري كيقول ف أي قسم كتدخل هاد الماركة — كيخدمك باش تفيلتري
          السلعة من بعد.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-5 py-5">
        <div className="space-y-2">
          <Label htmlFor="brand-name">سمية الماركة</Label>
          <Input
            id="brand-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثلا: Samsung"
            className="h-11"
            autoFocus
          />
          {brand && (
            <p className="text-sm text-slate-500">
              إلا بدّلتي السمية، غادي تتبدّل ف كل السلعة اللي عندها هاد
              الماركة.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="brand-category">الكاتيݣوري الرئيسي</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger id="brand-category" className="h-11">
              <SelectValue placeholder="ختار كاتيݣوري" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" className="h-11" onClick={onDone}>
          سمح
        </Button>
        <Button
          type="submit"
          className="h-11 bg-[#155DFC] text-white hover:bg-[#1150DC]"
        >
          {brand ? "سجّل البدال" : "زيد الماركة"}
        </Button>
      </DialogFooter>
    </form>
  );
}
