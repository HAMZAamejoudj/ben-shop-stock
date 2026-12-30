"use client";

import * as React from "react";
import Link from "next/link";
import {
  Truck,
  Plus,
  Pencil,
  Trash2,
  Search,
  Phone,
  Mail,
  MapPin,
  MessageSquare,
  ArrowLeft,
  AlertTriangle,
  PackageSearch,
} from "lucide-react";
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
import { waLink } from "@/lib/contact";
import { SupplierFormDialog } from "./supplier-form-dialog";
import {
  SUPPLIER_KIND_LABEL,
  PAYMENT_TERMS_LABEL,
  type Supplier,
} from "@/types/partners";
import { cn } from "@/lib/utils";

type Filter = "active" | "reorder" | "all";

export function SuppliersView() {
  const suppliers = useCatalogStore((s) => s.suppliers);
  const deleteSupplier = useCatalogStore((s) => s.deleteSupplier);
  const products = useProductsStore((s) => s.products);

  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<Filter>("active");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Supplier | undefined>();
  const [pendingDelete, setPendingDelete] = React.useState<Supplier | null>(null);

  /** What each supplier accounts for in the stock, and what to reorder. */
  const stats = React.useMemo(() => {
    const map = new Map<
      string,
      { articles: number; units: number; value: number; toReorder: number }
    >();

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

  /** Names written on articles with no supplier file behind them. */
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
        // The ones you need to call first.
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
      toast.success(`${pendingDelete.name} تمسح.`);
    } else {
      toast.error(result.error ?? "ما قدرناش نمسحوه.");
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
            الفورنيسورات ديالي
          </h1>
          <p className="mt-1.5 text-base text-slate-600">
            فين كتشري، شكون كتعيّط ليه، وشنو خاصك تعاود تكوماندي عند كل واحد.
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
          زيد فورنيسور جديد
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <SummaryCard label="الفورنيسورات اللي كنخدمو معاهم" value={String(counts.active)} />
        <SummaryCard
          label="سلعة خاصك تعاود تكوماندي"
          value={String(totalToReorder)}
          tone={totalToReorder > 0 ? "warn" : undefined}
        />
        <SummaryCard
          label="ثمن الستوك اللي جابوه"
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
              <span className="tabular-nums">{unlisted.length}</span> ديال
              الفورنيسورات بلا دوسي
            </p>
            <p className="text-sm text-amber-700">
              كاينة سلعة جاية من: <span dir="auto">{unlisted.join("، ")}</span>.
              صاوب ليهم دوسي باش يكون عندك التيليفون ديالهم ف يدك.
            </p>
          </div>
        </div>
      )}

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap gap-2">
          <FilterChip active={filter === "active"} onClick={() => setFilter("active")} count={counts.active}>
            كنخدم معاهم
          </FilterChip>
          <FilterChip
            active={filter === "reorder"}
            onClick={() => setFilter("reorder")}
            count={counts.reorder}
            tone="warn"
          >
            خاصك تكوماندي عندهم
          </FilterChip>
          <FilterChip active={filter === "all"} onClick={() => setFilter("all")} count={counts.all}>
            كلهم
          </FilterChip>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="السمية، الشخص، المدينة ولا التيليفون…"
            className="h-12 ps-10"
          />
        </div>

        <p className="text-sm text-slate-600">
          كاينين <span className="tabular-nums">{visible.length}</span> ديال
          الفورنيسورات
        </p>
      </div>

      <div className="space-y-3">
        {visible.map((supplier) => {
          const entry = stats.get(supplier.name);

          return (
            <div
              key={supplier.id}
              className={cn(
                "rounded-2xl border bg-white p-4 shadow-xs sm:p-5",
                supplier.isActive ? "border-slate-200" : "border-slate-200 opacity-75"
              )}
            >
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-base font-extrabold text-slate-700">
                    {supplier.name.slice(0, 2).toUpperCase()}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p dir="auto" className="text-lg font-bold text-[#111B35]">
                        {supplier.name}
                      </p>
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-sm font-semibold text-slate-700">
                        {SUPPLIER_KIND_LABEL[supplier.kind]}
                      </span>
                      {!supplier.isActive && (
                        <span className="rounded-lg bg-slate-200 px-2 py-0.5 text-sm font-semibold text-slate-600">
                          موقّف
                        </span>
                      )}
                      {(entry?.toReorder ?? 0) > 0 && (
                        <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-sm font-semibold text-amber-800">
                          <span className="tabular-nums">
                            {entry?.toReorder}
                          </span>{" "}
                          خاصك تكوماندي
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                      {supplier.contactName && (
                        <span dir="auto" className="whitespace-nowrap font-medium text-slate-800">
                          {supplier.contactName}
                        </span>
                      )}
                      <a
                        href={`tel:${supplier.phone.replace(/\s/g, "")}`}
                        className="inline-flex items-center gap-1.5 font-medium text-[#155DFC] hover:underline"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        <span dir="ltr">{supplier.phone}</span>
                      </a>
                      {supplier.email && (
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="truncate" dir="ltr">{supplier.email}</span>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        <span dir="auto">{supplier.city}</span>
                      </span>
                    </div>

                    {supplier.notes && (
                      <p dir="auto" className="mt-2 text-sm italic text-slate-500">
                        {supplier.notes}
                      </p>
                    )}

                    <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-slate-100 pt-3.5 sm:grid-cols-4">
                      <div>
                        <dt className="text-sm text-slate-500">شحال من سلعة</dt>
                        <dd className="text-base font-bold tabular-nums text-[#111B35]">
                          {entry?.articles ?? 0}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm text-slate-500">كاين ف الستوك</dt>
                        <dd className="text-base font-bold tabular-nums text-[#111B35]">
                          {entry?.units ?? 0}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm text-slate-500">الثمن</dt>
                        <dd className="text-base font-bold tabular-nums text-[#111B35]">
                          {formatCurrency(entry?.value ?? 0, { showDecimals: false })}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-sm text-slate-500">الخلاص</dt>
                        <dd className="text-base font-bold text-[#111B35]">
                          {PAYMENT_TERMS_LABEL[supplier.paymentTerms]}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap xl:shrink-0 xl:flex-col">
                  <Button
                    asChild
                    variant="outline"
                    className="h-11 gap-2 rounded-xl text-sm font-semibold"
                  >
                    <a
                      href={waLink(supplier.phone)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageSquare className="h-4 w-4 text-emerald-600" />
                      WhatsApp
                    </a>
                  </Button>
                  {(entry?.articles ?? 0) > 0 && (
                    <Button
                      asChild
                      variant="outline"
                      className="h-11 gap-2 rounded-xl text-sm font-semibold"
                    >
                      <Link
                        href={`/products?supplier=${encodeURIComponent(supplier.name)}`}
                      >
                        <PackageSearch className="h-4 w-4 text-slate-600" />
                        السلعة ديالو
                        <ArrowLeft className="h-4 w-4" />
                      </Link>
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    className="h-11 gap-2 rounded-xl text-sm font-semibold"
                    onClick={() => {
                      setEditing(supplier);
                      setFormOpen(true);
                    }}
                  >
                    <Pencil className="h-4 w-4 text-slate-600" />
                    بدّل
                  </Button>
                  <Button
                    variant="outline"
                    className="h-11 gap-2 rounded-xl text-sm font-semibold"
                    onClick={() => setPendingDelete(supplier)}
                  >
                    <Trash2 className="h-4 w-4 text-rose-600" />
                    مسح
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {visible.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <Truck className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 text-base font-semibold text-slate-700">
            ما لقينا حتى فورنيسور
          </p>
          <p className="mt-1 text-sm text-slate-500">
            بدّل الفيلتر ولا اللي كتقلّب عليه.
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
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>
              واش نمسحو الفورنيسور &laquo;{" "}
              <span dir="auto">{pendingDelete?.name}</span> &raquo;؟
            </AlertDialogTitle>
            <AlertDialogDescription>
              إلا كانت باقي شي سلعة جاية منو، ما غاديش نخلّيوك تمسحو. ف هاد
              الحالة دير عليه &ldquo;موقّف&rdquo; عوض ما تمسحو.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>سمح</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-rose-600 text-white hover:bg-rose-700"
            >
              إيه، مسحو
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function FilterChip({
  active,
  onClick,
  count,
  tone,
  children,
}: {
  active: boolean;
  onClick: () => void;
  count: number;
  tone?: "warn";
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors",
        active
          ? tone === "warn"
            ? "border-amber-400 bg-amber-100 text-amber-900"
            : "border-[#155DFC] bg-[#155DFC] text-white"
          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
      )}
    >
      {children}
      <span
        className={cn(
          "rounded-md px-1.5 py-0.5 text-xs tabular-nums",
          active && tone !== "warn" ? "bg-white/20" : "bg-slate-100 text-slate-700"
        )}
      >
        {count}
      </span>
    </button>
  );
}

function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "warn";
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-5 shadow-xs",
        tone === "warn" ? "border-amber-300 bg-amber-50/70" : "border-slate-200 bg-white"
      )}
    >
      <span className="text-sm font-semibold text-slate-600">{label}</span>
      <p
        className={cn(
          "mt-2 text-2xl font-extrabold tabular-nums",
          tone === "warn" ? "text-amber-900" : "text-[#111B35]"
        )}
      >
        {value}
      </p>
    </div>
  );
}
