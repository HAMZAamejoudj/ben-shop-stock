"use client";

import { User, Laptop } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { TabsContent } from "@/components/ui/tabs";
import type { RepairRecord } from "@/types/repairs";
import { getDeviceTypeLabel } from "@/lib/repair-display";
import { useLocale } from "@/lib/i18n";

export function RepairOverviewTab({ repair }: { repair: RepairRecord }) {
  const { t, locale } = useLocale();

  return (
    <TabsContent value="overview" className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Details Card */}
        <Card className="border-slate-200 shadow-2xs">
          <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/50">
            <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
              <User className="h-4 w-4 text-blue-600" />
              <span>{t("Informations Client", "الكليان")}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-500">
                {t("Nom complet :", "سمية الكليان:")}
              </span>
              <span className="font-bold text-slate-900">{repair.customer.name}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">
                {t("Téléphone :", "التيليفون:")}
              </span>
              <span className="font-mono font-semibold text-slate-800">
                {repair.customer.phone}
              </span>
            </div>
            {repair.customer.whatsapp && (
              <div className="flex justify-between items-center">
                <span className="text-slate-500">WhatsApp :</span>
                <span className="font-mono text-emerald-700">
                  {repair.customer.whatsapp}
                </span>
              </div>
            )}
            {repair.customer.email && (
              <div className="flex justify-between items-center">
                <span className="text-slate-500">{t("Email :", "الإيميل:")}</span>
                <span className="text-slate-700">{repair.customer.email}</span>
              </div>
            )}
            {repair.customer.address && (
              <div className="flex justify-between items-center">
                <span className="text-slate-500">
                  {t("Adresse / Ville :", "العنوان / المدينة:")}
                </span>
                <span className="text-slate-700">{repair.customer.address}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Device Details Card */}
        <Card className="border-slate-200 shadow-2xs">
          <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/50">
            <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
              <Laptop className="h-4 w-4 text-blue-600" />
              <span>{t("Matériel déposé", "الجهاز اللي خلّاه")}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-500">
                {t("Type d'appareil :", "نوع الجهاز:")}
              </span>
              <span className="font-semibold text-slate-800">
                {getDeviceTypeLabel(repair.device.type, locale)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">
                {t("Marque & Modèle :", "الماركة والموديل:")}
              </span>
              <span className="font-bold text-slate-900">
                {repair.device.brand} {repair.device.model}
              </span>
            </div>
            {repair.device.serialNumber && (
              <div className="flex justify-between items-center">
                <span className="text-slate-500">
                  {t("N° de série (S/N) :", "رقم السيري (S/N):")}
                </span>
                <span className="font-mono font-semibold text-slate-800">
                  {repair.device.serialNumber}
                </span>
              </div>
            )}
            {repair.device.imei && (
              <div className="flex justify-between items-center">
                <span className="text-slate-500">IMEI:</span>
                <span className="font-mono font-semibold text-blue-700">
                  {repair.device.imei}
                </span>
              </div>
            )}
            {repair.device.color && (
              <div className="flex justify-between items-center">
                <span className="text-slate-500">{t("Couleur :", "اللون:")}</span>
                <span className="text-slate-700">{repair.device.color}</span>
              </div>
            )}
            <div className="flex justify-between items-center">
              <span className="text-slate-500">
                {t("Sous garantie :", "مازال ف الݣارانتي:")}
              </span>
              <Badge variant="outline" className="text-[10px]">
                {repair.device.warranty
                  ? t("Oui (Garantie)", "إيه، مازال")
                  : t("Non (Hors garantie)", "لا، خرج من الݣارانتي")}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Condition & Accessories Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-slate-200 shadow-2xs">
          <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/50">
            <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              {t("État physique à la réception", "حالة الجهاز ملي وصل")}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-2.5 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-500">{t("Écran :", "الإيكران:")}</span>
              <span className="font-medium text-slate-900">
                {repair.device.condition.screenCondition}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">{t("Châssis :", "الشاسي:")}</span>
              <span className="font-medium text-slate-900">
                {repair.device.condition.chassisCondition}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">{t("Batterie :", "البطارية:")}</span>
              <span className="font-medium text-slate-900">
                {repair.device.condition.batteryCondition}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">
                {t("Charge / Connectique :", "بلاصة الشارجور:")}
              </span>
              <span className="font-medium text-slate-900">
                {repair.device.condition.chargingCondition}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">
                {t("S'allumait au dépôt :", "كان كيشعل ملي وصل:")}
              </span>
              <Badge
                variant="outline"
                className={`text-[10px] ${
                  repair.device.condition.poweredOnAtIntake
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-slate-100 text-slate-600 border-slate-200"
                }`}
              >
                {repair.device.condition.poweredOnAtIntake
                  ? t("Oui", "إيه")
                  : t("Non", "لا")}
              </Badge>
            </div>
            {repair.device.condition.visibleDamage && (
              <div className="pt-2 border-t border-slate-100">
                <span className="text-slate-500 block mb-0.5">
                  {t("Dommages visibles :", "العطب اللي كيبان:")}
                </span>
                <p className="text-slate-800 bg-slate-50 p-2 rounded-lg">
                  {repair.device.condition.visibleDamage}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-2xs">
          <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/50">
            <CardTitle className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              {t(
                "Accessoires & Panne déclarée",
                "واش خلّا شي حاجة معاه، وشنو المشكل"
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3 text-xs">
            <div>
              <span className="text-slate-500 font-semibold block mb-1">
                {t("Accessoires déposés :", "الحوايج اللي خلّا معاه:")}
              </span>
              {repair.accessories.items.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {repair.accessories.items.map((acc) => (
                    <Badge
                      key={acc}
                      variant="secondary"
                      className="text-[11px] bg-slate-100 text-slate-800"
                    >
                      {acc}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 italic">
                  {t("Aucun accessoire laissé avec l'appareil.", "ما خلّا حتى حاجة.")}
                </p>
              )}
              {repair.accessories.notes && (
                <p className="text-slate-600 text-[11px] mt-1 italic">
                  Notes : {repair.accessories.notes}
                </p>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100">
              <span className="text-slate-500 font-semibold block mb-1">
                {t("Panne déclarée :", "شنو قال ليك:")}
              </span>
              <p className="text-slate-900 font-medium bg-rose-50/60 border border-rose-100 p-2.5 rounded-lg">
                {repair.issue.reportedIssue}
              </p>
            </div>

            {repair.issue.detailedDescription && (
              <div>
                <span className="text-slate-500 block mb-0.5">
                  {t("Description détaillée :", "الشرح كامل:")}
                </span>
                <p className="text-slate-700 leading-relaxed">
                  {repair.issue.detailedDescription}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </TabsContent>
  );
}
