"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BarChart3,
  Coins,
  Download,
  Moon,
  Percent,
  Receipt,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { usePosStore } from "@/stores/pos-store";
import { useProductsStore } from "@/stores/products-store";
import { useRepairsStore } from "@/stores/repairs-store";
import { usePurchasesStore } from "@/stores/purchases-store";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import {
  byCashier,
  change,
  computeTotals,
  deadStock,
  previousPeriod,
  repairTotals,
  resolvePeriod,
  salesByCategory,
  salesByDay,
  salesIn,
  topProducts,
  vatSummary,
  type PeriodId,
} from "@/lib/reports";
import { ChipBar, EmptyNote, KpiCard, Panel, ShareBar } from "./report-pieces";
import { SHOP } from "@/lib/shop";

const CATEGORY_COLORS = [
  "#155DFC",
  "#0EA5E9",
  "#10B981",
  "#F59E0B",
  "#8B5CF6",
  "#EC4899",
  "#64748B",
];

export function ReportsView() {
  const { t, isDarija } = useLocale();
  const locale = isDarija ? "ar-MA-u-nu-latn" : "fr-FR";

  const allSales = usePosStore((s) => s.sales);
  const products = useProductsStore((s) => s.products);
  const repairs = useRepairsStore((s) => s.repairs);
  const orders = usePurchasesStore((s) => s.orders);

  const [periodId, setPeriodId] = React.useState<PeriodId>("30days");

  const data = React.useMemo(() => {
    const period = resolvePeriod(periodId);
    const prev = previousPeriod(period);

    const current = salesIn(allSales, period);
    const before = salesIn(allSales, prev);

    return {
      period,
      sales: current,
      totals: computeTotals(current, products),
      prevTotals: computeTotals(before, products),
      days: salesByDay(current, period, locale),
      products: topProducts(current, products),
      categories: salesByCategory(current),
      dead: deadStock(current, products, allSales).slice(0, 8),
      repairs: repairTotals(repairs, period),
      vat: vatSummary(current, orders, period),
      cashiers: byCashier(current),
    };
  }, [allSales, products, repairs, orders, periodId, locale]);

  const { totals, prevTotals } = data;

  const periods: { id: PeriodId; label: string }[] = [
    { id: "today", label: t("Aujourd'hui", "اليوم") },
    { id: "7days", label: t("7 jours", "7 أيام") },
    { id: "30days", label: t("30 jours", "30 يوم") },
    { id: "90days", label: t("90 jours", "90 يوم") },
    { id: "year", label: t("Cette année", "هاد العام") },
    { id: "all", label: t("Tout", "كلشي") },
  ];

  const exportCsv = () => {
    const rows: string[][] = [
      [t(`Rapport ${SHOP.name}`, `تقرير ${SHOP.name}`)],
      [
        t("Période", "المدة"),
        `${data.period.from.toLocaleDateString(locale)} → ${data.period.to.toLocaleDateString(locale)}`,
      ],
      [],
      [t("Indicateur", "الرقم"), t("Valeur", "القيمة")],
      [t("Chiffre d'affaires TTC", "اللي دخل بالضريبة"), String(totals.revenueTTC.toFixed(2))],
      [t("Chiffre d'affaires HT", "اللي دخل بلا ضريبة"), String(totals.revenueHT.toFixed(2))],
      [t("Coût d'achat", "ثمن الشرا"), String(totals.costHT.toFixed(2))],
      [t("Marge brute", "الربح الخام"), String(totals.grossMargin.toFixed(2))],
      [t("Taux de marge %", "الربح بالمية"), totals.marginRate.toFixed(1)],
      [t("Tickets", "التشيكيات"), String(totals.ticketCount)],
      [t("Panier moyen", "متوسط التشيكي"), String(totals.averageTicket.toFixed(2))],
      [t("Remises accordées", "الريميز"), String(totals.discounts.toFixed(2))],
      [],
      [t("TVA collectée", "الضريبة اللي خديتي"), String(data.vat.collected.toFixed(2))],
      [t("TVA déductible", "الضريبة اللي خلّصتي"), String(data.vat.deductible.toFixed(2))],
      [t("TVA à payer", "اللي خاصك تخلّص"), String(data.vat.due.toFixed(2))],
      [],
      [
        t("Article", "السلعة"),
        t("Unités", "الوحدات"),
        t("CA HT", "البيع بلا ضريبة"),
        t("Marge", "الربح"),
        t("Marge %", "الربح بالمية"),
      ],
      ...data.products.map((p) => [
        p.name,
        String(p.units),
        p.revenueHT.toFixed(2),
        p.margin.toFixed(2),
        p.marginRate.toFixed(1),
      ]),
    ];

    const csv =
      "\uFEFF" +
      rows
        .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";"))
        .join("\n");

    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `rapport-benalla-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t("Rapport exporté.", "التقرير خرج ف فيشي Excel."));
  };

  return (
    <div className="space-y-6">
      {/* العنوان */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#111B35] sm:text-3xl">
            <BarChart3 className="h-7 w-7 text-[#155DFC]" />
            {t("Rapports", "التقارير")}
          </h1>
          <p className="mt-1.5 text-base leading-relaxed text-slate-600">
            {t(
              "Ce que le magasin a vendu, ce qu'il a gagné, et ce qui dort en rayon.",
              "شحال باع المحل، شحال ربح، وشنو راقد ف الرايون بلا ما يتحرّك."
            )}
          </p>
        </div>

        <Button
          variant="outline"
          onClick={exportCsv}
          className="h-11 gap-2 rounded-xl text-sm font-semibold"
        >
          <Download className="h-4 w-4" />
          {t("Exporter (CSV)", "خرّجو ف Excel")}
        </Button>
      </div>

      <ChipBar value={periodId} options={periods} onChange={setPeriodId} />

      {totals.totalLines > 0 && totals.costedLines < totals.totalLines && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900">
          {t(
            `Le prix d'achat manque sur ${totals.totalLines - totals.costedLines} ligne(s) de vente : la marge n'est calculée que sur les autres. Les ventes faites depuis la caisse enregistrent ce prix automatiquement.`,
            `كاين ${totals.totalLines - totals.costedLines} ديال الأسطر ما عارفينش ثمن الشرا ديالها، فالهامش محسوب غير على اللي بقاو. البيعات اللي كتدوز من الكيس كتسجّل الثمن بوحدها.`
          )}
        </p>
      )}

      {/* الأرقام الكبار */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label={t("Chiffre d'affaires", "اللي دخل")}
          value={formatCurrency(totals.revenueTTC, { showDecimals: false })}
          hint={t("TTC", "بالضريبة")}
          delta={change(totals.revenueTTC, prevTotals.revenueTTC)}
          icon={Coins}
        />
        <KpiCard
          label={t("Marge brute", "الربح الخام")}
          value={formatCurrency(totals.grossMargin, { showDecimals: false })}
          hint={
            totals.costedLines < totals.totalLines
              ? t(
                  `${totals.marginRate.toFixed(1)} % — sur ${totals.costedLines}/${totals.totalLines} lignes`,
                  `${totals.marginRate.toFixed(1)} % — على ${totals.costedLines} سطر من ${totals.totalLines}`
                )
              : t(
                  `${totals.marginRate.toFixed(1)} % du CA HT`,
                  `${totals.marginRate.toFixed(1)} % من البيع`
                )
          }
          delta={change(totals.grossMargin, prevTotals.grossMargin)}
          icon={TrendingUp}
          tone="good"
        />
        <KpiCard
          label={t("Tickets", "التشيكيات")}
          value={formatNumber(totals.ticketCount)}
          hint={t(
            `${formatNumber(totals.unitsSold)} articles vendus`,
            `${formatNumber(totals.unitsSold)} سلعة تباعت`
          )}
          delta={change(totals.ticketCount, prevTotals.ticketCount)}
          icon={Receipt}
        />
        <KpiCard
          label={t("Panier moyen", "متوسط التشيكي")}
          value={formatCurrency(totals.averageTicket, { showDecimals: false })}
          hint={
            totals.discounts > 0
              ? t(
                  `${formatCurrency(totals.discounts, { showDecimals: false })} de remises`,
                  `${formatCurrency(totals.discounts, { showDecimals: false })} ريميز`
                )
              : undefined
          }
          delta={change(totals.averageTicket, prevTotals.averageTicket)}
          icon={Percent}
        />
      </div>

      {/* الرسم */}
      <Panel
        title={t("Ventes jour par jour", "البيع يوم بيوم")}
        subtitle={t(
          "Chaque point est le total encaissé ce jour-là.",
          "كل نقطة هي اللي دخل داك النهار."
        )}
      >
        {totals.ticketCount === 0 ? (
          <EmptyNote>
            {t(
              "Aucune vente sur cette période.",
              "ما كاينة حتى بيعة ف هاد المدة."
            )}
          </EmptyNote>
        ) : (
          <div className="h-[280px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data.days}
                margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="reportFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#155DFC" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#155DFC" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  minTickGap={24}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748B", fontSize: 11 }}
                  tickFormatter={(v: number) =>
                    formatCurrency(v, { showDecimals: false, compact: true })
                  }
                />
                <Tooltip
                  formatter={(v) => [
                    formatCurrency(Number(v ?? 0)),
                    t("Encaissé", "دخل"),
                  ]}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #E8EEF5",
                    fontSize: 13,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#155DFC"
                  strokeWidth={2}
                  fill="url(#reportFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Panel>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* أحسن السلع */}
        <Panel
          title={t("Ce qui rapporte le plus", "شنو كيدخّل ليك الفلوس")}
          subtitle={t(
            "Classé par chiffre d'affaires hors taxe.",
            "مرتّبين على حساب البيع بلا ضريبة."
          )}
        >
          {data.products.length === 0 ? (
            <EmptyNote>{t("Rien à montrer.", "ما كاين ما نوريو.")}</EmptyNote>
          ) : (
            <div className="-mx-5 overflow-x-auto">
              <table className="w-full min-w-[480px] text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-start text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-2 text-start font-semibold">
                      {t("Article", "السلعة")}
                    </th>
                    <th className="px-3 py-2 text-end font-semibold">
                      {t("Qté", "العدد")}
                    </th>
                    <th className="px-3 py-2 text-end font-semibold">
                      {t("CA HT", "البيع")}
                    </th>
                    <th className="px-5 py-2 text-end font-semibold">
                      {t("Marge", "الربح")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.products.map((p) => (
                    <tr
                      key={p.productId}
                      className="border-b border-slate-50 last:border-0"
                    >
                      <td className="max-w-[220px] px-5 py-2.5">
                        <span
                          dir="auto"
                          className="block truncate font-medium text-slate-800"
                        >
                          {p.name}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-end tabular-nums text-slate-600">
                        {p.units}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-end tabular-nums text-slate-700">
                        {formatCurrency(p.revenueHT, { showDecimals: false })}
                      </td>
                      <td className="whitespace-nowrap px-5 py-2.5 text-end">
                        {p.costKnown ? (
                          <>
                            <span className="tabular-nums font-semibold text-emerald-700">
                              {formatCurrency(p.margin, { showDecimals: false })}
                            </span>
                            <span className="ms-1.5 text-xs tabular-nums text-slate-400">
                              {p.marginRate.toFixed(0)}%
                            </span>
                          </>
                        ) : (
                          <span
                            className="text-xs text-slate-400"
                            title={t(
                              "Prix d'achat inconnu pour cette ligne",
                              "ما عارفينش ثمن الشرا ديال هاد السطر"
                            )}
                          >
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        {/* الكاتيݣوريات */}
        <Panel
          title={t("Par catégorie", "على حساب الكاتيݣوري")}
          subtitle={t(
            "Quelle part du chiffre d'affaires vient de quoi.",
            "شحال كيجيب ليك كل قسم من المحل."
          )}
        >
          {data.categories.length === 0 ? (
            <EmptyNote>{t("Rien à montrer.", "ما كاين ما نوريو.")}</EmptyNote>
          ) : (
            <div className="space-y-4">
              {data.categories.slice(0, 7).map((c, i) => (
                <ShareBar
                  key={c.name}
                  label={c.name}
                  value={formatCurrency(c.revenueHT, { showDecimals: false })}
                  share={c.share}
                  color={CATEGORY_COLORS[i % CATEGORY_COLORS.length]}
                />
              ))}
            </div>
          )}
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* الضريبة */}
        <Panel
          title={t("TVA", "الضريبة TVA")}
          subtitle={t(
            "Ce que vous avez encaissé en TVA, moins ce que vous avez payé à vos fournisseurs.",
            "الضريبة اللي خديتي من الكليان، ناقص اللي خلّصتي للفورنيسور."
          )}
        >
          <dl className="space-y-3">
            <VatRow
              label={t("TVA collectée sur les ventes", "خديتي من الكليان")}
              value={formatCurrency(data.vat.collected)}
            />
            <VatRow
              label={t("TVA déductible sur les achats", "خلّصتي للفورنيسور")}
              value={`− ${formatCurrency(data.vat.deductible)}`}
            />
            <div className="flex items-baseline justify-between gap-3 border-t border-slate-200 pt-3">
              <dt className="text-base font-bold text-[#111B35]">
                {data.vat.due >= 0
                  ? t("À verser à l'État", "خاصك تخلّص للدولة")
                  : t("Crédit de TVA", "باقي ليك عند الدولة")}
              </dt>
              <dd
                className={`whitespace-nowrap text-lg font-extrabold tabular-nums ${
                  data.vat.due >= 0 ? "text-[#111B35]" : "text-emerald-700"
                }`}
              >
                {formatCurrency(Math.abs(data.vat.due))}
              </dd>
            </div>
          </dl>
          <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
            {t(
              "Chiffre indicatif, calculé sur les commandes reçues de la période. Faites-le valider par votre comptable avant toute déclaration.",
              "هاد الرقم غير باش تاخد فكرة — محسوب على الكوموندات اللي وصلو ف هاد المدة. وريه للمحاسب ديالك قبل ما تصرّح بيه."
            )}
          </p>
        </Panel>

        {/* الريباراسيون */}
        <Panel
          title={t("Atelier", "لاتولي ديال الريباراسيون")}
          subtitle={t(
            "Les réparations ouvertes et encaissées sur la période.",
            "الريباراسيون اللي دخلو واللي تخلّصو ف هاد المدة."
          )}
        >
          <div className="grid grid-cols-2 gap-4">
            <MiniStat
              icon={Wrench}
              label={t("Dossiers ouverts", "دوسيات دخلو")}
              value={formatNumber(data.repairs.opened)}
            />
            <MiniStat
              icon={Receipt}
              label={t("Livrés", "هزّوهم الكليان")}
              value={formatNumber(data.repairs.delivered)}
            />
            <MiniStat
              icon={Coins}
              label={t("Encaissé", "دخل من الريباراسيون")}
              value={formatCurrency(data.repairs.collected, {
                showDecimals: false,
              })}
            />
            <MiniStat
              icon={Percent}
              label={t("Reste à encaisser", "باقي خاصك تاخد")}
              value={formatCurrency(data.repairs.outstanding, {
                showDecimals: false,
              })}
              tone={data.repairs.outstanding > 0 ? "warn" : "neutral"}
            />
          </div>

          {data.cashiers.length > 0 && (
            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="mb-3 text-sm font-semibold text-slate-700">
                {t("Qui a vendu quoi", "شكون باع شحال")}
              </p>
              <ul className="space-y-2">
                {data.cashiers.map((c) => (
                  <li
                    key={c.name}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span dir="auto" className="truncate text-slate-700">
                      {c.name}
                    </span>
                    <span className="shrink-0 whitespace-nowrap tabular-nums text-slate-600">
                      {formatCurrency(c.revenueTTC, { showDecimals: false })}
                      <span className="ms-2 text-xs text-slate-400">
                        {c.tickets} {t("tickets", "تشيكي")}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Panel>
      </div>

      {/* السلعة الراقدة */}
      <Panel
        title={t("Ce qui dort en rayon", "السلعة اللي راقدة")}
        subtitle={t(
          "En stock, mais pas vendu une seule fois sur la période. C'est de l'argent immobilisé.",
          "كاينة ف الرايون وما تباعت حتى وحدة منها ف هاد المدة. هادي فلوسك واقفة."
        )}
      >
        {data.dead.length === 0 ? (
          <EmptyNote>
            {t(
              "Tout a bougé sur cette période. Beau travail.",
              "كلشي تحرّك ف هاد المدة. مزيان."
            )}
          </EmptyNote>
        ) : (
          <div className="-mx-5 overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-2 text-start font-semibold">
                    {t("Article", "السلعة")}
                  </th>
                  <th className="px-3 py-2 text-end font-semibold">
                    {t("En stock", "كاين")}
                  </th>
                  <th className="px-3 py-2 text-end font-semibold">
                    {t("Argent immobilisé", "فلوس واقفة")}
                  </th>
                  <th className="px-5 py-2 text-end font-semibold">
                    {t("Dernière vente", "آخر بيعة")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.dead.map((d) => (
                  <tr
                    key={d.product.id}
                    className="border-b border-slate-50 last:border-0"
                  >
                    <td className="max-w-[240px] px-5 py-2.5">
                      <span
                        dir="auto"
                        className="block truncate font-medium text-slate-800"
                      >
                        {d.product.name}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-end tabular-nums text-slate-600">
                      {d.product.quantity}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-end tabular-nums font-semibold text-amber-700">
                      {formatCurrency(d.tiedUpHT, { showDecimals: false })}
                    </td>
                    <td className="whitespace-nowrap px-5 py-2.5 text-end text-slate-500">
                      {d.daysSince === null ? (
                        <span className="inline-flex items-center gap-1.5 text-rose-600">
                          <Moon className="h-3.5 w-3.5" />
                          {t("Jamais vendu", "عمرها ما تباعت")}
                        </span>
                      ) : (
                        t(
                          `il y a ${d.daysSince} j`,
                          `هادي ${d.daysSince} يوم`
                        )
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}

function VatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-sm text-slate-600">{label}</dt>
      <dd className="whitespace-nowrap text-base font-semibold tabular-nums text-[#111B35]">
        {value}
      </dd>
    </div>
  );
}

function MiniStat({
  icon: Icon,
  label,
  value,
  tone = "neutral",
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  tone?: "neutral" | "warn";
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
      <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
        <Icon className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{label}</span>
      </span>
      <p
        className={`mt-1.5 whitespace-nowrap text-lg font-bold tabular-nums ${
          tone === "warn" ? "text-amber-700" : "text-[#111B35]"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
