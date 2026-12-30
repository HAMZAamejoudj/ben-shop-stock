"use client";

import * as React from "react";
import {
  ShoppingBag,
  Plus,
  Truck,
  Clock,
  Wallet,
  PackageCheck,
  AlertTriangle,
  Ban,
  FileText,
  ChevronLeft,
  Banknote,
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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { usePurchasesStore } from "@/stores/purchases-store";
import { getPurchaseTotals } from "@/lib/purchase-totals";
import {
  PURCHASE_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  type PurchaseOrder,
  type PurchaseStatus,
  type PurchasePayment,
} from "@/types/purchases";
import { NewOrderDialog } from "./new-order-dialog";
import { ReceiveDeliveryDialog } from "./receive-delivery-dialog";

const STATUS_STYLE: Record<
  PurchaseStatus,
  { chip: string; accent: string; icon: typeof Clock }
> = {
  draft: {
    chip: "bg-slate-100 text-slate-700 border-slate-300",
    accent: "bg-slate-400",
    icon: FileText,
  },
  ordered: {
    chip: "bg-blue-100 text-blue-800 border-blue-300",
    accent: "bg-blue-500",
    icon: Clock,
  },
  partial: {
    chip: "bg-amber-100 text-amber-800 border-amber-300",
    accent: "bg-amber-500",
    icon: AlertTriangle,
  },
  received: {
    chip: "bg-emerald-100 text-emerald-800 border-emerald-300",
    accent: "bg-emerald-500",
    icon: PackageCheck,
  },
  cancelled: {
    chip: "bg-rose-100 text-rose-800 border-rose-300",
    accent: "bg-rose-400",
    icon: Ban,
  },
};

type Filter = "open" | "late" | "unpaid" | "all";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "open", label: "كنتسناو السلعة" },
  { id: "late", label: "متأخرين" },
  { id: "unpaid", label: "باقي خاصنا نخلّصو" },
  { id: "all", label: "كل الكوموندات" },
];

