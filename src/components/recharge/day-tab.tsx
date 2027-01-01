"use client";

import * as React from "react";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Printer, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/lib/i18n";
import {
  DENOMINATIONS,
  OPERATORS,
  OPERATOR_META,
  PUCE,
  computeStock,
  dayKey,
  lineKey,
  parseMoneyC,
  saleGainC,
  type RechargeSale,
} from "@/lib/recharge";
import { useRechargeStore } from "@/stores/recharge-store";
import { Num, Panel, money } from "./shared";
import { TicketDialog } from "./ticket-dialog";

const sum = <T,>(list: T[], value: (item: T) => number) => list.reduce((s, x) => s + value(x), 0);

export function DayTab() {
  const { t, isDarija } = useLocale();
  const { purchases, sales, expenses, addExpense, removeExpense, cancelSale } = useRechargeStore();
  const [day, setDay] = React.useState(() => dayKey(new Date()));
  const [ticket, setTicket] = React.useState<RechargeSale | null>(null);
  const [label, setLabel] = React.useState("");
  const [amount, setAmount] = React.useState("");

  const [year, month] = day.split("-").map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  const lead = (new Date(year, month - 1, 1).getDay() + 6) % 7; // الأسبوع كيبدا بالإثنين
  const moveMonth = (step: number) => setDay(dayKey(new Date(year, month - 1 + step, 1)));

  const daySales = sales.filter((s) => dayKey(s.at) === day);
  const dayPurchases = purchases.filter((p) => dayKey(p.at) === day);
  const dayExpenses = expenses.filter((e) => dayKey(e.at) === day);
  const opening = computeStock(purchases, sales, day);

  const clientNames = [...new Set(daySales.map((s) => s.clientName))];
  const soldLines = daySales.flatMap((s) => s.lines.map((l) => ({ ...l, client: s.clientName })));

  const soldC = sum(daySales, (s) => s.totalC);
  const gainC = sum(daySales, saleGainC);
  const spentC = sum(dayExpenses, (e) => e.amountC);
  const inMonth = (iso: string) => dayKey(iso).slice(0, 7) === day.slice(0, 7);
  const monthSales = sales.filter((s) => inMonth(s.at));
  const monthNetC =
    sum(monthSales, saleGainC) - sum(expenses.filter((e) => inMonth(e.at)), (e) => e.amountC);

  const stats = [
    { label: t("Ventes du jour", "البيع ديال النهار"), value: soldC },
    { label: t("Achats du jour", "الشرا ديال النهار"), value: sum(dayPurchases, (p) => p.totalC) },
    { label: t("Dépenses", "المصاريف"), value: spentC },
    { label: t("Gain net", "الربح الصافي"), value: gainC - spentC },
    { label: t("Gain net du mois", "الربح ديال الشهر"), value: monthNetC },
  ];

  const weekdays = isDarija
    ? ["تنين", "تلات", "لربع", "خميس", "جمعة", "سبت", "حد"]
    : ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

  return (
    <div className="space-y-4">
      <Panel
        title={<Num>{`${String(month).padStart(2, "0")} / ${year}`}</Num>}
        action={
          <div dir="ltr" className="flex gap-1">
            <Button variant="outline" size="icon" aria-label={t("Mois précédent", "الشهر اللي فات")} onClick={() => moveMonth(-1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" onClick={() => setDay(dayKey(new Date()))}>
              {t("Aujourd'hui", "اليوم")}
            </Button>
            <Button variant="outline" size="icon" aria-label={t("Mois suivant", "الشهر الجاي")} onClick={() => moveMonth(1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        }
      >
        <div className="grid grid-cols-7 gap-1 text-center">
          {weekdays.map((d) => (
            <span key={d} className="text-[10px] font-semibold text-slate-400">
              {d}
            </span>
          ))}
          {Array.from({ length: lead }, (_, i) => (
            <span key={`lead-${i}`} />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const key = `${day.slice(0, 7)}-${String(i + 1).padStart(2, "0")}`;
            const total = sum(sales.filter((s) => dayKey(s.at) === key), (s) => s.totalC);
            const active = key === day;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setDay(key)}
                aria-pressed={active}
                className={`min-h-12 rounded-lg border p-1 text-xs font-bold transition-colors ${
                  active
                    ? "border-[#155DFC] bg-[#155DFC] text-white"
                    : total
                      ? "border-emerald-200 bg-emerald-50 text-slate-800"
                      : "border-slate-100 text-slate-500 hover:bg-slate-50"
                }`}
              >
                <span className="block">{i + 1}</span>
                {total > 0 && (
                  <Num className="block text-[10px] font-medium">{Math.round(total / 100)}</Num>
                )}
              </button>
            );
          })}
        </div>
      </Panel>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {stats.map((s) => (
          <Panel key={s.label}>
            <p className="text-xs text-slate-500">{s.label}</p>
            <Num className="text-lg font-extrabold text-[#111B35]">{money(s.value)}</Num>
          </Panel>
        ))}
      </div>

      {/* الورقة ديال النهار: نفس الترتيب ديال الإكسيل */}
      <Panel title={t("Feuille du jour (quantités)", "ورقة النهار (الكمية)")}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-center text-sm">
            <thead className="text-[11px] text-slate-500">
              <tr className="border-b border-slate-200">
                <th className="px-2 py-2 text-start">{t("Produit", "السلعة")}</th>
                <th className="px-2">{t("Début", "كان")}</th>
                <th className="px-2">{t("Achat", "شرا")}</th>
                <th className="px-2">{t("Vente", "بيع")}</th>
                <th className="px-2">{t("Reste", "بقا")}</th>
                {clientNames.map((name) => (
                  <th key={name} className="border-s border-slate-100 px-2 text-slate-800">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            {OPERATORS.map((op) => {
              const rows = [...DENOMINATIONS[op], PUCE].flatMap((denom) => {
                const start = opening.get(lineKey(op, denom))?.qty ?? 0;
                const match = (l: { operator: string; denom: number }) =>
                  l.operator === op && l.denom === denom;
                const bought = sum(dayPurchases.filter(match), (p) => p.qty);
                const sold = sum(soldLines.filter(match), (l) => l.qty);
                return start || bought || sold ? [{ denom, start, bought, sold, match }] : [];
              });
              if (!rows.length) return null;
              return (
                <tbody key={op}>
                  <tr style={{ background: OPERATOR_META[op].soft }}>
                    <th colSpan={5 + clientNames.length} className="px-2 py-1 text-start text-xs" style={{ color: OPERATOR_META[op].color }}>
                      <span dir="ltr">{OPERATOR_META[op].name}</span>
                    </th>
                  </tr>
                  {rows.map(({ denom, start, bought, sold, match }) => (
                    <tr key={denom} className="border-b border-slate-100">
                      <td className="px-2 py-1 text-start font-semibold">
                        {denom === PUCE ? t("Puce SIM", "لابيس") : <Num>{denom} DH</Num>}
                      </td>
                      <td><Num>{start}</Num></td>
                      <td className="text-blue-700"><Num>{bought || "—"}</Num></td>
                      <td className="text-emerald-700"><Num>{sold || "—"}</Num></td>
                      <td className="font-bold"><Num>{start + bought - sold}</Num></td>
                      {clientNames.map((name) => (
                        <td key={name} className="border-s border-slate-100">
                          <Num>{sum(soldLines.filter((l) => match(l) && l.client === name), (l) => l.qty) || ""}</Num>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              );
            })}
          </table>
        </div>
      </Panel>

      <Panel title={t("Ventes par client", "البيعات ديال النهار")}>
        {!daySales.length ? (
          <p className="py-6 text-center text-sm text-slate-400">{t("Aucune vente ce jour.", "ما كاينة حتى بيعة ف هاد النهار.")}</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {daySales.map((sale) => (
              <li key={sale.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2 text-sm">
                <Num className="text-xs text-slate-400">{sale.ref}</Num>
                <span className="flex-1 font-semibold">{sale.clientName}</span>
                <span className="text-xs text-slate-500">
                  {t("gain", "الربح")} <Num>{money(saleGainC(sale))}</Num>
                </span>
                <Num className="font-bold">{money(sale.totalC)}</Num>
                <Button variant="ghost" size="icon" aria-label={t("Imprimer", "طبع")} onClick={() => setTicket(sale)}>
                  <Printer className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t("Annuler la vente", "لغي البيعة")}
                  onClick={async () => {
                    if (window.confirm(t(`Annuler ${sale.ref} ?`, `تلغي ${sale.ref}؟ السلعة غترجع للستوك.`))) {
                      if (!(await cancelSale(sale.id))) return;
                      toast.success(t("Vente annulée", "تلغات البيعة"));
                    }
                  }}
                >
                  <Trash2 className="h-4 w-4 text-rose-500" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title={t("Dépenses du jour", "المصاريف ديال النهار")}>
        {day === dayKey(new Date()) && (
          <form
            className="flex flex-wrap gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              const value = parseMoneyC(amount);
              if (!label.trim() || !value) return;
              if (!(await addExpense(label.trim(), value))) return;
              setLabel("");
              setAmount("");
            }}
          >
            <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t("Libellé", "على آش")} className="min-w-40 flex-1" />
            <Input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder="DH" className="w-28" />
            <Button type="submit">{t("Ajouter", "زيد")}</Button>
          </form>
        )}
        <ul className="divide-y divide-slate-100">
          {dayExpenses.map((e) => (
            <li key={e.id} className="flex items-center gap-3 py-2 text-sm">
              <span className="flex-1">{e.label}</span>
              <Num className="font-semibold">{money(e.amountC)}</Num>
              <Button variant="ghost" size="icon" aria-label={t("Supprimer", "مسح")} onClick={() => void removeExpense(e.id)}>
                <Trash2 className="h-4 w-4 text-rose-500" />
              </Button>
            </li>
          ))}
        </ul>
      </Panel>

      <TicketDialog sale={ticket} onClose={() => setTicket(null)} />
    </div>
  );
}
