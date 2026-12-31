"use client";

import * as React from "react";
import {
  ShoppingBag,
  Plus,
  Truck,
  Wallet,
  PackageCheck,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { usePurchasesStore } from "@/stores/purchases-store";
import { getPurchaseTotals } from "@/lib/purchase-totals";
import type { PurchaseOrder } from "@/types/purchases";
import { NewOrderDialog } from "./new-order-dialog";
import { ReceiveDeliveryDialog } from "./receive-delivery-dialog";
import { OrderCard, daysLate } from "./purchase-order-card";
import { PurchaseDetailDrawer } from "./purchase-detail-drawer";
import { PaymentDialog } from "./purchase-payment-dialog";

type Filter = "open" | "late" | "unpaid" | "all";

const FILTERS: { id: Filter; fr: string; darija: string }[] = [
  { id: "open", fr: "En attente de livraison", darija: "كنتسناو السلعة" },
  { id: "late", fr: "En retard", darija: "متأخرين" },
  { id: "unpaid", fr: "Reste à payer", darija: "باقي خاصنا نخلّصو" },
  { id: "all", fr: "Toutes les commandes", darija: "كل الكوموندات" },
];

export function PurchasesView() {
  const { t } = useLocale();
  const orders = usePurchasesStore((s) => s.orders);
  const cancelOrder = usePurchasesStore((s) => s.cancelOrder);
  const deleteOrder = usePurchasesStore((s) => s.deleteOrder);

  // Read once, so the component stays pure across re-renders.
  const [today] = React.useState(() => new Date().toISOString());

  const [filter, setFilter] = React.useState<Filter>("open");
  const [search, setSearch] = React.useState("");
  const [supplierFilter, setSupplierFilter] = React.useState("all");

  const [newOpen, setNewOpen] = React.useState(false);
  const [detailOrder, setDetailOrder] = React.useState<PurchaseOrder | null>(null);
  const [editOrder, setEditOrder] = React.useState<PurchaseOrder | null>(null);
  const [receiveOrder, setReceiveOrder] = React.useState<PurchaseOrder | null>(null);
  const [payOrder, setPayOrder] = React.useState<PurchaseOrder | null>(null);
  const [cancelCandidate, setCancelCandidate] = React.useState<PurchaseOrder | null>(null);
  const [deleteCandidate, setDeleteCandidate] = React.useState<PurchaseOrder | null>(null);

  const suppliers = React.useMemo(
    () => Array.from(new Set(orders.map((o) => o.supplierName))).sort(),
    [orders]
  );

  const stats = React.useMemo(() => {
    let awaiting = 0;
    let late = 0;
    let owed = 0;
    let receivedThisMonth = 0;

    const monthStart = new Date(today);
    monthStart.setDate(1);

    for (const order of orders) {
      if (order.status === "cancelled") continue;

      const totals = getPurchaseTotals(order);
      owed += totals.remaining;

      if (order.status === "ordered" || order.status === "partial") {
        awaiting += 1;
        if (daysLate(order, today) > 0) late += 1;
      }
      if (
        order.receivedDate &&
        new Date(order.receivedDate) >= monthStart
      ) {
        receivedThisMonth += totals.totalTTC;
      }
    }

    return { awaiting, late, owed, receivedThisMonth };
  }, [orders, today]);

  const visible = React.useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders
      .filter((order) => {
        if (supplierFilter !== "all" && order.supplierName !== supplierFilter) {
          return false;
        }

        if (query) {
          const haystack = [
            order.reference,
            order.supplierName,
            order.invoiceNumber ?? "",
            ...order.lines.map((l) => `${l.productName} ${l.sku}`),
          ]
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(query)) return false;
        }

        if (filter === "all") return true;
        if (filter === "open") {
          return order.status === "ordered" || order.status === "partial";
        }
        if (filter === "late") return daysLate(order, today) > 0;
        if (filter === "unpaid") {
          return (
            order.status !== "cancelled" && getPurchaseTotals(order).remaining > 0
          );
        }
        return true;
      })
      .sort((a, b) => {
        const aLate = daysLate(a, today);
        const bLate = daysLate(b, today);
        if (aLate !== bLate) return bLate - aLate;
        return new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime();
      });
  }, [orders, filter, search, supplierFilter, today]);

  const confirmCancel = () => {
    if (!cancelCandidate) return;
    const result = cancelOrder(cancelCandidate.id);
    if (!result.success) {
      toast.error(result.error ?? t("Annulation impossible.", "ما قدرناش نلغيو الكوموند."));
    } else {
      toast.success(
        t(
          `Commande ${cancelCandidate.reference} annulée.`,
          `الكوموند ${cancelCandidate.reference} تلغا.`
        )
      );
    }
    setCancelCandidate(null);
  };

  const confirmDelete = () => {
    if (!deleteCandidate) return;
    const result = deleteOrder(deleteCandidate.id);
    if (!result.success) {
      toast.error(result.error ?? t("Suppression impossible.", "ما قدرناش نمسحو الكوموند."));
    } else {
      toast.success(
        t(
          `Commande ${deleteCandidate.reference} supprimée.`,
          `الكوموند ${deleteCandidate.reference} تمسح.`
        )
      );
    }
    setDeleteCandidate(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111B35] dark:text-white">
            {t("Achats", "الشريان")}
          </h1>
          <p className="mt-1 text-base text-slate-600 dark:text-slate-400">
            {t(
              "Ce que vous avez commandé aux fournisseurs, ce qui est arrivé et ce qu'il reste à payer.",
              "شنو كوماندّيتي عند الفورنيسورات، شنو وصل منو، وشحال باقي خاصك تخلّص."
            )}
          </p>
        </div>

        <Button
          onClick={() => setNewOpen(true)}
          className="h-11 shrink-0 gap-2 rounded-xl bg-[#155DFC] text-base font-semibold text-white hover:bg-[#1150DC]"
        >
          <Plus className="h-4 w-4" />
          {t("Nouvelle commande", "كوموند جديد")}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={Truck}
          label={t("Livraisons attendues", "سلعة كنتسناوها")}
          value={String(stats.awaiting)}
          hint={t("Commandes pas encore complètes", "كوموندات باقي ما كملوش")}
          tone="blue"
        />
        <KpiCard
          icon={AlertTriangle}
          label={t("En retard", "متأخرين")}
          value={String(stats.late)}
          hint={t("La date annoncée est passée", "التاريخ اللي قالو ليك دوز")}
          tone={stats.late > 0 ? "rose" : "slate"}
        />
        <KpiCard
          icon={Wallet}
          label={t("Reste à payer", "باقي خاصنا نخلّصو")}
          value={formatCurrency(stats.owed, { showDecimals: false })}
          hint={t("Dû aux fournisseurs", "اللي كنسالو للفورنيسورات")}
          tone={stats.owed > 0 ? "amber" : "slate"}
        />
        <KpiCard
          icon={PackageCheck}
          label={t("Reçu ce mois-ci", "اللي وصل هاد الشهر")}
          value={formatCurrency(stats.receivedThisMonth, { showDecimals: false })}
          hint={t("Marchandise entrée en stock", "سلعة دخلات للستوك")}
          tone="emerald"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E8EEF5] bg-white p-4 shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t(
            "Chercher une commande, un fournisseur, un article...",
            "قلّب على كوموند، فورنيسور ولا سلعة…"
          )}
          className="h-11 min-w-[240px] flex-1 basis-64 md:max-w-md"
        />

        <Select value={supplierFilter} onValueChange={setSupplierFilter}>
          <SelectTrigger className="h-11 w-full sm:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">
              {t("Tous les fournisseurs", "كل الفورنيسورات")}
            </SelectItem>
            {suppliers.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => setFilter(entry.id)}
            className={cn(
              "h-10 rounded-xl border px-4 text-sm font-semibold transition-colors",
              filter === entry.id
                ? "border-[#155DFC] bg-[#155DFC] text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-[#1A2E54] dark:bg-[#0B1528]"
            )}
          >
            {t(entry.fr, entry.darija)}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center dark:border-[#1A2E54] dark:bg-[#0B1528]">
          <ShoppingBag className="mx-auto h-9 w-9 text-slate-300" />
          <p className="mt-3 text-base font-semibold text-slate-700 dark:text-slate-200">
            {t("Aucune commande ici", "ما كاين حتى كوموند هنا")}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {t(
              "Changez le filtre, ou créez une commande fournisseur.",
              "بدّل الفيلتر، ولا دير كوموند جديد عند شي فورنيسور."
            )}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              late={daysLate(order, today)}
              onView={() => setDetailOrder(order)}
              onReceive={() => setReceiveOrder(order)}
              onPay={() => setPayOrder(order)}
              onEdit={() => setEditOrder(order)}
              onCancel={() => setCancelCandidate(order)}
              onDelete={() => setDeleteCandidate(order)}
            />
          ))}
        </div>
      )}

      <PurchaseDetailDrawer
        order={detailOrder}
        late={detailOrder ? daysLate(detailOrder, today) : 0}
        open={detailOrder !== null}
        onOpenChange={(open) => {
          if (!open) setDetailOrder(null);
        }}
        onReceive={(o) => {
          setDetailOrder(null);
          setReceiveOrder(o);
        }}
        onPay={(o) => {
          setDetailOrder(null);
          setPayOrder(o);
        }}
        onEdit={(o) => {
          setDetailOrder(null);
          setEditOrder(o);
        }}
        onCancel={(o) => {
          setDetailOrder(null);
          setCancelCandidate(o);
        }}
        onDelete={(o) => {
          setDetailOrder(null);
          setDeleteCandidate(o);
        }}
      />

      <NewOrderDialog
        open={newOpen || editOrder !== null}
        order={editOrder}
        onOpenChange={(open) => {
          if (!open) {
            setNewOpen(false);
            setEditOrder(null);
          }
        }}
      />

      <ReceiveDeliveryDialog
        order={receiveOrder}
        open={receiveOrder !== null}
        onOpenChange={(open) => !open && setReceiveOrder(null)}
      />

      <PaymentDialog
        order={payOrder}
        open={payOrder !== null}
        onOpenChange={(open) => !open && setPayOrder(null)}
      />

      <AlertDialog
        open={cancelCandidate !== null}
        onOpenChange={(open) => !open && setCancelCandidate(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t(
                `Annuler la commande ${cancelCandidate?.reference} ?`,
                `واش نلغيو الكوموند ${cancelCandidate?.reference}؟`
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                "La commande restera dans l'historique, marquée annulée. Le stock n'est pas touché.",
                "الكوموند غادي يبقى ف التاريخ مكتوب عليه “تلغا”. الستوك ما غاديش يتبدّل."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Retour", "رجع")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmCancel}
              className="bg-rose-600 hover:bg-rose-700"
            >
              {t("Annuler la commande", "إيه، لغيه")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={deleteCandidate !== null}
        onOpenChange={(open) => !open && setDeleteCandidate(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t(
                `Supprimer la commande ${deleteCandidate?.reference} ?`,
                `واش نمسحو الكوموند ${deleteCandidate?.reference}؟`
              )}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                "Cette commande sera retirée définitivement de la liste.",
                "هاد الكوموند غادي يتمسح نهائيا من الليستة."
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Annuler", "لغي")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-rose-600 hover:bg-rose-700"
            >
              {t("Supprimer", "مسح")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: typeof Truck;
  label: string;
  value: string;
  hint: string;
  tone: "blue" | "rose" | "amber" | "emerald" | "slate";
}) {
  const tones = {
    blue: "bg-blue-50 text-blue-700",
    rose: "bg-rose-50 text-rose-700",
    amber: "bg-amber-50 text-amber-700",
    emerald: "bg-emerald-50 text-emerald-700",
    slate: "bg-slate-100 text-slate-600",
  } as const;

  return (
    <div className="rounded-2xl border border-[#E8EEF5] bg-white p-4 shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
      <div className="flex items-start justify-between gap-2">
        <p className="min-h-10 text-sm font-medium text-slate-600 dark:text-slate-400">
          {label}
        </p>
        <span className={cn("rounded-xl p-2", tones[tone])}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-1 text-3xl font-extrabold tabular-nums text-[#111B35] dark:text-white">
        {value}
      </p>
      <p className="mt-1 text-sm text-slate-500">{hint}</p>
    </div>
  );
}
