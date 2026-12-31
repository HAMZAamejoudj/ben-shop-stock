"use client";

import { Calendar, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { RepairPriority } from "@/types/repairs";
import { getPriorityLabel } from "@/lib/repair-display";
import { useLocale } from "@/lib/i18n";

interface IssueSectionProps {
  reportedIssue: string;
  setReportedIssue: (v: string) => void;
  priority: RepairPriority;
  setPriority: (v: RepairPriority) => void;
  detailedDescription: string;
  setDetailedDescription: (v: string) => void;
  symptoms: string;
  setSymptoms: (v: string) => void;
  requestedRepair: string;
  setRequestedRepair: (v: string) => void;
  initialDiagnosis: string;
  setInitialDiagnosis: (v: string) => void;
}

export function IssueSection({
  reportedIssue,
  setReportedIssue,
  priority,
  setPriority,
  detailedDescription,
  setDetailedDescription,
  symptoms,
  setSymptoms,
  requestedRepair,
  setRequestedRepair,
  initialDiagnosis,
  setInitialDiagnosis,
}: IssueSectionProps) {
  const { t, locale } = useLocale();

  return (
    <Card className="border-slate-200 shadow-2xs">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3.5 px-4 sm:px-5">
        <CardTitle className="text-sm font-bold text-slate-800 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-rose-600" />
            <span>{t("Section E — Panne & Constat", "القسم E — المشكل وأول نظرة")}</span>
          </span>
          <span className="text-xs font-normal text-slate-500">
            {t("Étape 5 sur 7", "5 من 7")}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2 space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Panne déclarée par le client", "شنو قال ليك الكليان")}{" "}
              <span className="text-rose-500">*</span>
            </Label>
            <Input
              placeholder={t(
                "Ex: Ne s'allume plus, surchauffe et s'éteint, écran cassé...",
                "مثلا: ما بقاش كيقلع، كيسخون وكيطفى، الإيكران متهرس…"
              )}
              value={reportedIssue}
              onChange={(e) => setReportedIssue(e.target.value)}
              className="h-9 text-xs border-slate-200 font-medium"
              required
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Priorité :", "مستعجل ولا لا:")}
            </Label>
            <Select
              value={priority}
              onValueChange={(val) => setPriority(val as RepairPriority)}
            >
              <SelectTrigger className="h-9 text-xs border-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low" className="text-xs">
                  {getPriorityLabel("low", locale)}
                </SelectItem>
                <SelectItem value="normal" className="text-xs">
                  {getPriorityLabel("normal", locale)}
                </SelectItem>
                <SelectItem value="urgent" className="text-xs font-semibold text-rose-600">
                  {getPriorityLabel("urgent", locale)}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-1">
          <Label className="text-xs font-semibold text-slate-700">
            {t("Description détaillée :", "الشرح كامل:")}
          </Label>
          <Textarea
            placeholder={t(
              "Contexte de la panne (chute, liquide, coupure courant), fréquence, bruits anormaux...",
              "كيفاش وقع (طاح، دخل ليه الما، كوران)، شحال من مرة، واش كيصوّت…"
            )}
            value={detailedDescription}
            onChange={(e) => setDetailedDescription(e.target.value)}
            className="min-h-[60px] text-xs border-slate-200"
          />
        </div>

        <div className="space-y-1">
          <Label className="text-xs font-semibold text-slate-700">
            {t("Symptômes constatés au comptoir :", "شنو شفتي نتا ف المحل:")}
          </Label>
          <Input
            placeholder={t(
              "Ex: Écran noir, LED clignote 3 fois, ventilateur bruyant...",
              "مثلا: الإيكران كحل، الضو كيشعل 3 مرات، الفونتيلاتور كيدور بزاف…"
            )}
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            className="h-8 text-xs border-slate-200"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Intervention demandée :", "شنو طلب منك الكليان:")}
            </Label>
            <Input
              placeholder={t(
                "Ex: Réparation circuit charge, remplacement dalle...",
                "مثلا: صاوب سيركوي ديال الشارج، بدّل الإيكران…"
              )}
              value={requestedRepair}
              onChange={(e) => setRequestedRepair(e.target.value)}
              className="h-8 text-xs border-slate-200"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Premier constat technique :", "أول نظرة ديالك:")}
            </Label>
            <Input
              placeholder={t(
                "Ex: Probable court-circuit sur ligne 5V, dalle HS...",
                "مثلا: يمكن كور سيركوي، الإيكران خاسر…"
              )}
              value={initialDiagnosis}
              onChange={(e) => setInitialDiagnosis(e.target.value)}
              className="h-8 text-xs border-slate-200"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface ScheduleSectionProps {
  technician: string;
  setTechnician: (v: string) => void;
  technicians: string[];
  receptionDate: string;
  setReceptionDate: (v: string) => void;
  expectedDiagnosisDate: string;
  setExpectedDiagnosisDate: (v: string) => void;
  estimatedDeliveryDate: string;
  setEstimatedDeliveryDate: (v: string) => void;
  internalNotes: string;
  setInternalNotes: (v: string) => void;
}

export function ScheduleSection({
  technician,
  setTechnician,
  technicians,
  receptionDate,
  setReceptionDate,
  expectedDiagnosisDate,
  setExpectedDiagnosisDate,
  estimatedDeliveryDate,
  setEstimatedDeliveryDate,
  internalNotes,
  setInternalNotes,
}: ScheduleSectionProps) {
  const { t } = useLocale();

  return (
    <Card className="border-slate-200 shadow-2xs">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3.5 px-4 sm:px-5">
        <CardTitle className="text-sm font-bold text-slate-800 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-blue-600" />
            <span>{t("Section F — Affectation & Délais", "القسم F — شكون غادي يصاوبو وإمتا")}</span>
          </span>
          <span className="text-xs font-normal text-slate-500">
            {t("Étape 6 sur 7", "6 من 7")}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Technicien assigné", "شكون غادي يصاوبو")}{" "}
              <span className="text-rose-500">*</span>
            </Label>
            <Select value={technician} onValueChange={setTechnician}>
              <SelectTrigger className="h-9 text-xs border-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {technicians.map((tech) => (
                  <SelectItem key={tech} value={tech} className="text-xs">
                    {tech}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Date de réception :", "وصل نهار:")}
            </Label>
            <Input
              type="date"
              value={receptionDate}
              onChange={(e) => setReceptionDate(e.target.value)}
              className="h-9 text-xs font-mono border-slate-200"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Diagnostic prévu :", "غادي نشوفوه نهار:")}
            </Label>
            <Input
              type="date"
              value={expectedDiagnosisDate}
              onChange={(e) => setExpectedDiagnosisDate(e.target.value)}
              className="h-9 text-xs font-mono border-slate-200"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Livraison estimée :", "غادي يخرج نهار:")}
            </Label>
            <Input
              type="date"
              value={estimatedDeliveryDate}
              onChange={(e) => setEstimatedDeliveryDate(e.target.value)}
              className="h-9 text-xs font-mono border-slate-200"
            />
          </div>
        </div>

        <div className="space-y-1">
          <Label className="text-xs font-semibold text-slate-700">
            {t("Notes internes (atelier uniquement) :", "ملاحظات داخلية (غير ليك):")}
          </Label>
          <Textarea
            placeholder={t(
              "Informations réservées aux techniciens...",
              "معلومات غير ليك وللريباراتور…"
            )}
            value={internalNotes}
            onChange={(e) => setInternalNotes(e.target.value)}
            className="min-h-[50px] text-xs border-slate-200"
          />
        </div>
      </CardContent>
    </Card>
  );
}