function formatDate(iso?: string): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("ar-MA-u-nu-latn", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** Whole days late, counted from the promised date. */
function daysLate(order: PurchaseOrder, todayISO: string): number {
  if (!order.expectedDate) return 0;
  if (order.status === "received" || order.status === "cancelled") return 0;

  const expected = new Date(order.expectedDate).getTime();
  const today = new Date(todayISO).getTime();
  const diff = Math.floor((today - expected) / 86400000);
  return diff > 0 ? diff : 0;
}

export function PurchasesView() {
  const orders = usePurchasesStore((s) => s.orders);
  const cancelOrder = usePurchasesStore((s) => s.cancelOrder);

  // Read once, so the component stays pure across re-renders.
  const [today] = React.useState(() => new Date().toISOString());

  const [filter, setFilter] = React.useState<Filter>("open");
  const [search, setSearch] = React.useState("");
  const [supplierFilter, setSupplierFilter] = React.useState("all");

  const [newOpen, setNewOpen] = React.useState(false);
  const [receiveOrder, setReceiveOrder] = React.useState<PurchaseOrder | null>(null);
  const [payOrder, setPayOrder] = React.useState<PurchaseOrder | null>(null);
  const [cancelCandidate, setCancelCandidate] = React.useState<PurchaseOrder | null>(null);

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
        // Late first, then what is still coming, then by date.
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
      toast.error(result.error ?? "ما قدرناش نلغيو الكوموند.");
    } else {
      toast.success(`الكوموند ${cancelCandidate.reference} تلغا.`);
    }
    setCancelCandidate(null);
  };

  return (
    <div className="space-y-6">
      {/* العنوان */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111B35] dark:text-white">
            الشريان
          </h1>
          <p className="mt-1 text-base text-slate-600 dark:text-slate-400">
            شنو كوماندّيتي عند الفورنيسورات، شنو وصل منو، وشحال باقي خاصك
            تخلّص.
          </p>
        </div>

        <Button
          onClick={() => setNewOpen(true)}
          className="h-11 shrink-0 gap-2 rounded-xl bg-[#155DFC] text-base font-semibold text-white hover:bg-[#1150DC]"
        >
          <Plus className="h-4 w-4" />
          كوموند جديد
        </Button>
      </div>

      {/* الأرقام */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={Truck}
          label="سلعة كنتسناوها"
          value={String(stats.awaiting)}
          hint="كوموندات باقي ما كملوش"
          tone="blue"
        />
        <KpiCard
          icon={AlertTriangle}
          label="متأخرين"
          value={String(stats.late)}
          hint="التاريخ اللي قالو ليك دوز"
          tone={stats.late > 0 ? "rose" : "slate"}
        />
        <KpiCard
          icon={Wallet}
          label="باقي خاصنا نخلّصو"
          value={formatCurrency(stats.owed, { showDecimals: false })}
          hint="اللي كنسالو للفورنيسورات"
          tone={stats.owed > 0 ? "amber" : "slate"}
        />
        <KpiCard
          icon={PackageCheck}
          label="اللي وصل هاد الشهر"
          value={formatCurrency(stats.receivedThisMonth, { showDecimals: false })}
          hint="سلعة دخلات للستوك"
          tone="emerald"
        />
      </div>

      {/* الفيلتر */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E8EEF5] bg-white p-4 shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="قلّب على كوموند، فورنيسور ولا سلعة…"
          className="h-11 min-w-[240px] flex-1 basis-64 md:max-w-md"
        />

        <Select value={supplierFilter} onValueChange={setSupplierFilter}>
          <SelectTrigger className="h-11 w-full sm:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">كل الفورنيسورات</SelectItem>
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
            {entry.label}
          </button>
        ))}
      </div>

      {/* الكوموندات */}
      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center dark:border-[#1A2E54] dark:bg-[#0B1528]">
          <ShoppingBag className="mx-auto h-9 w-9 text-slate-300" />
          <p className="mt-3 text-base font-semibold text-slate-700 dark:text-slate-200">
            ما كاين حتى كوموند هنا
          </p>
          <p className="mt-1 text-sm text-slate-500">
            بدّل الفيلتر، ولا دير كوموند جديد عند شي فورنيسور.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {visible.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              late={daysLate(order, today)}
              onReceive={() => setReceiveOrder(order)}
              onPay={() => setPayOrder(order)}
              onCancel={() => setCancelCandidate(order)}
            />
          ))}
        </div>
      )}

      <NewOrderDialog open={newOpen} onOpenChange={setNewOpen} />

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
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>
              واش نلغيو الكوموند {cancelCandidate?.reference}؟
            </AlertDialogTitle>
            <AlertDialogDescription>
              الكوموند غادي يبقى ف التاريخ مكتوب عليه &ldquo;تلغا&rdquo;.
              الستوك ما غاديش يتبدّل.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>رجع</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmCancel}
              className="bg-rose-600 hover:bg-rose-700"
            >
              إيه، لغيه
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

