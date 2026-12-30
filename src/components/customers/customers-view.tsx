"use client";

import * as React from "react";
import {
  Users,
  Plus,
  Pencil,
  Trash2,
  Search,
  Phone,
  Mail,
  MapPin,
  Building2,
  User,
  ShoppingBag,
  Wrench,
  MessageSquare,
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
import { usePosStore } from "@/stores/pos-store";
import { useRepairsStore } from "@/stores/repairs-store";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { CustomerFormDialog } from "./customer-form-dialog";
import { samePhone, waLink } from "@/lib/contact";
import type { Customer } from "@/types/sales";
import { cn } from "@/lib/utils";

type Filter = "all" | "buyers" | "repairs" | "owing";

interface CustomerStats {
  purchases: number;
  spent: number;
  lastPurchase?: string;
  repairs: number;
  openRepairs: number;
  owed: number;
}

export function CustomersView() {
  const customers = usePosStore((s) => s.customers);
  const sales = usePosStore((s) => s.sales);
  const deleteCustomer = usePosStore((s) => s.deleteCustomer);
  const repairs = useRepairsStore((s) => s.repairs);

  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<Filter>("all");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Customer | undefined>();
  const [pendingDelete, setPendingDelete] = React.useState<Customer | null>(null);

  /**
   * Sales and repairs are matched by id when there is one, and otherwise by
   * phone number: a device dropped off at the counter is often written up
   * before anyone opens a customer file, so the id is missing on older rows.
   */
  const stats = React.useMemo(() => {
    const map = new Map<string, CustomerStats>();

    for (const customer of customers) {
      const theirSales = sales.filter(
        (sale) =>
          sale.customer.id === customer.id ||
          (!sale.customer.id && samePhone(sale.customer.phone, customer.phone))
      );
      const theirRepairs = repairs.filter(
        (repair) =>
          repair.customer.id === customer.id ||
          samePhone(repair.customer.phone, customer.phone)
      );

      map.set(customer.id, {
        purchases: theirSales.length,
        spent: theirSales.reduce((sum, s) => sum + s.totalTTC, 0),
        lastPurchase: theirSales
          .map((s) => s.createdAt)
          .sort()
          .at(-1),
        repairs: theirRepairs.length,
        openRepairs: theirRepairs.filter(
          (r) => r.status !== "delivered" && r.status !== "cancelled"
        ).length,
        owed: theirRepairs.reduce((sum, r) => sum + r.remainingBalance, 0),
      });
    }

    return map;
  }, [customers, sales, repairs]);

  const counts = React.useMemo(() => {
    let buyers = 0;
    let withRepairs = 0;
    let owing = 0;
    for (const entry of stats.values()) {
      if (entry.purchases > 0) buyers += 1;
      if (entry.repairs > 0) withRepairs += 1;
      if (entry.owed > 0) owing += 1;
    }
    return { all: customers.length, buyers, repairs: withRepairs, owing };
  }, [stats, customers.length]);

  const visible = React.useMemo(() => {
    const query = search.trim().toLowerCase();

    return customers
      .filter((customer) => {
        const entry = stats.get(customer.id);
        if (filter === "buyers" && (entry?.purchases ?? 0) === 0) return false;
        if (filter === "repairs" && (entry?.repairs ?? 0) === 0) return false;
        if (filter === "owing" && (entry?.owed ?? 0) <= 0) return false;

        if (!query) return true;
        return (
          customer.name.toLowerCase().includes(query) ||
          customer.phone.toLowerCase().includes(query) ||
          (customer.email ?? "").toLowerCase().includes(query) ||
          (customer.city ?? "").toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        // Customers who owe money come first, then the biggest spenders.
        const sa = stats.get(a.id);
        const sb = stats.get(b.id);
        if ((sb?.owed ?? 0) !== (sa?.owed ?? 0)) {
          return (sb?.owed ?? 0) - (sa?.owed ?? 0);
        }
        return (sb?.spent ?? 0) - (sa?.spent ?? 0);
      });
  }, [customers, search, filter, stats]);

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const result = deleteCustomer(pendingDelete.id);
    if (result.success) {
      toast.success(`${pendingDelete.name} تمسح من دفتر الكليان.`);
    } else {
      toast.error(result.error ?? "ما قدرناش نمسحوه.");
    }
    setPendingDelete(null);
  };

  const totalOwed = [...stats.values()].reduce((sum, s) => sum + s.owed, 0);

  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#111B35] sm:text-3xl">
            <Users className="h-7 w-7 text-[#155DFC]" />
            الكليان ديالي
          </h1>
          <p className="mt-1.5 text-base text-slate-600">
            شكون كيشري عندك، شكون خلّا شي حاجة ف لاتولي، وشكون باقي خاصو
            يخلّصك.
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
          زيد كليان جديد
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <SummaryCard label="الكليان اللي مسجّلين" value={String(customers.length)} />
        <SummaryCard label="حوايج ف لاتولي" value={String(
          [...stats.values()].reduce((n, s) => n + s.openRepairs, 0)
        )} />
        <SummaryCard
          label="باقي خاصنا ناخدو"
          value={formatCurrency(totalOwed, { showDecimals: false })}
          tone={totalOwed > 0 ? "warn" : "ok"}
        />
      </div>

      {/* الفيلتر */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap gap-2">
          <FilterChip active={filter === "all"} onClick={() => setFilter("all")} count={counts.all}>
            كل الكليان
          </FilterChip>
          <FilterChip active={filter === "buyers"} onClick={() => setFilter("buyers")} count={counts.buyers}>
            شراو شي حاجة
          </FilterChip>
          <FilterChip active={filter === "repairs"} onClick={() => setFilter("repairs")} count={counts.repairs}>
            عندهم ريباراسيون
          </FilterChip>
          <FilterChip active={filter === "owing"} onClick={() => setFilter("owing")} count={counts.owing} tone="warn">
            خاصهم يخلّصو
          </FilterChip>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="السمية، التيليفون، الإيميل ولا المدينة…"
            className="h-12 ps-10"
          />
        </div>

        <p className="text-sm text-slate-600">
          كاينين <span className="tabular-nums">{visible.length}</span> ديال
          الكليان
        </p>
      </div>

      <div className="space-y-3">
        {visible.map((customer) => {
          const entry = stats.get(customer.id);
          const isCompany = customer.kind === "entreprise";

          return (
            <div
              key={customer.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
            >
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div className="flex min-w-0 flex-1 items-start gap-3.5">
                  <span
                    className={cn(
                      "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
                      isCompany
                        ? "bg-indigo-50 text-indigo-600"
                        : "bg-slate-100 text-slate-600"
                    )}
                  >
                    {isCompany ? (
                      <Building2 className="h-5 w-5" />
                    ) : (
                      <User className="h-5 w-5" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p dir="auto" className="text-lg font-bold text-[#111B35]">{customer.name}</p>
                      {isCompany && (
                        <span className="rounded-lg bg-indigo-100 px-2 py-0.5 text-sm font-semibold text-indigo-800">
                          شركة
                        </span>
                      )}
                      {(entry?.openRepairs ?? 0) > 0 && (
                        <span className="rounded-lg bg-blue-100 px-2 py-0.5 text-sm font-semibold text-blue-800">
                          <span className="tabular-nums">
                            {entry?.openRepairs}
                          </span>{" "}
                          ف لاتولي
                        </span>
                      )}
                      {(entry?.owed ?? 0) > 0 && (
                        <span className="rounded-lg bg-rose-100 px-2 py-0.5 text-sm font-semibold text-rose-800">
                          خاصو يخلّص{" "}
                          <span className="tabular-nums">
                            {formatCurrency(entry?.owed ?? 0, {
                              showDecimals: false,
                            })}
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                      <a
                        href={`tel:${customer.phone.replace(/\s/g, "")}`}
                        className="inline-flex items-center gap-1.5 font-medium text-[#155DFC] hover:underline"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        <span dir="ltr">{customer.phone}</span>
                      </a>
                      {customer.email && (
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="truncate" dir="ltr">{customer.email}</span>
                        </span>
                      )}
                      {customer.city && (
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          <span dir="auto">{customer.city}</span>
                        </span>
                      )}
                    </div>

                    {customer.notes && (
                      <p
                        dir="auto"
                        className="mt-2 text-sm italic text-slate-500"
                      >
                        {customer.notes}
                      </p>
                    )}

                    <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-slate-100 pt-3.5 sm:grid-cols-4">
                      <Stat
                        icon={ShoppingBag}
                        label="شحال من مرة شرا"
                        value={String(entry?.purchases ?? 0)}
                      />
                      <Stat
                        label="شحال صرف عندك"
                        value={formatCurrency(entry?.spent ?? 0, {
                          showDecimals: false,
                        })}
                      />
                      <Stat
                        icon={Wrench}
                        label="الريباراسيون"
                        value={String(entry?.repairs ?? 0)}
                      />
                      <Stat
                        label="آخر مرة شرا"
                        value={
                          entry?.lastPurchase
                            ? formatDate(entry.lastPurchase, "short")
                            : "حتى مرة"
                        }
                      />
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
                      href={waLink(customer.phone)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageSquare className="h-4 w-4 text-emerald-600" />
                      WhatsApp
                    </a>
                  </Button>
                  <Button
                    variant="outline"
                    className="h-11 gap-2 rounded-xl text-sm font-semibold"
                    onClick={() => {
                      setEditing(customer);
                      setFormOpen(true);
                    }}
                  >
                    <Pencil className="h-4 w-4 text-slate-600" />
                    بدّل
                  </Button>
                  <Button
                    variant="outline"
                    className="h-11 gap-2 rounded-xl text-sm font-semibold"
                    onClick={() => setPendingDelete(customer)}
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
          <Users className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 text-base font-semibold text-slate-700">
            ما لقينا حتى كليان
          </p>
          <p className="mt-1 text-sm text-slate-500">
            بدّل الفيلتر ولا اللي كتقلّب عليه.
          </p>
        </div>
      )}

      <CustomerFormDialog
        customer={editing}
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
              واش نمسحو {pendingDelete?.name} من دفتر الكليان؟
            </AlertDialogTitle>
            <AlertDialogDescription>
              الدوسي غادي يتمسح نهائيا وما يمكنش نرجعوه. إلا كانو شي بيعات
              مسجّلين باسمو، ما غاديش نخلّيوك تمسحو.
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

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-sm text-slate-500">
        {Icon && <Icon className="h-3.5 w-3.5 text-slate-400" />}
        {label}
      </dt>
      <dd className="text-base font-bold tabular-nums text-[#111B35]">{value}</dd>
    </div>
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
  tone?: "warn" | "ok";
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border p-5 shadow-xs",
        tone === "warn"
          ? "border-amber-300 bg-amber-50/70"
          : "border-slate-200 bg-white"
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
