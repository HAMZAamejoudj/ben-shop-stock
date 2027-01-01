"use client";

import * as React from "react";
import { toast } from "sonner";
import { Check, PackagePlus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/lib/i18n";
import {
  DENOMINATIONS,
  OPERATORS,
  OPERATOR_META,
  PUCE,
  computeStock,
  lineKey,
  lineTotalC,
  parseMoneyC,
  parseRate,
  type Operator,
  type RechargeLine,
  type RechargeSale,
} from "@/lib/recharge";
import { useRechargeStore } from "@/stores/recharge-store";
import { useUIStore } from "@/stores/ui-store";
import { Num, Panel, money, percent } from "./shared";
import { TicketDialog } from "./ticket-dialog";

const onlyDigits = (v: string) => v.replace(/\D/g, "").slice(0, 5);

/**
 * صوت قصير كينبه البايع ملي يكتب كمية كثر من اللي كاينة ف الستوك.
 * كيتخدم بـ Web Audio API باش يكون فوري بلا ملفات صوتية خارجية.
 */
function playStockLimitSound() {
  if (typeof window === "undefined") return;
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;

    const beep = (start: number, freq: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.18, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration);
    };

    beep(now, 380, 0.11);
    beep(now + 0.13, 240, 0.16);
    setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 400);
  } catch {
    // المتصفح منع الصوت: التنبيه المكتوب كافي.
  }
}