function OrderCard({
  order,
  late,
  onReceive,
  onPay,
  onCancel,
}: {
  order: PurchaseOrder;
  late: number;
  onReceive: () => void;
  onPay: () => void;
  onCancel: () => void;
}) {
  const totals = getPurchaseTotals(order);
  const style = STATUS_STYLE[order.status];
  const StatusIcon = style.icon;

  const canReceive =
    order.status === "ordered" || order.status === "partial";
  const canPay = order.status !== "cancelled" && totals.remaining > 0;
  const canCancel = totals.quantityReceived === 0 && order.status !== "cancelled";

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
      <span className={cn("absolute inset-y-0 start-0 w-1.5", style.accent)} />

      <div className="p-4 ps-6 sm:p-5 sm:ps-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 dir="auto" className="text-lg font-bold text-[#111B35] dark:text-white">
                {order.supplierName}
              </h2>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 text-xs font-bold",
                  style.chip
                )}
              >
                <StatusIcon className="h-3.5 w-3.5" />
                {PURCHASE_STATUS_LABEL[order.status]}
              </span>
              {late > 0 && (
                <span className="rounded-lg bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">
                  متأخر بـ <span className="tabular-nums">{late}</span>{" "}
                  {late > 1 ? "أيام" : "يوم"}
                </span>
              )}
            </div>

            <p className="mt-1 flex flex-wrap items-center gap-x-2 font-mono text-sm text-slate-500">
              <span dir="ltr">{order.reference}</span>
              {order.invoiceNumber && (
                <span className="font-sans">
                  · الفاكتورة <span dir="ltr">{order.invoiceNumber}</span>
                </span>
              )}
            </p>
          </div>

          <div className="text-end">
            <p className="text-2xl font-extrabold tabular-nums whitespace-nowrap text-[#111B35] dark:text-white">
              {formatCurrency(totals.totalTTC, { showDecimals: false })}
            </p>
            <p className="text-sm text-slate-500">بالضريبة</p>
          </div>
        </div>

        {/* شحال وصل */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              وصلو <span className="tabular-nums">{totals.quantityReceived}</span>{" "}
              من <span className="tabular-nums">{totals.quantityOrdered}</span>{" "}
              {totals.quantityOrdered > 1 ? "حوايج" : "حاجة"}
            </span>
            <span className="tabular-nums text-slate-500">
              {totals.receivedPercent} %
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                totals.receivedPercent >= 100 ? "bg-emerald-500" : "bg-blue-500"
              )}
              style={{ width: `${Math.min(100, totals.receivedPercent)}%` }}
            />
          </div>
        </div>

        {/* التفاصيل */}
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-100 pt-4 text-sm lg:grid-cols-4 dark:border-slate-800">
          <div>
            <dt className="text-slate-500">كوماندّيتيه نهار</dt>
            <dd className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">
              {formatDate(order.orderDate)}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">
              {order.receivedDate ? "وصل نهار" : "غادي يوصل نهار"}
            </dt>
            <dd className="mt-0.5 font-semibold text-slate-800 dark:text-slate-200">
              {formatDate(order.receivedDate ?? order.expectedDate)}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">اللي خلّصتي</dt>
            <dd className="mt-0.5 font-semibold tabular-nums text-slate-800 dark:text-slate-200">
              {formatCurrency(totals.totalPaid, { showDecimals: false })}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">باقي خاصك تخلّص</dt>
            <dd
              className={cn(
                "mt-0.5 font-bold tabular-nums",
                totals.remaining > 0 ? "text-rose-700" : "text-emerald-700"
              )}
            >
              {totals.remaining > 0
                ? formatCurrency(totals.remaining, { showDecimals: false })
                : "خلّصتي كلشي"}
            </dd>
          </div>
        </dl>

        {/* السلعة */}
        <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 dark:border-slate-800">
          {order.lines.map((line) => {
            const remaining = line.quantityOrdered - line.quantityReceived;
            return (
              <li
                key={line.id}
                className="flex flex-wrap items-center justify-between gap-2 text-sm"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                  <span dir="auto" className="truncate text-slate-700 dark:text-slate-300">
                    {line.productName}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2 text-slate-500">
                  <span className="tabular-nums whitespace-nowrap">
                    {line.quantityReceived}/{line.quantityOrdered} ×{" "}
                    {formatCurrency(line.unitCost, { showDecimals: false })}
                  </span>
                  {remaining > 0 && order.status !== "cancelled" && (
                    <span className="font-semibold whitespace-nowrap text-amber-700">
                      باقي <span className="tabular-nums">{remaining}</span>
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>

        {order.notes && (
          <p
            dir="auto"
            className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-600 dark:bg-slate-900/40 dark:text-slate-400"
          >
            {order.notes}
          </p>
        )}

        {/* الزرار */}
        <div className="mt-4 flex flex-wrap gap-2">
          {canReceive && (
            <Button
              onClick={onReceive}
              className="h-11 gap-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
            >
              <PackageCheck className="h-4 w-4" />
              السلعة وصلات
            </Button>
          )}
          {canPay && (
            <Button
              variant="outline"
              onClick={onPay}
              className="h-11 gap-2 rounded-xl"
            >
              <Banknote className="h-4 w-4" />
              سجّل خلاص
            </Button>
          )}
          {canCancel && (
            <Button
              variant="ghost"
              onClick={onCancel}
              className="h-11 gap-2 rounded-xl text-slate-500 hover:text-rose-600"
            >
              <Ban className="h-4 w-4" />
              لغي الكوموند
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function PaymentDialog({
  order,
  open,
  onOpenChange,
}: {
  order: PurchaseOrder | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl" className="sm:max-w-md">
        {open && order && (
          <PaymentBody order={order} onDone={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function PaymentBody({
  order,
  onDone,
}: {
  order: PurchaseOrder;
  onDone: () => void;
}) {
  const recordPayment = usePurchasesStore((s) => s.recordPayment);
  const setInvoiceNumber = usePurchasesStore((s) => s.setInvoiceNumber);
  const totals = getPurchaseTotals(order);

  const [amount, setAmount] = React.useState(String(totals.remaining));
  const [method, setMethod] =
    React.useState<PurchasePayment["method"]>("virement");
  const [reference, setReference] = React.useState("");
  const [invoice, setInvoice] = React.useState(order.invoiceNumber ?? "");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();

    const result = recordPayment(order.id, {
      amount: Number(amount) || 0,
      method,
      reference: reference.trim() || undefined,
    });

    if (!result.success) {
      toast.error(result.error ?? "الخلاص ما تقبلش.");
      return;
    }

    if (invoice.trim() !== (order.invoiceNumber ?? "")) {
      setInvoiceNumber(order.id, invoice);
    }

    toast.success("الخلاص تسجّل.");
    onDone();
  };

  return (
    <form onSubmit={submit}>
      <DialogHeader>
        <DialogTitle>
          خلاص — <span dir="auto">{order.supplierName}</span>
        </DialogTitle>
      </DialogHeader>

      <div className="space-y-4 py-5">
        <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-900/40">
          <div className="flex justify-between">
            <span className="text-slate-600">المجموع بالضريبة</span>
            <span className="font-semibold tabular-nums">
              {formatCurrency(totals.totalTTC)}
            </span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-slate-600">اللي خلّصتي من قبل</span>
            <span className="font-semibold tabular-nums">
              {formatCurrency(totals.totalPaid)}
            </span>
          </div>
          <div className="mt-1 flex justify-between border-t border-slate-200 pt-1 font-bold text-rose-700">
            <span>باقي خاصك تخلّص</span>
            <span className="tabular-nums">{formatCurrency(totals.remaining)}</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="pay-amount">شحال غادي تخلّص دابا (DH)</Label>
          <Input
            id="pay-amount"
            type="number"
            min={0}
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            dir="ltr"
            className="h-11 text-start text-lg font-bold tabular-nums"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="pay-method">كيفاش غادي تخلّص</Label>
          <Select
            value={method}
            onValueChange={(v) => setMethod(v as PurchasePayment["method"])}
          >
            <SelectTrigger id="pay-method" className="h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(
                Object.keys(PAYMENT_METHOD_LABEL) as PurchasePayment["method"][]
              ).map((key) => (
                <SelectItem key={key} value={key}>
                  {PAYMENT_METHOD_LABEL[key]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="pay-ref">الرقم ديال الشيك ولا الفيرمون</Label>
          <Input
            id="pay-ref"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            dir="ltr"
            className="h-11 text-start"
            placeholder="CHQ-… ، VIR-…"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="pay-invoice">رقم الفاكتورة ديال الفورنيسور</Label>
          <Input
            id="pay-invoice"
            value={invoice}
            onChange={(e) => setInvoice(e.target.value)}
            dir="ltr"
            className="h-11 text-start"
            placeholder="FA-…"
          />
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
          سجّل الخلاص
        </Button>
      </DialogFooter>
    </form>
  );
}
