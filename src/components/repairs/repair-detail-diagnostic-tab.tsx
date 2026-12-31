"use client";

import { CheckSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { TabsContent } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { formatDateTime } from "@/lib/formatters";
import type { RepairRecord } from "@/types/repairs";
import { useLocale } from "@/lib/i18n";

interface RepairDiagnosticTabProps {
  repair: RepairRecord;
  completedChecklist: number;
  totalChecklist: number;
  checklistPercent: number;
  onToggleChecklist: (repairId: string, itemId: string, checked: boolean, actor: string) => void;
}

export function RepairDiagnosticTab({
  repair,
  completedChecklist,
  totalChecklist,
  checklistPercent,
  onToggleChecklist,
}: RepairDiagnosticTabProps) {
  const { t } = useLocale();

  return (
    <TabsContent value="diagnostic" className="space-y-6">
      <Card className="border-slate-200 shadow-2xs">
        <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/50">
          <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between">
            <span>{t("Constat Technique", "شنو لقا الريباراتور")}</span>
            {repair.issue.diagnosticDate && (
              <span className="text-[11px] text-slate-500 font-normal">
                {t("Effectué le", "تدار نهار")}{" "}
                {formatDateTime(repair.issue.diagnosticDate)}
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-3 text-xs">
          <div>
            <span className="font-semibold text-slate-700 block mb-1">
              {t("Diagnostic du technicien :", "شنو لقا الريباراتور:")}
            </span>
            <p className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-medium leading-relaxed">
              {repair.issue.technicianDiagnosis ||
                t(
                  "En attente de diagnostic approfondi au banc de test.",
                  "مازال كنتسناو الفحص الكامل."
                )}
            </p>
          </div>

          {repair.issue.technicianRecommendations && (
            <div>
              <span className="font-semibold text-slate-700 block mb-1">
                {t("Recommandations :", "شنو كينصح:")}
              </span>
              <p className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 text-blue-900 leading-relaxed">
                {repair.issue.technicianRecommendations}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Interactive Checklist */}
      <Card className="border-slate-200 shadow-2xs">
        <CardHeader className="py-3.5 px-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-blue-600" />
              <span>
                {t(
                  "Checklist de contrôle technique",
                  "الليستة ديال الحوايج اللي خاصك تجرّب"
                )}
              </span>
            </CardTitle>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-700">
                {completedChecklist} / {totalChecklist}{" "}
                {t("validés", "تجرّبو")}
              </span>
              <Badge
                variant="outline"
                className={`text-xs font-bold ${
                  checklistPercent === 100
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-blue-50 text-blue-700 border-blue-200"
                }`}
              >
                {checklistPercent}%
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4 space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {repair.checklist.map((item) => (
              <div
                key={item.id}
                onClick={() =>
                  onToggleChecklist(
                    repair.id,
                    item.id,
                    !item.checked,
                    repair.technician
                  )
                }
                className={`flex items-start gap-2.5 p-2.5 rounded-xl border transition-all cursor-pointer ${
                  item.checked
                    ? "bg-emerald-50/70 border-emerald-200 text-slate-900"
                    : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                }`}
              >
                <Checkbox
                  checked={item.checked}
                  onCheckedChange={(checked) =>
                    onToggleChecklist(
                      repair.id,
                      item.id,
                      Boolean(checked),
                      repair.technician
                    )
                  }
                  className="mt-0.5"
                />
                <div className="flex-1 min-w-0">
                  <span className={`text-xs font-medium ${item.checked ? "line-through text-slate-500" : ""}`}>
                    {item.label}
                  </span>
                  {item.checked && item.checkedAt && (
                    <div className="text-[10px] text-emerald-700 mt-0.5">
                      {t("Validé le", "تجرّب نهار")} {formatDateTime(item.checkedAt)}{" "}
                      {t("par", "من طرف")} {item.checkedBy}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </TabsContent>
  );
}
