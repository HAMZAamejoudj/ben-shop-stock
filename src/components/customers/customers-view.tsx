"use client";

import * as React from "react";
import { Users, Plus, Search } from "lucide-react";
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
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { CustomerFormDialog } from "./customer-form-dialog";
import { CustomerDetailDrawer } from "./customer-detail-drawer";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { samePhone } from "@/lib/contact";
import type { Customer } from "@/types/sales";
import {
  CustomerCard,
  FilterChip,
  SummaryCard,
  type CustomerStats,
} from "./customer-card";

type Filter = "all" | "buyers" | "repairs" | "owing";

const PAGE_SIZE = 9;

export function CustomersView() {
  const { t } = useLocale();
  const customers = usePosStore((s) => s.customers);
  const sales = usePosStore((s) => s.sales);
  const deleteCustomer = usePosStore((s) => s.deleteCustomer);
  const repairs = useRepairsStore((s) => s.repairs);

  const [search, setSearch] = React.useState("");
  const [filter, setFilter] = React.useState<Filter>("all");
  const [page, setPage] = React.useState(1);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Customer | undefined>();
  const [selectedCustomer, setSelectedCustomer] = React.useState<Customer | null>(null);
  const [pendingDelete, setPendingDelete] = React.useState<Customer | null>(null);

  React.useEffect(() => {
    setPage(1);
  }, [search, filter]);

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
      toast.success(
        t(
          `${pendingDelete.name} retiré du fichier clients.`,
          `${pendingDelete.name} تمسح من دفتر الكليان.`
        )
      );
    } else {
      toast.error(result.error ?? t("Suppression impossible.", "ما قدرناش نمسحوه."));
    }
    setPendingDelete(null);
  };

  const totalOwed = [...stats.values()].reduce((sum, s) => sum + s.owed, 0);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = visible.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );
  const startItem = visible.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(currentPage * PAGE_SIZE, visible.length);

  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#111B35] sm:text-3xl">
            <Users className="h-7 w-7 text-[#155DFC]" />
            {t("Mes clients", "الكليان ديالي")}
          </h1>
          <p className="mt-1.5 text-base text-slate-600">
            {t(
              "Qui achète chez vous, qui a un appareil à l'atelier, et qui doit encore de l'argent.",
              "شكون كيشري عندك، شكون خلّا شي حاجة ف لاتولي، وشكون باقي خاصو يخلّصك."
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
          {t("Nouveau client", "زيد كليان جديد")}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <SummaryCard
          label={t("Clients enregistrés", "الكليان اللي مسجّلين")}
          value={String(customers.length)}
        />
        <SummaryCard
          label={t("Appareils à l'atelier", "حوايج ف لاتولي")}
          value={String(
            [...stats.values()].reduce((n, s) => n + s.openRepairs, 0)
          )}
        />
        <SummaryCard
          label={t("Reste à encaisser", "باقي خاصنا ناخدو")}
          value={formatCurrency(totalOwed, { showDecimals: false })}
          tone={totalOwed > 0 ? "warn" : "ok"}
        />
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap gap-2">
          <FilterChip active={filter === "all"} onClick={() => setFilter("all")} count={counts.all}>
            {t("Tous les clients", "كل الكليان")}
          </FilterChip>
          <FilterChip active={filter === "buyers"} onClick={() => setFilter("buyers")} count={counts.buyers}>
            {t("Ont déjà acheté", "شراو شي حاجة")}
          </FilterChip>
          <FilterChip active={filter === "repairs"} onClick={() => setFilter("repairs")} count={counts.repairs}>
            {t("Ont une réparation", "عندهم ريباراسيون")}
          </FilterChip>
          <FilterChip active={filter === "owing"} onClick={() => setFilter("owing")} count={counts.owing} tone="warn">
            {t("Doivent de l'argent", "خاصهم يخلّصو")}
          </FilterChip>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(
              "Nom, téléphone, email, ville...",
              "السمية، التيليفون، الإيميل ولا المدينة…"
            )}
            className="h-12 ps-10"
          />
        </div>

        <p className="text-sm text-slate-600">
          {t<React.ReactNode>(
            `${visible.length} client(s) affiché(s)`,
            <>
              كاينين <span className="tabular-nums">{visible.length}</span> ديال الكليان
            </>
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {paginated.map((customer) => (
          <CustomerCard
            key={customer.id}
            customer={customer}
            entry={stats.get(customer.id)}
            onSelect={() => setSelectedCustomer(customer)}
            onEdit={() => {
              setEditing(customer);
              setFormOpen(true);
            }}
            onDelete={() => setPendingDelete(customer)}
          />
        ))}
      </div>

      {visible.length > PAGE_SIZE && (
        <PaginationBar
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={visible.length}
          startItem={startItem}
          endItem={endItem}
          itemLabelFr="clients"
          itemLabelDarija="كليان"
          onPageChange={setPage}
        />
      )}

      {visible.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <Users className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 text-base font-semibold text-slate-700">
            {t("Aucun client ne correspond", "ما لقينا حتى كليان")}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {t("Changez le filtre ou la recherche.", "بدّل الفيلتر ولا اللي كتقلّب عليه.")}
          </p>
        </div>
      )}

      <CustomerDetailDrawer
        customer={selectedCustomer}
        open={selectedCustomer !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedCustomer(null);
        }}
        onEdit={(c) => {
          setEditing(c);
          setFormOpen(true);
        }}
        onDelete={(c) => setPendingDelete(c)}
      />

      <CustomerFormDialog
        customer={editing}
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
              {t(
                `Retirer ${pendingDelete?.name} du fichier clients ?`,
                `واش نمسحو ${pendingDelete?.name} من دفتر الكليان؟`
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                "La fiche sera supprimée définitivement. Si des ventes sont enregistrées à ce nom, la suppression sera refusée.",
                "الدوسي غادي يتمسح نهائيا وما يمكنش نرجعوه. إلا كانو شي بيعات مسجّلين باسمو، ما غاديش نخلّيوك تمسحو."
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
