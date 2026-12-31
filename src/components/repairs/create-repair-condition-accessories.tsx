"use client";

import { ShieldAlert, Camera, Paperclip } from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { useLocale } from "@/lib/i18n";

const ACCESSORY_OPTIONS = [
  { id: "Chargeur secteur", labelFr: "Chargeur secteur", labelDarija: "شارجور" },
  { id: "Sacoche / Housse", labelFr: "Sacoche / Housse", labelDarija: "ساكوش ولا كوك" },
  { id: "Câble USB", labelFr: "Câble USB", labelDarija: "كابل USB" },
  { id: "Coque de protection", labelFr: "Coque de protection", labelDarija: "كوك ديال الحماية" },
  { id: "Carte mémoire SD", labelFr: "Carte mémoire SD", labelDarija: "كارط ميموار SD" },
  { id: "Carte SIM", labelFr: "Carte SIM", labelDarija: "كارط SIM" },
  { id: "Batterie externe", labelFr: "Batterie externe", labelDarija: "باطري إكسترن" },
  { id: "Boîte d'origine", labelFr: "Boîte d'origine", labelDarija: "الكارطونة الأصلية" },
];

interface ConditionSectionProps {
  screenCondition: string;
  setScreenCondition: (v: string) => void;
  chassisCondition: string;
  setChassisCondition: (v: string) => void;
  batteryCondition: string;
  setBatteryCondition: (v: string) => void;
  buttonsCondition: string;
  setButtonsCondition: (v: string) => void;
  chargingCondition: string;
  setChargingCondition: (v: string) => void;
  poweredOnAtIntake: boolean;
  setPoweredOnAtIntake: (v: boolean) => void;
  visibleDamage: string;
  setVisibleDamage: (v: string) => void;
  otherObservations: string;
  setOtherObservations: (v: string) => void;
}

