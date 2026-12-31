"use client";

import {
  CheckCircle2,
  Lock,
  TrendingDown,
  TrendingUp,
  Building2,
  Calendar,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/formatters";
import { formatDateTimeAr } from "@/lib/stock-display";
import { useLocale } from "@/lib/i18n";
import type { InventoryCountSession } from "@/types/inventory";

interface CountSessionDetailsProps {
  session: InventoryCountSession;
  onRequestApproval: () => void;
  onUpdateItem: (
    sessionId: string,
    productId: string,
    countedQuantity: number,
    notes?: string
  ) => void;
}

export function CountSessionDetails({
  session,
  onRequestApproval,
  onUpdateItem,
}: CountSessionDetailsProps) {
  const { t, locale } = useLocale();
  const isCompleted = session.status === "completed";

  return (
    <div className="space-y-4">
      {/* Session Summary & Action Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900">{session.title}</h2>
              {isCompleted ? (
                <Badge className="bg-emerald-50 text-emerald-800 border-emerald-200 gap-1 text-xs">
                  <Lock className="h-3 w-3" />
                  {t("Inventaire clôturé et validé", "الحسبان سالا وتصحح")}
                </Badge>
              ) : (
                <Badge className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
                  {t("Comptage modifiable", "باقي تقدر تبدل")}
                </Badge>
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                {t("Créé le", "بدا")} {formatDateTimeAr(session.createdAt, locale)}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                {t("Périmètre", "النوع")}: {session.category} ({session.location})
              </span>
            </div>
          </div>

          <div>
            {!isCompleted ? (
              <Button
                type="button"
                onClick={onRequestApproval}
                className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{t("Régulariser et clôturer le stock", "صحّح الستوك وسالي")}</span>
              </Button>
            ) : (
              <div className="text-xs text-slate-400 italic">
                {t("Clôturé le", "سالا")}{" "}
                {formatDateTimeAr(session.completedAt || session.createdAt, locale)}{" "}
                {t("par", "— دارها")} {session.user}
              </div>
            )}
          </div>
        </div>

        {/* Real-time KPI Metric Highlights for this session */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-100 pt-4 text-center">
          <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              {t("Stock théorique", "اللي ف التطبيق")}
            </span>
            <p className="text-xl font-bold text-slate-800 mt-0.5">
              {session.totalExpected} {t("unités", "وحدة")}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              {t("Stock réel compté", "اللي حسبتي بعينيك")}
            </span>
            <p className="text-xl font-bold text-slate-900 mt-0.5">
              {session.totalCounted} {t("unités", "وحدة")}
            </p>
          </div>

          <div
            className={`rounded-xl p-3 border ${
              session.totalDiscrepancyQuantity === 0
                ? "bg-emerald-50 border-emerald-200"
                : session.totalDiscrepancyQuantity < 0
                ? "bg-rose-50 border-rose-200"
                : "bg-amber-50 border-amber-200"
            }`}
          >
            <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
              {t("Écart net unités", "الفرق")}
            </span>
            <div className="flex items-center justify-center gap-1 mt-0.5 font-bold text-xl">
              {session.totalDiscrepancyQuantity < 0 ? (
                <TrendingDown className="h-5 w-5 text-rose-600" />
              ) : session.totalDiscrepancyQuantity > 0 ? (
                <TrendingUp className="h-5 w-5 text-amber-600" />
              ) : (
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              )}
              <span
                className={
                  session.totalDiscrepancyQuantity < 0
                    ? "text-rose-700"
                    : session.totalDiscrepancyQuantity > 0
                    ? "text-amber-700"
                    : "text-emerald-700"
                }
              >
                {session.totalDiscrepancyQuantity > 0 ? "+" : ""}
                {session.totalDiscrepancyQuantity}
              </span>
            </div>
          </div>

          <div
            className={`rounded-xl p-3 border ${
              session.totalDiscrepancyValueHT === 0
                ? "bg-emerald-50 border-emerald-200"
                : session.totalDiscrepancyValueHT < 0
                ? "bg-rose-50 border-rose-200"
                : "bg-amber-50 border-amber-200"
            }`}
          >
            <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
              {t("Écart financier (HT)", "الفرق بالفلوس")}
            </span>
            <p
              className={`text-xl font-bold mt-0.5 ${
                session.totalDiscrepancyValueHT < 0
                  ? "text-rose-700"
                  : session.totalDiscrepancyValueHT > 0
                  ? "text-amber-700"
                  : "text-emerald-700"
              }`}
            >
              {session.totalDiscrepancyValueHT > 0 ? "+" : ""}
              {formatCurrency(session.totalDiscrepancyValueHT)}
            </p>
          </div>
        </div>
      </div>

      {/* Inventory Counting Table */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/80">
              <TableRow>
                <TableHead className="w-[300px]">{t("Article / Référence", "السلعة")}</TableHead>
                <TableHead className="w-[160px]">{t("Emplacement", "فين كاينة")}</TableHead>
                <TableHead className="w-[120px] text-right">{t("Théorique", "ف التطبيق")}</TableHead>
                <TableHead className="w-[140px] text-center">{t("Compté réel", "حسبتي شحال")}</TableHead>
                <TableHead className="w-[100px] text-right">{t("Écart (u.)", "الفرق")}</TableHead>
                <TableHead className="w-[140px] text-right">{t("Écart valeur (HT)", "الفرق بالفلوس")}</TableHead>
                <TableHead className="w-[220px]">{t("Remarque / Justification", "الشرح")}</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {session.items.map((item) => {
                const isDiscrepant = item.difference !== 0;

                return (
                  <TableRow
                    key={item.productId}
                    className={`transition-colors ${
                      isDiscrepant
                        ? item.difference < 0
                          ? "bg-rose-50/30"
                          : "bg-amber-50/30"
                        : "hover:bg-slate-50/60"
                    }`}
                  >
                    <TableCell>
                      <div>
                        <p className="font-semibold text-slate-900 text-xs">{item.productName}</p>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono mt-0.5">
                          <span>SKU: {item.sku}</span>
                          <span>•</span>
                          <span>{t("Code", "الكود")}: {item.barcode}</span>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell dir="auto" className="text-xs text-slate-600 truncate max-w-[160px]">
                      {item.location}
                    </TableCell>

                    <TableCell className="text-right font-mono font-medium text-xs text-slate-700">
                      {item.expectedQuantity}
                    </TableCell>

                    <TableCell className="text-center">
                      {isCompleted ? (
                        <span className="font-mono font-bold text-xs text-slate-900">
                          {item.countedQuantity}
                        </span>
                      ) : (
                        <Input
                          type="number"
                          min="0"
                          value={item.countedQuantity}
                          onChange={(e) =>
                            onUpdateItem(
                              session.id,
                              item.productId,
                              parseInt(e.target.value) || 0
                            )
                          }
                          className="h-8 w-24 text-center font-bold text-xs mx-auto"
                        />
                      )}
                    </TableCell>

                    <TableCell className="text-right">
                      <span
                        className={`font-bold font-mono text-xs ${
                          item.difference === 0
                            ? "text-slate-400"
                            : item.difference < 0
                            ? "text-rose-600"
                            : "text-amber-600"
                        }`}
                      >
                        {item.difference > 0 ? `+${item.difference}` : item.difference}
                      </span>
                    </TableCell>

                    <TableCell className="text-right font-medium text-xs">
                      <span
                        className={
                          item.financialDifference === 0
                            ? "text-slate-400"
                            : item.financialDifference < 0
                            ? "text-rose-700 font-bold"
                            : "text-amber-700 font-bold"
                        }
                      >
                        {item.financialDifference > 0 ? "+" : ""}
                        {formatCurrency(item.financialDifference)}
                      </span>
                    </TableCell>

                    <TableCell>
                      {isCompleted ? (
                        <span className="text-xs text-slate-500 italic">{item.notes || "—"}</span>
                      ) : (
                        <Input
                          placeholder={t("Motif de l'écart...", "علاش كاين الفرق...")}
                          value={item.notes || ""}
                          onChange={(e) =>
                            onUpdateItem(
                              session.id,
                              item.productId,
                              item.countedQuantity,
                              e.target.value
                            )
                          }
                          className="h-8 text-xs placeholder:text-slate-400"
                        />
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