export function SaleTab({ onAddStock }: { onAddStock: () => void }) {
  const { t } = useLocale();
  const { clients, purchases, sales, settings, recordSale, saveClient } = useRechargeStore();
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed);
  const stock = React.useMemo(() => computeStock(purchases, sales), [purchases, sales]);

  const [clientId, setClientId] = React.useState("");
  const [qty, setQty] = React.useState<Record<string, string>>({});
  /** النسب اللي تبدلات غير ف هاد البيعة */
  const [rateText, setRateText] = React.useState<Partial<Record<Operator, string>>>({});
  const [puce, setPuce] = React.useState<Partial<Record<Operator, string>>>({});
  const [received, setReceived] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [ticket, setTicket] = React.useState<RechargeSale | null>(null);
  const [blockedKey, setBlockedKey] = React.useState<string | null>(null);
  const blockedTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (blockedTimerRef.current) clearTimeout(blockedTimerRef.current);
    };
  }, []);

  const handleQtyChange = (key: string, rawValue: string, available: number, label: string) => {
    const raw = onlyDigits(rawValue);
    if (raw === "") {
      setQty((q) => ({ ...q, [key]: "" }));
      return;
    }
    const next = Number(raw);
    if (next > available) {
      playStockLimitSound();
      setBlockedKey(key);
      if (blockedTimerRef.current) clearTimeout(blockedTimerRef.current);
      blockedTimerRef.current = setTimeout(() => setBlockedKey(null), 650);
      toast.error(
        t(
          `${label} : stock insuffisant (${available} dispo)`,
          `${label} : كاين غير ${available} ف الستوك`
        ),
        { id: "recharge-stock-limit" }
      );
      return;
    }
    setQty((q) => ({ ...q, [key]: raw }));
  };

  const client = clients.find((c) => c.id === clientId);
  const baseRates = client?.rates ?? settings.sellRates;
  const rateOf = (op: Operator) => {
    const text = rateText[op];
    return text === undefined ? baseRates[op] : parseRate(text);
  };

  const lines: RechargeLine[] = [];
  let problem: string | null = null;
  for (const operator of OPERATORS) {
    for (const denom of [...DENOMINATIONS[operator], PUCE]) {
      const n = Number(qty[lineKey(operator, denom)] || 0);
      if (!n) continue;
      const rateBp = denom === PUCE ? 0 : rateOf(operator);
      const unitC = denom === PUCE ? parseMoneyC(puce[operator] ?? "") : undefined;
      if (rateBp === null) problem = t("Vérifiez le taux", "شوف النسبة");
      else if (denom === PUCE && !unitC) problem = t("Prix de la puce ?", "شحال ثمن لابيس؟");
      if (n > (stock.get(lineKey(operator, denom))?.qty ?? 0)) {
        problem = t("Quantité supérieure au stock", "الكمية كثر من الستوك");
      }
      lines.push({
        operator,
        denom,
        qty: n,
        rateBp: rateBp ?? 0,
        unitC,
        totalC: lineTotalC(denom, n, rateBp ?? 0, unitC),
      });
    }
  }

  const totalC = lines.reduce((sum, l) => sum + l.totalC, 0);
  const receivedC = parseMoneyC(received);
  const short = receivedC < totalC;

  const reset = () => {
    setQty({});
    setRateText({});
    setPuce({});
    setReceived("");
  };

  const save = async () => {
    setSaving(true);
    const sale = await recordSale({
      clientId: client?.id ?? null,
      clientName: client?.name ?? t("Client de passage", "كليان عابر"),
      lines,
      receivedC,
    });
    setSaving(false);
    if (!sale) return;
    toast.success(t("Vente enregistrée", "تسجلات البيعة"));
    reset();
    setTicket(sale);
  };

  const ratesChanged =
    client && OPERATORS.some((op) => rateOf(op) !== null && rateOf(op) !== client.rates[op]);

  return (
    <div className="space-y-4 md:pb-32">
      <Panel>
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-56 flex-1 space-y-1">
            <span className="text-xs font-semibold text-slate-600">{t("Client", "الكليان")}</span>
            <select
              value={clientId}
              onChange={(e) => {
                setClientId(e.target.value);
                setRateText({});
              }}
              className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"
            >
              <option value="">{t("Client de passage", "كليان عابر")}</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          {ratesChanged && (
            <Button
              variant="outline"
              className="h-11"
              onClick={async () => {
                const rates = { ...client.rates };
                for (const op of OPERATORS) rates[op] = rateOf(op) ?? rates[op];
                if (!(await saveClient({ ...client, rates }))) return;
                setRateText({});
                toast.success(t("Taux enregistrés", "تسجلو النسب ديال الكليان"));
              }}
            >
              {t("Garder ces taux pour ce client", "خلي هاد النسب لهاد الكليان")}
            </Button>
          )}
        </div>
      </Panel>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
        <p className="text-sm text-amber-900">
          {[...stock.values()].some((e) => e.qty > 0)
            ? t("Nouvelle livraison ? Ajoutez-la au stock.", "جاتك سلعة جديدة؟ زيدها للستوك.")
            : t(
                "Votre stock est vide : ajoutez vos cartes avant de vendre.",
                "الستوك خاوي: دخّل الكارطات اللي عندك قبل ما تبيع."
              )}
        </p>
        <Button className="h-10 gap-2" onClick={onAddStock}>
          <PackagePlus className="h-4 w-4" />
          {t("Remplir le stock", "عمّر الستوك")}
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {OPERATORS.map((op) => {
          const meta = OPERATOR_META[op];
          const subtotal = lines.filter((l) => l.operator === op).reduce((s, l) => s + l.totalC, 0);
          return (
            <section key={op} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
              <header
                className="flex items-center justify-between gap-2 border-b-2 px-3 py-2.5"
                style={{ borderColor: meta.color, background: meta.soft }}
              >
                <h2 dir="ltr" className="text-sm font-extrabold" style={{ color: meta.color }}>
                  {meta.name}
                </h2>
                <label dir="ltr" className="flex items-center gap-1 text-xs font-semibold text-slate-600">
                  −
                  <Input
                    inputMode="decimal"
                    aria-label={`${t("Taux", "النسبة")} ${meta.name}`}
                    value={rateText[op] ?? percent(baseRates[op])}
                    onChange={(e) => setRateText((r) => ({ ...r, [op]: e.target.value }))}
                    className="h-8 w-16 text-center"
                  />
                  %
                </label>
              </header>
              <table className="w-full text-sm">
                <thead className="text-[11px] text-slate-500">
                  <tr>
                    <th className="px-3 py-1.5 text-start">{t("Carte", "الكارطة")}</th>
                    <th className="px-1 py-1.5">{t("Stock", "الستوك")}</th>
                    <th className="px-1 py-1.5">{t("Qté", "شحال")}</th>
                    <th className="px-3 py-1.5 text-end">{t("Montant", "المبلغ")}</th>
                  </tr>
                </thead>
                <tbody>
                  {[...DENOMINATIONS[op], PUCE].map((denom) => {
                    const key = lineKey(op, denom);
                    const available = stock.get(key)?.qty ?? 0;
                    const line = lines.find((l) => l.operator === op && l.denom === denom);
                    return (
                      <tr key={denom} className="border-t border-slate-100">
                        <td className="px-3 py-1 font-semibold">
                          {denom === PUCE ? t("Puce SIM", "لابيس") : <Num>{denom} DH</Num>}
                          {denom === PUCE && (
                            <Input
                              inputMode="decimal"
                              placeholder={t("prix", "الثمن")}
                              value={puce[op] ?? ""}
                              onChange={(e) => setPuce((p) => ({ ...p, [op]: e.target.value }))}
                              className="mt-1 h-7 w-20 text-xs"
                            />
                          )}
                        </td>
                        <td className="px-1 py-1 text-center text-slate-400">
                          <Num>{available}</Num>
                        </td>
                        <td className="px-1 py-1 text-center">
                          <Input
                            inputMode="numeric"
                            aria-label={`${meta.name} ${denom || "SIM"}`}
                            disabled={available <= 0}
                            value={qty[key] ?? ""}
                            onChange={(e) =>
                              handleQtyChange(
                                key,
                                e.target.value,
                                available,
                                `${meta.name} ${denom === PUCE ? t("Puce", "لابيس") : `${denom} DH`}`
                              )
                            }
                            className={`mx-auto h-9 w-20 text-center font-bold transition-colors ${
                              blockedKey === key || (line && line.qty > available)
                                ? "border-rose-500 bg-rose-50 text-rose-700 ring-2 ring-rose-300"
                                : ""
                            }`}
                          />
                        </td>
                        <td className="px-3 py-1 text-end">
                          {line ? <Num className="font-semibold">{money(line.totalC)}</Num> : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <footer className="flex justify-between border-t border-slate-200 px-3 py-2 text-sm font-bold">
                <span>{t("Sous-total", "المجموع")}</span>
                <Num>{money(subtotal)}</Num>
              </footer>
            </section>
          );
        })}
      </div>

      {/* الخلاص: مثبت لتحت ف الشاشات الكبار باش المجموع يبقى باين */}
      <div
        className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-lg md:fixed md:bottom-3 md:right-3 md:z-20 ${
          sidebarCollapsed ? "md:left-[5.75rem]" : "md:left-[16.75rem]"
        }`}
      >
        <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
          <div>
            <p className="text-xs text-slate-500">{t("Total à payer", "المجموع اللي يخلص")}</p>
            <Num className="text-2xl font-extrabold text-[#111B35]">{money(totalC)}</Num>
          </div>
          <label className="space-y-1">
            <span className="block text-xs text-slate-500">{t("Reçu", "شحال عطاك")}</span>
            <div className="flex gap-1.5">
              <Input
                inputMode="decimal"
                value={received}
                onChange={(e) => setReceived(e.target.value)}
                className="h-11 w-36 text-lg font-bold"
              />
              <Button
                variant="outline"
                className="h-11"
                disabled={!totalC}
                onClick={() => setReceived(String(totalC / 100))}
              >
                {t("Exact", "قدّ قدّ")}
              </Button>
            </div>
          </label>
          <div>
            <p className="text-xs text-slate-500">
              {short && receivedC ? t("Manque", "ناقص") : t("À rendre", "شحال ترد ليه")}
            </p>
            <Num className={`text-2xl font-extrabold ${short && receivedC ? "text-rose-600" : "text-emerald-600"}`}>
              {money(receivedC ? Math.abs(receivedC - totalC) : 0)}
            </Num>
          </div>
          <div className="ms-auto flex items-center gap-2">
            {problem && <span className="text-xs font-semibold text-rose-600">{problem}</span>}
            <Button variant="outline" className="h-11 gap-2" onClick={reset}>
              <RotateCcw className="h-4 w-4" />
              {t("Vider", "خوي")}
            </Button>
            <Button className="h-11 gap-2 px-6" disabled={saving || !lines.length || !!problem || short} onClick={() => void save()}>
              <Check className="h-4 w-4" />
              {t("Valider et imprimer", "سجّل وطبع")}
            </Button>
          </div>
        </div>
      </div>

      <TicketDialog sale={ticket} onClose={() => setTicket(null)} />
    </div>
  );
}
