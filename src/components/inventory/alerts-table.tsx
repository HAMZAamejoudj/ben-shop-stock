"use client";

import Image from "next/image";
import Link from "next/link";
import { PlusCircle, ExternalLink, CheckCircle2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import type { Product } from "@/types/product";

interface AlertsTableProps {
  alertProducts: Product[];
  onQuickEntry: (product: Product) => void;
}

export function AlertsTable({ alertProducts, onQuickEntry }: AlertsTableProps) {
  const { t } = useLocale();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-semibold text-slate-900 text-sm">
          {t(
            `Articles nécessitant une commande (${alertProducts.length})`,
            `السلع اللي خاصها كوموند (${alertProducts.length})`
          )}
        </h3>
        <span className="text-xs text-slate-500">
          {t(
            "Calculé à partir du stock actuel et des seuils de réapprovisionnement configurés.",
            "محسوب على اللي باقي ف الستوك وحد التنبيه اللي حطيتي لكل سلعة."
          )}
        </span>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50/80">
            <TableRow>
              <TableHead className="w-[300px]">{t("Article", "السلعة")}</TableHead>
              <TableHead className="w-[150px]">{t("SKU / Code-barres", "الكود / الكود بار")}</TableHead>
              <TableHead className="w-[110px] text-center">{t("Niveau actuel", "شحال باقي")}</TableHead>
              <TableHead className="w-[90px] text-center">{t("Seuil mini", "حد التنبيه")}</TableHead>
              <TableHead className="w-[130px] text-center">{t("Quantité suggérée", "كومندي شحال")}</TableHead>
              <TableHead className="w-[170px]">{t("Fournisseur habituel", "الفورنيسور")}</TableHead>
              <TableHead className="w-[130px] text-right">{t("Budget estimé (HT)", "شحال غتخسّر")}</TableHead>
              <TableHead className="w-[130px] text-center">{t("Urgence", "مستعجل؟")}</TableHead>
              <TableHead className="w-[120px] text-right">{t("Actions", "خدمات")}</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {alertProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="h-44 text-center">
                  <div className="flex flex-col items-center justify-center space-y-2 text-slate-400">
                    <CheckCircle2 className="h-8 w-8 text-emerald-500" />
                    <p className="text-sm font-semibold text-slate-700">
                      {t(
                        "Tous vos stocks sont à des niveaux optimaux !",
                        "كلشي مزيان، ما خاصك تكومندي والو!"
                      )}
                    </p>
                    <p className="text-xs text-slate-500">
                      {t(
                        "Aucun article sous le seuil d'alerte pour le moment.",
                        "ما كاينة حتى سلعة نقصات على حد التنبيه."
                      )}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              alertProducts.map((p) => {
                const isZero = p.quantity === 0;
                const suggestedQty = Math.max(1, p.alertThreshold * 2 - p.quantity);
                const estimatedCost = suggestedQty * (p.purchasePrice || 0);

                return (
                  <TableRow
                    key={p.id}
                    className={`transition-colors ${
                      isZero ? "bg-rose-50/25 hover:bg-rose-50/40" : "hover:bg-slate-50/60"
                    }`}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-1">
                          <Image
                            src={p.images[0] || "/images/products/placeholder.svg"}
                            alt={p.name}
                            fill
                            className="object-contain"
                          />
                        </div>
                        <div dir="auto" className="min-w-0 flex-1">
                          <Link
                            href={`/products/${p.id}`}
                            className="font-semibold text-slate-900 hover:text-[#155DFC] line-clamp-1 text-xs transition-colors"
                          >
                            {p.name}
                          </Link>
                          <span className="text-[11px] text-slate-400 block truncate">
                            {p.category}
                          </span>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="font-mono text-xs">
                        <span className="font-semibold text-slate-800">{p.sku}</span>
                        <span className="block text-[11px] text-slate-400">{p.barcode}</span>
                      </div>
                    </TableCell>

                    <TableCell className="text-center font-bold">
                      <span
                        className={
                          isZero
                            ? "text-rose-600 font-extrabold text-sm"
                            : "text-amber-600 text-sm"
                        }
                      >
                        {p.quantity}
                      </span>
                      <span className="text-xs text-slate-400 ml-1 font-normal">u.</span>
                    </TableCell>

                    <TableCell className="text-center font-mono text-xs text-slate-600">
                      {p.alertThreshold}
                    </TableCell>

                    <TableCell className="text-center">
                      <span className="inline-flex items-center justify-center font-bold font-mono text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded px-2.5 py-0.5">
                        +{suggestedQty}
                      </span>
                    </TableCell>

                    <TableCell className="text-xs text-slate-700">
                      <span className="truncate block max-w-[170px]" title={p.supplier || "Disty Technologies Maroc"}>
                        {p.supplier || "Disty Technologies Maroc"}
                      </span>
                    </TableCell>

                    <TableCell className="text-right font-medium text-xs text-slate-900">
                      {formatCurrency(estimatedCost)}
                    </TableCell>

                    <TableCell className="text-center">
                      {isZero ? (
                        <Badge className="bg-rose-100 text-rose-800 border-rose-200 text-[10px] font-bold">
                          {t("Rupture critique", "سالات")}
                        </Badge>
                      ) : (
                        <Badge className="bg-amber-100 text-amber-800 border-amber-200 text-[10px] font-semibold">
                          {t("Stock faible", "قريبة تسالي")}
                        </Badge>
                      )}
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => onQuickEntry(p)}
                          className="h-7 px-2 text-xs border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          title={t("Réapprovisionner immédiatement", "كومندي دابا")}
                        >
                          <PlusCircle className="h-3.5 w-3.5 mr-1" />
                          {t("Entrée", "زيد")}
                        </Button>

                        <Button
                          asChild
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-slate-400 hover:text-slate-700"
                          title="Fiche produit"
                        >
                          <Link href={`/products/${p.id}`}>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
