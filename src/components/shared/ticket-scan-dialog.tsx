"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ScanLine,
  Wrench,
  Receipt,
  Package,
  SearchX,
  Camera,
  PackagePlus,
  ArrowRight,
  CornerDownLeft,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { CameraScannerDialog } from "@/components/shared/camera-scanner-dialog";
import { Button } from "@/components/ui/button";
import { useRepairsStore } from "@/stores/repairs-store";
import { usePosStore } from "@/stores/pos-store";
import { useProductsStore } from "@/stores/products-store";
import { REPAIR_STATUS_CONFIG } from "@/types/repairs";
import { formatCurrency } from "@/lib/formatters";
import { getStockLevel } from "@/lib/stock-display";
import { cn } from "@/lib/utils";

type Hit =
  | { kind: "repair"; href: string; title: string; subtitle: string; status: string; extra: string }
  | { kind: "sale"; href: string; title: string; subtitle: string; status: string; extra: string }
  | { kind: "product"; href: string; title: string; subtitle: string; status: string; extra: string };

const KIND_META = {
  repair: { icon: Wrench, label: "Dossier de réparation", tone: "bg-indigo-100 text-indigo-700" },
  sale: { icon: Receipt, label: "Ticket de caisse", tone: "bg-emerald-100 text-emerald-700" },
  product: { icon: Package, label: "Article du stock", tone: "bg-blue-100 text-blue-700" },
} as const;

/**
 * The counter scanner.
 *
 * A customer comes back with a paper ticket; the shop assistant scans the
 * barcode on it and the matching repair file, sale receipt or product opens.
 * A USB barcode reader behaves like a keyboard and ends with Enter, so the
 * input stays focused and submits on Enter — no mouse needed.
 */