export function ConditionSection({
  screenCondition,
  setScreenCondition,
  chassisCondition,
  setChassisCondition,
  batteryCondition,
  setBatteryCondition,
  buttonsCondition,
  setButtonsCondition,
  chargingCondition,
  setChargingCondition,
  poweredOnAtIntake,
  setPoweredOnAtIntake,
  visibleDamage,
  setVisibleDamage,
  otherObservations,
  setOtherObservations,
}: ConditionSectionProps) {
  const { t } = useLocale();

  return (
    <Card className="border-slate-200 shadow-2xs">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3.5 px-4 sm:px-5">
        <CardTitle className="text-sm font-bold text-slate-800 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-blue-600" />
            <span>{t("Section C — État physique à l'accueil", "القسم C — حالة الجهاز ملي وصل")}</span>
          </span>
          <span className="text-xs font-normal text-slate-500">
            {t("Étape 3 sur 7", "3 من 7")}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
        <div className="p-3 rounded-xl bg-blue-50/80 border border-blue-200 text-blue-900 text-xs flex items-start gap-2.5">
          <ShieldAlert className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
          <div>
            {t(
              <>
                <strong>Sécurité & Confidentialité :</strong> Ne demandez pas et ne notez jamais le code PIN, mot de passe ou schéma de déverrouillage du client.
              </>,
              <>
                <strong>الأمان والسرية:</strong> ما تطلبش من الكليان الكود، الموط دو پاس ولا الشيما ديال الحل، وما تكتبهومش هنا.
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Écran :", "الإيكران:")}
            </Label>
            <Select value={screenCondition} onValueChange={setScreenCondition}>
              <SelectTrigger className="h-9 text-xs border-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Intact" className="text-xs">
                  {t("Intact", "ما فيه والو")}
                </SelectItem>
                <SelectItem value="Rayures légères" className="text-xs">
                  {t("Rayures légères", "شوية ديال الخدوش عادي")}
                </SelectItem>
                <SelectItem value="Vitre fissurée" className="text-xs">
                  {t("Vitre fissurée (tactile OK)", "الزاج مشقوق (التاكتيل خدام)")}
                </SelectItem>
                <SelectItem value="Dalle OLED/LCD brisée" className="text-xs">
                  {t("Dalle OLED/LCD brisée (taches/lignes)", "الإيكران متهرس (بقع ولا خطوط)")}
                </SelectItem>
                <SelectItem value="Écran noir" className="text-xs">
                  {t("Écran noir / sans affichage", "الإيكران كحل، ما كيورّي والو")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Châssis :", "الشاسي:")}
            </Label>
            <Select value={chassisCondition} onValueChange={setChassisCondition}>
              <SelectTrigger className="h-9 text-xs border-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Bon état" className="text-xs">
                  {t("Bon état", "حالة مزيانة")}
                </SelectItem>
                <SelectItem value="Traces d'usure normales" className="text-xs">
                  {t("Traces d'usure normales", "شوية ديال التهراس عادي")}
                </SelectItem>
                <SelectItem value="Coins enfoncés / Chocs" className="text-xs">
                  {t("Coins enfoncés / Chocs", "الركنات داخلين من ضربة")}
                </SelectItem>
                <SelectItem value="Châssis voilé / Tordu" className="text-xs">
                  {t("Châssis voilé / Tordu", "الشاسي معوّج")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Batterie :", "البطارية:")}
            </Label>
            <Select value={batteryCondition} onValueChange={setBatteryCondition}>
              <SelectTrigger className="h-9 text-xs border-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Normale" className="text-xs">
                  {t("Normale", "عادية")}
                </SelectItem>
                <SelectItem value="Faible autonomie" className="text-xs">
                  {t("Faible autonomie", "ما كتقادش بزاف")}
                </SelectItem>
                <SelectItem value="Gonflée" className="text-xs">
                  {t("Batterie gonflée (urgent)", "البطارية منفوخة (مستعجل)")}
                </SelectItem>
                <SelectItem value="Hors service" className="text-xs">
                  {t("Batterie HS / non détectée", "البطارية خاسرة ولا ما كتبانش")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Boutons / Clavier :", "البوطونات:")}
            </Label>
            <Select value={buttonsCondition} onValueChange={setButtonsCondition}>
              <SelectTrigger className="h-9 text-xs border-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Fonctionnels" className="text-xs">
                  {t("Tous fonctionnels", "كاملين خدامين")}
                </SelectItem>
                <SelectItem value="Bouton Power dur" className="text-xs">
                  {t("Bouton Power dur / enfoncé", "بوطون الطفي قاسح ولا داخل")}
                </SelectItem>
                <SelectItem value="Volume HS" className="text-xs">
                  {t("Boutons volume défectueux", "بوطونات الصوت خاسرين")}
                </SelectItem>
                <SelectItem value="Clavier défaillant" className="text-xs">
                  {t("Touches clavier manquantes / bloquées", "بوطونات الكلافيي ناقصين ولا مقفولين")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Charge / Connectique :", "بلاصة الشارجور:")}
            </Label>
            <Select value={chargingCondition} onValueChange={setChargingCondition}>
              <SelectTrigger className="h-9 text-xs border-slate-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Fonctionnelle" className="text-xs">
                  {t("Charge normale", "كيشرجي عادي")}
                </SelectItem>
                <SelectItem value="Faux contact port" className="text-xs">
                  {t("Faux contact sur le port", "البورط كيقطع")}
                </SelectItem>
                <SelectItem value="Ne charge pas" className="text-xs">
                  {t("Ne charge pas du tout", "ما كيشرجيش بالمرة")}
                </SelectItem>
                <SelectItem value="Port cassé" className="text-xs">
                  {t("Connecteur arraché / cassé", "البورط متقلّع ولا متهرس")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center space-x-2 pt-1">
          <Checkbox
            id="dev-power"
            checked={poweredOnAtIntake}
            onCheckedChange={(c) => setPoweredOnAtIntake(Boolean(c))}
          />
          <Label
            htmlFor="dev-power"
            className="text-xs font-semibold text-slate-800 cursor-pointer"
          >
            {t(
              "L'appareil s'allume et fonctionne au dépôt",
              "الجهاز كان كيشعل وكيخدم ملي وصل للمحل"
            )}
          </Label>
        </div>

        <div className="space-y-1">
          <Label className="text-xs font-semibold text-slate-700">
            {t("Dommages visibles :", "العطب اللي كيبان:")}
          </Label>
          <Input
            placeholder={t(
              "Ex: Fissure angle droit, rayure capot arrière...",
              "مثلا: شقّ ف الركنة اليمنى، خدش ف الغطا ديال اللور…"
            )}
            value={visibleDamage}
            onChange={(e) => setVisibleDamage(e.target.value)}
            className="h-9 text-xs border-slate-200"
          />
        </div>

        <div className="space-y-1">
          <Label className="text-xs font-semibold text-slate-700">
            {t("Autres observations :", "ملاحظات أخرى:")}
          </Label>
          <Textarea
            placeholder={t(
              "Autres remarques constatées contradictoirement avec le client...",
              "ملاحظات أخرى على حالة الجهاز، شفتيها مع الكليان…"
            )}
            value={otherObservations}
            onChange={(e) => setOtherObservations(e.target.value)}
            className="min-h-[50px] text-xs border-slate-200"
          />
        </div>
      </CardContent>
    </Card>
  );
}

interface AccessoriesSectionProps {
  selectedAccessories: string[];
  onToggleAccessory: (id: string) => void;
  accessoriesNotes: string;
  setAccessoriesNotes: (v: string) => void;
}

export function AccessoriesSection({
  selectedAccessories,
  onToggleAccessory,
  accessoriesNotes,
  setAccessoriesNotes,
}: AccessoriesSectionProps) {
  const { t } = useLocale();

  return (
    <Card className="border-slate-200 shadow-2xs">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3.5 px-4 sm:px-5">
        <CardTitle className="text-sm font-bold text-slate-800 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Paperclip className="h-4 w-4 text-blue-600" />
            <span>{t("Section D — Accessoires remis", "القسم D — الحوايج اللي خلّا معاه")}</span>
          </span>
          <span className="text-xs font-normal text-slate-500">
            {t("Étape 4 sur 7", "4 من 7")}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 space-y-3 text-xs">
        <p className="text-slate-500">
          {t(
            "Cochez les accessoires laissés avec l'appareil. Ils figureront sur le bon de prise en charge :",
            "عمّر الخانات ديال الحوايج اللي خلّا معاه. غادي يتكتبو ف التشيكي:"
          )}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {ACCESSORY_OPTIONS.map((acc) => {
            const isChecked = selectedAccessories.includes(acc.id);
            return (
              <div
                key={acc.id}
                onClick={() => onToggleAccessory(acc.id)}
                className={`flex items-center space-x-2 p-2.5 rounded-xl border transition-all cursor-pointer ${
                  isChecked
                    ? "bg-blue-50/80 border-blue-500 font-semibold text-blue-900"
                    : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                }`}
              >
                <Checkbox
                  id={`acc-${acc.id}`}
                  checked={isChecked}
                  onCheckedChange={() => onToggleAccessory(acc.id)}
                />
                <Label
                  htmlFor={`acc-${acc.id}`}
                  className="text-xs cursor-pointer select-none"
                >
                  {t(acc.labelFr, acc.labelDarija)}
                </Label>
              </div>
            );
          })}
        </div>

        <div className="space-y-1 pt-1">
          <Label className="text-xs text-slate-600">
            {t(
              "Précisions sur les accessoires (marque, état) :",
              "تفاصيل على الحوايج (الماركة، الحالة):"
            )}
          </Label>
          <Input
            placeholder={t(
              "Ex: Chargeur Apple USB-C 30W blanc, sacoche HP noire...",
              "مثلا: شارجور Apple USB-C 30W بيض، ساكوش HP كحلة…"
            )}
            value={accessoriesNotes}
            onChange={(e) => setAccessoriesNotes(e.target.value)}
            className="h-8 text-xs border-slate-200"
          />
        </div>
      </CardContent>
    </Card>
  );
}
