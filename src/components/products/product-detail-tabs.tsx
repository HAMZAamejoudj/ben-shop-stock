"use client";

import * as React from "react";
import Link from "next/link";
import {
  Clock,
  ExternalLink,
  ShoppingCart,
  Boxes,
  TrendingUp,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";

export interface ProductMovementItem {
  id: string;
  productId: string;
  date: string;
  type: string;
  typeLabel: string;
  quantity: number;
  stockAfter: number;
  reference: string;
  user: string;
}

interface ProductDetailTabsProps {
  movements: ProductMovementItem[];
  accessories: Product[];
}

export function ProductDetailTabs({
  movements,
  accessories,
}: ProductDetailTabsProps) {
  const { t } = useLocale();

  return (
    <Card className="rounded-2xl border-[#E8EEF5] bg-white p-5 shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528]">
      <Tabs defaultValue="stock-history" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="stock-history" className="gap-2">
            <Boxes className="h-3.5 w-3.5" />
            <span>{t("Historique du stock", "حركات الستوك")}</span>
          </TabsTrigger>
          <TabsTrigger value="sales-history" className="gap-2">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>{t("Historique des ventes", "البيعات")}</span>
          </TabsTrigger>
          <TabsTrigger value="accessories" className="gap-2">
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>{t("Accessoires associés", "أكسيسوار معاها")}</span>
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Stock History */}
        <TabsContent value="stock-history" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h3 className="text-sm font-bold text-[#111B35] dark:text-white">
                {t("Mouvements de stock pour ce produit", "كل اللي وقع لهاد السلعة ف الستوك")}
              </h3>
              <p className="text-xs text-slate-400">
                {t(
                  "Journal des réceptions fournisseurs, ventes caisse POS et ajustements.",
                  "السلعة اللي دخلات من الفورنيسور، اللي تباعات ف الكيس، واللي صحّحتي بيدك."
                )}
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl dark:bg-slate-800 dark:text-slate-300">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              <span>{t("30 derniers jours", "آخر 30 يوم")}</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 overflow-hidden dark:border-slate-800">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-100 dark:bg-slate-900/50 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-3 text-start font-semibold">{t("Date", "التاريخ")}</th>
                  <th className="py-2.5 px-3 text-start font-semibold">{t("Type de mouvement", "شنو وقع")}</th>
                  <th className="py-2.5 px-3 text-center font-semibold">{t("Quantité", "شحال")}</th>
                  <th className="py-2.5 px-3 text-center font-semibold">{t("Stock après", "بقا")}</th>
                  <th className="py-2.5 px-3 text-start font-semibold">{t("Référence", "الرقم")}</th>
                  <th className="py-2.5 px-3 text-start font-semibold">{t("Utilisateur", "شكون دارها")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {movements.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 whitespace-nowrap font-medium text-slate-700 dark:text-slate-300">
                      {m.date}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border",
                          m.quantity > 0
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400"
                            : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400"
                        )}
                      >
                        {m.typeLabel}
                      </span>
                    </td>
                    <td
                      className={cn(
                        "py-2.5 px-3 text-center font-mono tabular-nums font-bold",
                        m.quantity > 0 ? "text-emerald-600" : "text-red-600"
                      )}
                    >
                      {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono tabular-nums font-bold text-slate-800 dark:text-slate-200">
                      {m.stockAfter}
                    </td>
                    <td dir="ltr" className="py-2.5 px-3 text-start font-mono text-slate-500">
                      {m.reference}
                    </td>
                    <td dir="auto" className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                      {m.user}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* Tab 2: Sales History */}
        <TabsContent value="sales-history" className="space-y-3">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-[#111B35] dark:text-white">
              {t("Historique des transactions", "البيعات ديال هاد السلعة")}
            </h3>
            <p className="text-xs text-slate-400">
              {t(
                "Liste des tickets de caisse POS et factures comprenant cet article.",
                "كل التشيكيات والفاكتورات اللي فيهم هاد السلعة."
              )}
            </p>
          </div>

          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center space-y-2 dark:border-slate-800">
            <ShoppingCart className="h-8 w-8 text-slate-300 mx-auto" />
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t("Transactions de caisse synchronisées", "البيعات مربوطين مع الكيس")}
            </p>
            <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
              {t(
                "Ce produit a été enregistré dans 18 ventes ce mois-ci. Les détails complets des tickets sont disponibles dans le module Ventes.",
                "كل مرة تتباع هاد السلعة ف الكيس كتقيّد هنا بوحدها. باش تشوف التشيكي كامل، سير لصفحة البيعات."
              )}
            </p>
            <Button asChild variant="outline" size="sm" className="rounded-xl text-xs mt-2">
              <Link href="/sales">{t("Consulter le journal des ventes", "شوف البيعات")}</Link>
            </Button>
          </div>
        </TabsContent>

        {/* Tab 3: Associated Accessories */}
        <TabsContent value="accessories" className="space-y-4">
          <div className="space-y-0.5">
            <h3 className="text-sm font-bold text-[#111B35] dark:text-white">
              {t("Accessoires compatibles souvent achetés ensemble", "أكسيسوار اللي كيمشي معاها")}
            </h3>
            <p className="text-xs text-slate-400">
              {t(
                "Suggestions de vente croisée (cross-selling) pour la caisse POS.",
                "اقترحهم على الكليان ملي كيشري هاد السلعة — كتزيد ليك ف البيع."
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {accessories.map((acc) => (
              <div
                key={acc.id}
                className="rounded-xl border border-slate-200 p-3 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/50 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-10 w-10 rounded-lg bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0 dark:bg-slate-800 dark:border-slate-700">
                    {/* eslint-disable-next-js/no-img-element */}
                    <img
                      src={acc.images[0] || "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=200&q=80"}
                      alt={acc.name}
                      className="h-full w-full object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=200&q=80";
                      }}
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span
                      dir="auto"
                      className="text-xs font-semibold text-[#111B35] truncate dark:text-white"
                    >
                      {acc.name}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      <span dir="ltr">{acc.sku}</span> • {t("Stock :", "كاين")}{" "}
                      <span className="tabular-nums">{acc.quantity}</span>
                    </span>
                    <span className="text-xs font-extrabold tabular-nums whitespace-nowrap text-[#155DFC] mt-0.5">
                      {formatCurrency(acc.salePrice)}
                    </span>
                  </div>
                </div>

                <Button
                  asChild
                  variant="outline"
                  size="icon-sm"
                  className="h-8 w-8 rounded-lg shrink-0"
                  title={t("Voir l'accessoire", "شوف الأكسيسوار")}
                >
                  <Link href={`/products/${acc.id}`}>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </Card>
  );
}
