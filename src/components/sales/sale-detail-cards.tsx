"use client";

import Link from "next/link";
import {
  User,
  CreditCard,
  Banknote,
  Building,
  Boxes,
  ShieldCheck,
  Phone,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/formatters";
import { formatWarrantyAr } from "@/lib/stock-display";
import { useLocale } from "@/lib/i18n";
import type { PaymentMethod, Sale } from "@/types/sales";

function getPaymentBadge(method: PaymentMethod, label: string) {
  switch (method) {
    case "card":
      return (
        <Badge
          variant="outline"
          className="border-blue-200 bg-blue-50/70 text-blue-700 text-xs gap-1 font-semibold"
        >
          <CreditCard className="h-3 w-3 text-blue-500" />
          {label}
        </Badge>
      );
    case "cash":
      return (
        <Badge
          variant="outline"
          className="border-emerald-200 bg-emerald-50/70 text-emerald-700 text-xs gap-1 font-semibold"
        >
          <Banknote className="h-3 w-3 text-emerald-500" />
          {label}
        </Badge>
      );
    case "transfer":
      return (
        <Badge
          variant="outline"
          className="border-violet-200 bg-violet-50/70 text-violet-700 text-xs gap-1 font-semibold"
        >
          <Building className="h-3 w-3 text-violet-500" />
          {label}
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" className="text-xs">
          {label}
        </Badge>
      );
  }
}

export function SaleItemsTableCard({ sale }: { sale: Sale }) {
  const { t, isDarija } = useLocale();

  return (
    <Card className="border-slate-200 shadow-2xs overflow-hidden">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3.5 px-4 sm:px-5">
        <CardTitle className="text-sm font-bold text-slate-800 flex items-center justify-between">
          <span>
            {t("Articles encaissés", "السلعة اللي تباعات")} (
            <span className="tabular-nums">{sale.totalQuantity}</span>)
          </span>
          <span className="text-xs font-medium text-slate-500">
            {t("TVA 20% incluse", "الأثمنة فيهم الضريبة TVA 20%")}
          </span>
        </CardTitle>
      </CardHeader>
      <div className="overflow-x-auto">
        <table className="w-full text-start text-xs sm:text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/25 text-slate-500 font-semibold text-xs">
              <th className="py-2.5 px-4">{t("Article", "السلعة")}</th>
              <th className="py-2.5 px-4 text-center">{t("Qté", "الكمية")}</th>
              <th className="py-2.5 px-4 text-end whitespace-nowrap">
                {t("Prix unit. (HT)", "بلا ضريبة")}
              </th>
              <th className="py-2.5 px-4 text-end whitespace-nowrap">
                {t("Prix unit. (TTC)", "ثمن الوحدة")}
              </th>
              <th className="py-2.5 px-4 text-end">{t("Remise", "الريميز")}</th>
              <th className="py-2.5 px-4 text-end">{t("Total TTC", "المجموع")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sale.items.map((item, idx) => (
              <tr key={`${item.productId}-${idx}`} className="hover:bg-slate-50/50">
                <td className="py-3 px-4">
                  <div dir="auto" className="font-medium text-slate-900 leading-tight">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                    {t("SKU:", "الكود:")} <span dir="ltr">{item.sku}</span>
                  </div>
                  {item.serialNumber && (
                    <div className="mt-1">
                      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-amber-800">
                        <ShieldCheck className="h-2.5 w-2.5 shrink-0 text-amber-600" />
                        {t("Série / IMEI:", "IMEI")}
                        <span dir="ltr">{item.serialNumber}</span>
                      </span>
                    </div>
                  )}
                  {item.warranty && (
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      {t("Garantie:", "الݣارانتي:")}{" "}
                      {isDarija ? formatWarrantyAr(item.warranty) : item.warranty}
                    </div>
                  )}
                </td>

                <td className="py-3 px-4 text-center font-bold font-mono tabular-nums text-slate-800">
                  {item.quantity}
                </td>

                <td className="py-3 px-4 text-end font-mono tabular-nums whitespace-nowrap text-slate-600">
                  {formatCurrency(item.unitPriceHT)}
                </td>

                <td className="py-3 px-4 text-end font-mono tabular-nums whitespace-nowrap text-slate-700">
                  {formatCurrency(item.unitPriceTTC)}
                </td>

                <td className="py-3 px-4 text-end">
                  {item.discountAmount > 0 ? (
                    <span className="text-[11px] font-semibold text-rose-600 font-mono tabular-nums whitespace-nowrap">
                      -{formatCurrency(item.discountAmount)}
                    </span>
                  ) : (
                    <span className="text-slate-400 text-xs">-</span>
                  )}
                </td>

                <td className="py-3 px-4 text-end font-mono tabular-nums whitespace-nowrap font-bold text-slate-900 text-sm">
                  {formatCurrency(item.totalTTC)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function SaleInventoryCard({ sale }: { sale: Sale }) {
  const { t, isDarija } = useLocale();

  return (
    <Card className="border-slate-200 shadow-2xs">
      <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-slate-100 bg-slate-50/50">
        <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <Boxes className="h-4 w-4 text-blue-600" />
          <span>{t("Traçabilité & Sortie de stock", "فين مشات السلعة من الستوك")}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 space-y-3">
        <div className="flex items-start justify-between text-xs">
          <div>
            <p className="font-medium text-slate-800">
              {t("Déduction automatique de stock", "الستوك تنقص بوحدو")}
            </p>
            <p className="text-slate-500 mt-0.5">
              {isDarija ? (
                <>
                  هاد البيعة قيّدات حركة{" "}
                  <span className="font-semibold text-slate-700">تباعت ف الكيس</span>{" "}
                  وحيّدات{" "}
                  <span className="tabular-nums">{sale.totalQuantity}</span>{" "}
                  {sale.totalQuantity > 1 ? "حوايج" : "حاجة"} من الستوك. ما خاصك
                  دير والو بيدك.
                </>
              ) : (
                <>
                  Cette vente a généré un mouvement de type{" "}
                  <span className="font-semibold text-slate-700">
                    Vente caisse POS (SALE_POS)
                  </span>{" "}
                  déduisant{" "}
                  <span className="tabular-nums">{sale.totalQuantity}</span>{" "}
                  article(s) du grand livre de stock.
                </>
              )}
            </p>
          </div>
          <Badge
            variant="outline"
            className="font-mono text-[11px] bg-slate-100 text-slate-700 border-slate-200"
          >
            <span dir="ltr">{sale.inventoryMovementId || sale.id}</span>
          </Badge>
        </div>

        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            {t(
              "Consulter les mouvements dans le module Stock",
              "بغيتي تشوف كل الحركات؟ مشي لصفحة الستوك"
            )}
          </span>
          <Button
            variant="link"
            asChild
            className="text-xs text-blue-600 p-0 h-auto font-semibold"
          >
            <Link href="/inventory">
              {t("Voir le journal des mouvements →", "شوف كلشي اللي وقع →")}
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function SaleSidebarCards({ sale }: { sale: Sale }) {
  const { t } = useLocale();

  return (
    <div className="xl:col-span-4 space-y-6">
      <Card className="border-slate-200 shadow-2xs">
        <CardHeader className="py-3.5 px-4 border-b border-slate-100 bg-slate-50/50">
          <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
            <User className="h-4 w-4 text-blue-600" />
            <span>{t("Informations Client", "معلومات الكليان")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-2.5 text-xs">
          <div dir="auto" className="font-bold text-slate-900 text-sm">
            {sale.customer.name}
          </div>
          {sale.customer.phone && (
            <div className="flex items-center gap-2 text-slate-600">
              <Phone className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-mono" dir="ltr">
                {sale.customer.phone}
              </span>
            </div>
          )}
          {sale.customer.email && (
            <div className="flex items-center gap-2 text-slate-600">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              <span dir="ltr">{sale.customer.email}</span>
            </div>
          )}
          {!sale.customer.phone && !sale.customer.email && (
            <p className="text-slate-400 italic">
              {t(
                "Vente comptoir standard sans coordonnées renseignées.",
                "كليان عابر — ما سجّلناش ليه لا تيليفون لا إيميل."
              )}
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="border-slate-200 shadow-2xs">
        <CardHeader className="py-3.5 px-4 border-b border-slate-100 bg-slate-50/50">
          <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-emerald-600" />
            <span>{t("Règlement & Encaissement", "الخلاص")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">{t("Mode de règlement :", "كيفاش خلّص:")}</span>
            <div>{getPaymentBadge(sale.payment.method, sale.payment.methodLabel)}</div>
          </div>

          {sale.payment.method === "cash" && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">
                  {t("Espèces reçues :", "الكاش اللي عطانا:")}
                </span>
                <span className="font-mono tabular-nums whitespace-nowrap font-semibold text-slate-800">
                  {formatCurrency(sale.payment.cashReceived || sale.totalTTC)}
                </span>
              </div>
              {sale.payment.changeGiven !== undefined && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">
                    {t("Monnaie rendue :", "الصرف اللي رديناه:")}
                  </span>
                  <span className="font-mono tabular-nums whitespace-nowrap font-bold text-emerald-600">
                    {formatCurrency(sale.payment.changeGiven)}
                  </span>
                </div>
              )}
            </>
          )}

          {sale.payment.reference && (
            <div className="flex items-center justify-between pt-1 border-t border-slate-100">
              <span className="text-slate-500">
                {t("Réf. transaction :", "رقم العملية:")}
              </span>
              <span className="font-mono font-semibold text-slate-700" dir="ltr">
                {sale.payment.reference}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between pt-1 border-t border-slate-100">
            <span className="text-slate-500">{t("Opérateur caisse :", "شكون باع:")}</span>
            <span className="font-medium text-slate-700" dir="auto">
              {sale.cashier}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200 shadow-2xs bg-slate-50/30">
        <CardHeader className="py-3.5 px-4 border-b border-slate-100">
          <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            {t("Récapitulatif Financier (DH)", "الحساب كامل (DH)")}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between text-slate-600">
            <span>{t("Sous-total Hors Taxes (HT) :", "المجموع بلا ضريبة:")}</span>
            <span className="font-mono tabular-nums whitespace-nowrap font-medium">
              {formatCurrency(sale.subtotalHT)}
            </span>
          </div>

          <div className="flex items-center justify-between text-slate-600">
            <span>{t("TVA magasin (20%) :", "الضريبة TVA (20%):")}</span>
            <span className="font-mono tabular-nums whitespace-nowrap font-medium">
              {formatCurrency(sale.totalVAT)}
            </span>
          </div>

          {sale.discountAmount > 0 && (
            <div className="flex items-center justify-between text-rose-600 font-semibold">
              <span>{t("Remise totale déduite :", "الريميز اللي تنقص:")}</span>
              <span className="font-mono tabular-nums whitespace-nowrap">
                -{formatCurrency(sale.discountAmount)}
              </span>
            </div>
          )}

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-900 whitespace-nowrap">
              {t("TOTAL ENCAISSÉ (TTC) :", "اللي خدينا كامل:")}
            </span>
            <span className="text-lg font-extrabold text-blue-600 font-mono tabular-nums whitespace-nowrap">
              {formatCurrency(sale.totalTTC)}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