export function TicketScanDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        {/* Remounted on every opening, so the previous scan never lingers. */}
        {open && <ScanPanel onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function ScanPanel({ onDone }: { onDone: () => void }) {
  const router = useRouter();
  const repairs = useRepairsStore((s) => s.repairs);
  const sales = usePosStore((s) => s.sales);
  const products = useProductsStore((s) => s.products);

  const [code, setCode] = React.useState("");
  const [submitted, setSubmitted] = React.useState("");
  const [cameraOpen, setCameraOpen] = React.useState(false);

  // Focus on mount via a ref callback — the panel only exists while open.
  const focusOnMount = React.useCallback((node: HTMLInputElement | null) => {
    node?.focus();
  }, []);

  const hits = React.useMemo<Hit[]>(() => {
    const q = submitted.trim().toLowerCase();
    if (!q) return [];

    const found: Hit[] = [];

    for (const r of repairs) {
      if (
        r.repairNumber.toLowerCase() === q ||
        r.id.toLowerCase() === q ||
        r.device.imei?.toLowerCase() === q ||
        r.device.serialNumber?.toLowerCase() === q ||
        r.customer.phone.replace(/\s/g, "") === q.replace(/\s/g, "")
      ) {
        found.push({
          kind: "repair",
          href: `/repairs/${r.id}`,
          title: `${r.device.brand} ${r.device.model}`,
          subtitle: `${r.repairNumber} · ${r.customer.name}`,
          status: REPAIR_STATUS_CONFIG[r.status].label,
          extra:
            r.remainingBalance > 0
              ? `Reste à payer ${formatCurrency(r.remainingBalance)}`
              : "Entièrement réglé",
        });
      }
    }

    for (const sale of sales) {
      if (sale.receiptNumber.toLowerCase() === q || sale.id.toLowerCase() === q) {
        found.push({
          kind: "sale",
          href: `/sales/${sale.id}`,
          title: `${sale.totalQuantity} article${sale.totalQuantity > 1 ? "s" : ""} · ${formatCurrency(sale.totalTTC)}`,
          subtitle: `${sale.receiptNumber} · ${sale.customer.name}`,
          status: sale.status === "completed" ? "Vente finalisée" : sale.status,
          extra: sale.payment.methodLabel,
        });
      }
    }

    for (const p of products) {
      if (
        p.barcode.toLowerCase() === q ||
        p.sku.toLowerCase() === q ||
        p.internalReference.toLowerCase() === q
      ) {
        found.push({
          kind: "product",
          href: `/products/${p.id}`,
          title: p.name,
          subtitle: `${p.sku} · ${p.brand}`,
          status: getStockLevel(p).label,
          extra: `${p.quantity} en stock · ${formatCurrency(p.salePrice)}`,
        });
      }
    }

    return found;
  }, [submitted, repairs, sales, products]);

  // A single exact match is the normal case — go straight there.
  React.useEffect(() => {
    if (submitted && hits.length === 1) {
      const target = hits[0].href;
      const t = setTimeout(() => {
        onDone();
        router.push(target);
      }, 450);
      return () => clearTimeout(t);
    }
  }, [submitted, hits, router, onDone]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(code);
  };

  return (
    <>
      <DialogHeader>
          <DialogTitle className="flex items-center gap-2.5 text-lg font-bold">
            <ScanLine className="h-6 w-6 text-[#155DFC]" />
            Scanner un ticket ou un article
          </DialogTitle>
          <DialogDescription className="text-sm">
            Passez la douchette sur le code-barres du bon de dépôt, du ticket de caisse
            ou de l&apos;étiquette produit. Vous pouvez aussi taper le numéro à la main.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative">
            <ScanLine className="pointer-events-none absolute left-4 top-1/2 h-6 w-6 -translate-y-1/2 text-slate-400" />
            <Input
              ref={focusOnMount}
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setSubmitted("");
              }}
              placeholder="OR-4588, TCK-2025-0142, IMEI, code-barres…"
              autoComplete="off"
              className="h-16 rounded-xl border-2 border-slate-300 pl-13 pr-4 text-lg font-semibold tracking-wide focus-visible:border-[#155DFC]"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <CornerDownLeft className="h-3.5 w-3.5" />
              La douchette valide toute seule
            </p>
            <div className="flex gap-2">
              {/* Away from the counter, the phone's camera is the scanner. */}
              <Button
                type="button"
                variant="outline"
                onClick={() => setCameraOpen(true)}
                className="h-11 gap-2 rounded-xl px-4 text-base font-semibold"
              >
                <Camera className="h-4.5 w-4.5 text-[#155DFC]" />
                Caméra
              </Button>
              <Button
                type="submit"
                disabled={!code.trim()}
                className="h-11 rounded-xl bg-[#155DFC] px-6 text-base font-semibold hover:bg-blue-700"
              >
                Rechercher
              </Button>
            </div>
          </div>
        </form>

        <CameraScannerDialog
          open={cameraOpen}
          onOpenChange={setCameraOpen}
          onScan={(scanned) => {
            setCode(scanned);
            setSubmitted(scanned);
          }}
          title="Scanner un ticket ou un article"
          description="Visez le code-barres du bon de dépôt, du ticket de caisse ou de l'étiquette."
        />

        {/* Results */}
        {submitted && (
          <div className="space-y-2.5 border-t border-slate-200 pt-4">
            {hits.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-6 text-center">
                <SearchX className="h-10 w-10 text-slate-300" />
                <p className="text-base font-semibold text-slate-700">
                  Rien ne correspond à «&nbsp;{submitted}&nbsp;»
                </p>
                <p className="max-w-sm text-sm text-slate-500">
                  Vérifiez le numéro, ou cherchez par IMEI, numéro de série ou téléphone
                  du client.
                </p>
                {/* A plain numeric code is almost always an unlisted article. */}
                {/^[0-9]{6,}$/.test(submitted.trim()) && (
                  <Button
                    type="button"
                    onClick={() => {
                      router.push(
                        `/products/new?barcode=${encodeURIComponent(submitted.trim())}`
                      );
                      onDone();
                    }}
                    className="mt-1 h-11 gap-2 rounded-xl bg-[#155DFC] text-sm font-semibold text-white hover:bg-[#1150DC]"
                  >
                    <PackagePlus className="h-4 w-4" />
                    Créer un article avec ce code
                  </Button>
                )}
              </div>
            ) : (
              hits.map((hit) => {
                const meta = KIND_META[hit.kind];
                const Icon = meta.icon;

                return (
                  <button
                    key={`${hit.kind}-${hit.href}`}
                    type="button"
                    onClick={() => {
                      onDone();
                      router.push(hit.href);
                    }}
                    className="group flex w-full items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 text-left transition-all hover:border-[#155DFC]/50 hover:shadow-md"
                  >
                    <span
                      className={cn(
                        "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
                        meta.tone
                      )}
                    >
                      <Icon className="h-6 w-6" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        {meta.label}
                      </p>
                      <p className="truncate text-base font-bold text-[#111B35]">
                        {hit.title}
                      </p>
                      <p className="truncate text-sm text-slate-500">{hit.subtitle}</p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm">
                        <span className="font-semibold text-slate-700">{hit.status}</span>
                        <span className="text-slate-300">•</span>
                        <span className="text-slate-500">{hit.extra}</span>
                      </p>
                    </div>

                    <ArrowRight className="h-5 w-5 shrink-0 text-slate-300 transition-colors group-hover:text-[#155DFC]" />
                  </button>
                );
              })
            )}
          </div>
      )}
    </>
  );
}
