"use client";

import * as React from "react";
import { toast } from "sonner";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/lib/i18n";
import { OPERATORS, OPERATOR_META, parseRate, type Rates } from "@/lib/recharge";
import { useRechargeStore } from "@/stores/recharge-store";
import { Num, Panel, money, percent } from "./shared";

type RateText = Record<(typeof OPERATORS)[number], string>;

const toText = (r: Rates): RateText => ({ iam: percent(r.iam), inwi: percent(r.inwi), orange: percent(r.orange) });

function toRates(text: RateText): Rates | null {
  const iam = parseRate(text.iam);
  const inwi = parseRate(text.inwi);
  const orange = parseRate(text.orange);
  return iam === null || inwi === null || orange === null ? null : { iam, inwi, orange };
}

function RateFields({ value, onChange }: { value: RateText; onChange: (v: RateText) => void }) {
  return (
    <>
      {OPERATORS.map((op) => (
        <label key={op} className="space-y-1 text-xs font-semibold" style={{ color: OPERATOR_META[op].color }}>
          <span dir="ltr" className="block">{OPERATOR_META[op].name} %</span>
          <Input inputMode="decimal" value={value[op]} onChange={(e) => onChange({ ...value, [op]: e.target.value })} className="w-24 text-slate-900" />
        </label>
      ))}
    </>
  );
}

export function ClientsTab() {
  const { t } = useLocale();
  const { clients, sales, settings, saveClient, removeClient, saveSettings } = useRechargeStore();

  const [editing, setEditing] = React.useState<string | undefined>();
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [rates, setRates] = React.useState<RateText>(() => toText(settings.sellRates));
  const [buy, setBuy] = React.useState<RateText>(() => toText(settings.buyRates));
  const [sell, setSell] = React.useState<RateText>(() => toText(settings.sellRates));

  const reset = () => {
    setEditing(undefined);
    setName("");
    setPhone("");
    setRates(toText(settings.sellRates));
  };

  const invalid = () => toast.error(t("Taux invalide (0 à 50)", "النسبة ما صحيحاش (من 0 حتى 50)"));

  return (
    <div className="space-y-4">
      <Panel title={t("Taux habituels", "النسب العادية")}>
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const buyRates = toRates(buy);
            const sellRates = toRates(sell);
            if (!buyRates || !sellRates) return invalid();
            if (!(await saveSettings({ buyRates, sellRates }))) return;
            setRates(toText(sellRates));
            toast.success(t("Enregistré", "تسجلات"));
          }}
        >
          <div className="flex flex-wrap items-end gap-3">
            <span className="w-16 pb-2 text-sm font-bold">{t("Achat", "الشرا")}</span>
            <RateFields value={buy} onChange={setBuy} />
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <span className="w-16 pb-2 text-sm font-bold">{t("Vente", "البيع")}</span>
            <RateFields value={sell} onChange={setSell} />
            <Button type="submit">{t("Enregistrer", "سجّل")}</Button>
          </div>
        </form>
      </Panel>

      <Panel title={editing ? t("Modifier le client", "بدّل الكليان") : t("Nouveau client", "كليان جديد")}>
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const parsed = toRates(rates);
            if (!parsed) return invalid();
            const clean = name.trim();
            if (!clean) return;
            // السمية هي اللي كتبان ف ورقة النهار: جوج بنفس السمية كيتخلطو
            if (clients.some((c) => c.id !== editing && c.name.toLowerCase() === clean.toLowerCase())) {
              return toast.error(t("Ce nom existe déjà", "هاد السمية كاينة"));
            }
            if (!(await saveClient({ id: editing, name: clean, phone: phone.trim(), rates: parsed }))) return;
            reset();
            toast.success(t("Client enregistré", "تسجل الكليان"));
          }}
        >
          <label className="min-w-40 flex-1 space-y-1 text-xs font-semibold text-slate-600">
            <span className="block">{t("Nom", "السمية")}</span>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="space-y-1 text-xs font-semibold text-slate-600">
            <span className="block">{t("Téléphone", "التيليفون")}</span>
            <Input dir="ltr" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
          <RateFields value={rates} onChange={setRates} />
          <Button type="submit" disabled={!name.trim()}>{t("Enregistrer", "سجّل")}</Button>
          {editing && (
            <Button type="button" variant="outline" onClick={reset}>{t("Annuler", "لغي")}</Button>
          )}
        </form>
      </Panel>

      <Panel title={<>{t("Clients", "الكليان")} (<Num>{clients.length}</Num>)</>}>
        <ul className="divide-y divide-slate-100 text-sm">
          {clients.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 py-2">
              <span className="min-w-32 flex-1 font-semibold">{c.name}</span>
              <Num className="text-slate-500">{c.phone}</Num>
              {OPERATORS.map((op) => (
                <Num key={op} className="text-xs font-bold">
                  <span style={{ color: OPERATOR_META[op].color }}>−{percent(c.rates[op])}%</span>
                </Num>
              ))}
              <span className="text-xs text-slate-500">
                {t("Total acheté", "شرا منا")}{" "}
                <Num className="font-bold">{money(sales.filter((s) => s.clientId === c.id).reduce((a, s) => a + s.totalC, 0))}</Num>
              </span>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("Modifier", "بدّل")}
                onClick={() => {
                  setEditing(c.id);
                  setName(c.name);
                  setPhone(c.phone);
                  setRates(toText(c.rates));
                }}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("Supprimer", "مسح")}
                onClick={() => {
                  if (window.confirm(t(`Supprimer ${c.name} ?`, `تمسح ${c.name}؟`))) void removeClient(c.id);
                }}
              >
                <Trash2 className="h-4 w-4 text-rose-500" />
              </Button>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
