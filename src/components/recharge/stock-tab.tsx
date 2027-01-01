"use client";

import * as React from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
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
} from "@/lib/recharge";
import { useRechargeStore } from "@/stores/recharge-store";
import { Num, Panel, money, percent } from "./shared";

export function StockTab() {
  const { t } = useLocale();
  const { purchases, sales, settings, addPurchases, removePurchase } = useRechargeStore();
  const stock = React.useMemo(() => computeStock(purchases, sales), [purchases, sales]);

  const [operator, setOperator] = React.useState<Operator>("iam");
  const [denom, setDenom] = React.useState(20);
  const [qty, setQty] = React.useState("");
  const [rate, setRate] = React.useState<string | null>(null);
  const [unit, setUnit] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  const isPuce = denom === PUCE;
  const rateBp = rate === null ? settings.buyRates[operator] : parseRate(rate);
  const unitC = parseMoneyC(unit);
  const n = Number(qty);
  const ready = n > 0 && (isPuce ? unitC > 0 : rateBp !== null);
  const totalC = ready ? lineTotalC(denom, n, rateBp ?? 0, unitC) : 0;
  const totalValueC = [...stock.values()].reduce((s, e) => s + e.costC, 0);

  const select = "h-9 w-full rounded-lg border border-slate-200 bg-white px-2 text-sm";
  const field = (label: string, children: React.ReactNode) => (
    <label className="space-y-1 text-xs font-semibold text-slate-600">
      <span className="block">{label}</span>
      {children}
    </label>
  );

  return (
    <div className="space-y-4">
      <Panel title={t("Nouvel achat", "شرا جديد (ولا ستوك البداية)")}>
        <form
          className="grid grid-cols-2 items-end gap-3 md:grid-cols-6"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!ready || saving) return;
            setSaving(true);
            const ok = await addPurchases([
              { operator, denom, qty: n, rateBp: isPuce ? 0 : (rateBp ?? 0), unitC: isPuce ? unitC : undefined, totalC },
            ]);
            setSaving(false);
            if (!ok) return;
            setQty("");
            toast.success(t("Achat ajouté au stock", "دخل للستوك"));
          }}
        >
          {field(
            t("Opérateur", "الأوبيراتور"),
            <select dir="ltr"
              className={select}
              value={operator}
              onChange={(e) => {
                setOperator(e.target.value as Operator);
                setDenom(20);
                setRate(null);
              }}
            >
              {OPERATORS.map((op) => (
                <option key={op} value={op}>
                  {OPERATOR_META[op].name}
                </option>
              ))}
            </select>
          )}
          {field(
            t("Carte", "الكارطة"),
            <select dir="ltr" className={select} value={denom} onChange={(e) => setDenom(Number(e.target.value))}>
              {[...DENOMINATIONS[operator], PUCE].map((d) => (
                <option key={d} value={d}>
                  {d === PUCE ? t("Puce SIM", "لابيس") : `${d} DH`}
                </option>
              ))}
            </select>
          )}
          {field(
            t("Quantité", "شحال"),
            <Input inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value.replace(/\D/g, "").slice(0, 6))} />
          )}
          {isPuce
            ? field(t("Prix unité", "ثمن الوحدة"), <Input inputMode="decimal" value={unit} onChange={(e) => setUnit(e.target.value)} />)
            : field(
                t("Remise achat %", "النسبة ديال الشرا %"),
                <Input inputMode="decimal" value={rate ?? percent(settings.buyRates[operator])} onChange={(e) => setRate(e.target.value)} />
              )}
          <div className="text-xs text-slate-500">
            {t("À payer", "غتخلص")}
            <Num className="block text-base font-extrabold text-[#111B35]">{money(totalC)}</Num>
          </div>
          <Button type="submit" disabled={!ready || saving} className="gap-1.5">
            <Plus className="h-4 w-4" />
            {t("Ajouter", "زيد")}
          </Button>
        </form>
      </Panel>

      <Panel
        title={t("Stock actuel", "الستوك دابا")}
        action={
          <span className="text-xs text-slate-500">
            {t("Valeur au prix d'achat", "القيمة بثمن الشرا")} <Num className="font-bold text-[#111B35]">{money(totalValueC)}</Num>
          </span>
        }
      >
        <div className="grid gap-3 md:grid-cols-3">
          {OPERATORS.map((op) => (
            <div key={op} className="rounded-xl border border-slate-100">
              <h3 dir="ltr" className="rounded-t-xl px-3 py-1.5 text-xs font-extrabold" style={{ color: OPERATOR_META[op].color, background: OPERATOR_META[op].soft }}>
                {OPERATOR_META[op].name}
              </h3>
              <ul className="divide-y divide-slate-50 text-sm">
                {[...DENOMINATIONS[op], PUCE].map((d) => {
                  const entry = stock.get(lineKey(op, d));
                  return (
                    <li key={d} className="flex justify-between px-3 py-1">
                      <span>{d === PUCE ? t("Puce SIM", "لابيس") : <Num>{d} DH</Num>}</span>
                      <Num className={entry?.qty ? "font-bold" : "text-slate-300"}>{entry?.qty ?? 0}</Num>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </Panel>

      {purchases.length > 0 && (
        <Panel title={t("Derniers achats", "آخر الشرا")}>
          <ul className="divide-y divide-slate-100 text-sm">
            {[...purchases].reverse().slice(0, 20).map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3 py-1.5">
                <Num className="text-xs text-slate-400">{new Date(p.at).toLocaleDateString("fr-FR")}</Num>
                <span className="flex-1">
                  <Num>
                    {OPERATOR_META[p.operator].name} · {p.denom === PUCE ? "SIM" : `${p.denom} DH`} × {p.qty}
                    {p.denom !== PUCE && ` · −${percent(p.rateBp)}%`}
                  </Num>
                </span>
                <Num className="font-semibold">{money(p.totalC)}</Num>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t("Supprimer", "مسح")}
                  onClick={() => {
                    if (!window.confirm(t("Supprimer cet achat ?", "تمسح هاد الشرا؟"))) return;
                    void removePurchase(p.id);
                  }}
                >
                  <Trash2 className="h-4 w-4 text-rose-500" />
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
