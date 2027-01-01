"use client";

import { ReceiptLogo } from "@/components/layout/brand-logo";
import { ScannableBarcode } from "@/components/shared/scannable-barcode";
import { formatCurrency, formatDate } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { getDeviceTypeLabel } from "@/lib/repair-display";
import type { RepairRecord } from "@/types/repairs";
import { SHOP } from "@/lib/shop";

export function RepairReceiptA4({ repair }: { repair: RepairRecord }) {
  const { t, locale } = useLocale();

  return (
    <div
      id="printable-receipt"
      className="w-full max-w-3xl bg-white text-slate-900 p-8 sm:p-10 border border-slate-200 shadow-lg rounded-xl print:border-none print:shadow-none print:p-0 print:m-0 print:max-w-none text-xs space-y-6"
    >
      <div className="flex justify-between items-start pb-4 border-b-2 border-slate-900">
        <div className="space-y-1">
          <ReceiptLogo width={230} className="mb-1.5" />
          <p className="text-xs font-semibold text-slate-700">
            {t(
              "Atelier Spécialisé Informatique, Smartphones & Micro-soudure",
              "متخصصين ف البيسيات، التيليفونات والميكرو سودير"
            )}
          </p>
          <p className="text-[11px] text-slate-600">
            {t(
              [SHOP.domain && `Site web : https://${SHOP.domain}`, SHOP.phone && `Tél SAV : ${SHOP.phone}`].filter(Boolean).join(" • "),
              [SHOP.domain && `الموقع: https://${SHOP.domain}`, SHOP.phone && `التيليفون: ${SHOP.phone}`].filter(Boolean).join(" • ")
            )}
          </p>
          <p className="text-[10px] text-slate-500 font-mono">
            {t(
              "Magasin Principal, Casablanca • ICE : 002345678000091",
              "المحل الكبير، الدار البيضا • ICE: 002345678000091"
            )}
          </p>
        </div>

        <div className="text-right space-y-1">
          <div className="bg-slate-900 text-white px-3 py-1 rounded font-mono font-bold text-base inline-block">
            {repair.repairNumber}
          </div>
          <div className="text-[11px] text-slate-500 font-mono block">
            Réf : {repair.id}
          </div>
          <div className="text-[11px] text-slate-600">
            {t("Dépôt le :", "وصل نهار:")}{" "}
            <strong>{formatDate(repair.receptionDate, "short")}</strong>
          </div>
        </div>
      </div>

      <div className="bg-slate-100 p-2.5 rounded-lg text-center font-bold text-xs uppercase tracking-wider text-slate-800">
        {t(
          "Bon de Prise en Charge Atelier — Ordre de Réparation",
          "تشيكي ديال الريباراسيون"
        )}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1.5">
          <span className="font-bold text-slate-900 block pb-1 border-b border-slate-200 text-xs uppercase">
            {t("Coordonnées Client", "معلومات الكليان")}
          </span>
          <div>
            <span className="text-slate-500">{t("Nom / Raison :", "السمية:")}</span>{" "}
            <strong className="text-slate-900">{repair.customer.name}</strong>
          </div>
          <div>
            <span className="text-slate-500">{t("Téléphone :", "التيليفون:")}</span>{" "}
            <span className="font-mono font-semibold">{repair.customer.phone}</span>
          </div>
          {repair.customer.email && (
            <div>
              <span className="text-slate-500">{t("Email :", "الإيميل:")}</span>{" "}
              {repair.customer.email}
            </div>
          )}
          {repair.customer.address && (
            <div>
              <span className="text-slate-500">{t("Adresse :", "المدينة:")}</span>{" "}
              {repair.customer.address}
            </div>
          )}
        </div>

        <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-1.5">
          <span className="font-bold text-slate-900 block pb-1 border-b border-slate-200 text-xs uppercase">
            {t("Matériel Déposé", "الجهاز اللي خلّاه")}
          </span>
          <div>
            <span className="text-slate-500">{t("Type :", "النوع:")}</span>{" "}
            <strong className="text-slate-900">
              {getDeviceTypeLabel(repair.device.type, locale)}
            </strong>
          </div>
          <div>
            <span className="text-slate-500">
              {t("Marque / Modèle :", "الماركة والموديل:")}
            </span>{" "}
            <strong className="text-slate-900">{repair.device.brand} {repair.device.model}</strong>
          </div>
          {repair.device.serialNumber && (
            <div>
              <span className="text-slate-500">S/N :</span>{" "}
              <span className="font-mono">{repair.device.serialNumber}</span>
            </div>
          )}
          {repair.device.imei && (
            <div>
              <span className="text-slate-500">IMEI :</span>{" "}
              <span className="font-mono">{repair.device.imei}</span>
            </div>
          )}
        </div>
      </div>

      <div className="p-3.5 rounded-xl border border-slate-200 space-y-2">
        <span className="font-bold text-slate-900 block text-xs uppercase">
          {t("Panne Déclarée & Constat Technique", "المشكل وشنو لقينا")}
        </span>
        <div className="p-2.5 bg-slate-50 rounded-lg">
          <span className="font-semibold text-slate-800">
            {t("Motif du dépôt :", "شنو قال ليك:")}
          </span>{" "}
          <span className="text-slate-900">{repair.issue.reportedIssue}</span>
        </div>
        {repair.issue.detailedDescription && (
          <p className="text-[11px] text-slate-600">
            {t("Détails :", "الشرح:")} {repair.issue.detailedDescription}
          </p>
        )}
        {repair.issue.technicianDiagnosis && (
          <div className="p-2.5 bg-blue-50/60 border border-blue-100 rounded-lg">
            <span className="font-semibold text-blue-900">
              {t("Constat initial :", "أول نظرة:")}
            </span>{" "}
            <span className="text-blue-950">{repair.issue.technicianDiagnosis}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-1">
          <span className="font-semibold text-slate-800 block">
            {t("État physique à la réception :", "حالة الجهاز ملي وصل:")}
          </span>
          <ul className="list-disc list-inside text-[11px] text-slate-600 space-y-0.5">
            <li>{t("Écran :", "الإيكران:")} {repair.device.condition.screenCondition}</li>
            <li>{t("Châssis :", "الشاسي:")} {repair.device.condition.chassisCondition}</li>
            <li>{t("Batterie :", "البطارية:")} {repair.device.condition.batteryCondition}</li>
            <li>
              {t("S'allume au dépôt :", "كان كيشعل ملي وصل:")}{" "}
              {repair.device.condition.poweredOnAtIntake
                ? t("Oui", "إيه")
                : t("Non", "لا")}
            </li>
            {repair.device.condition.visibleDamage && (
              <li>
                {t("Dommages visibles :", "العطب اللي كيبان:")}{" "}
                {repair.device.condition.visibleDamage}
              </li>
            )}
          </ul>
        </div>

        <div className="space-y-1">
          <span className="font-semibold text-slate-800 block">
            {t("Accessoires remis :", "الحوايج اللي خلّا:")}
          </span>
          <div className="text-[11px] text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
            {repair.accessories.items.length > 0
              ? repair.accessories.items.join(", ")
              : t("Aucun accessoire déposé", "ما خلّا حتى حاجة")}
            {repair.accessories.notes && (
              <span className="block text-slate-500 mt-1 italic">
                Notes : {repair.accessories.notes}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/40 space-y-2">
        <div className="flex justify-between items-center text-xs">
          <span>{t("Devis estimatif TTC :", "الثمن التقريبي:")}</span>
          <span className="font-mono font-bold tabular-nums text-sm text-slate-900">
            {formatCurrency(repair.currentQuote.totalTTC)}
          </span>
        </div>
        <div className="flex justify-between items-center text-xs text-emerald-700">
          <span>{t("Acompte encaissé :", "الأفانس اللي خلّص:")}</span>
          <span className="font-mono font-bold tabular-nums">
            {formatCurrency(repair.depositReceived)}
          </span>
        </div>
        <div className="flex justify-between items-center text-xs font-bold pt-1.5 border-t border-slate-200">
          <span>{t("Solde restant estimé :", "باقي عليه تقريبا:")}</span>
          <span className="font-mono font-extrabold tabular-nums text-blue-700">
            {formatCurrency(repair.remainingBalance)}
          </span>
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <div className="flex flex-col items-center justify-center space-y-1">
          <ScannableBarcode value={repair.repairNumber} height={46} barWidth={1.8} fontSize={13} />
          <span className="text-[9px] text-slate-500">
            {t(
              "Code-barres de suivi atelier à scanner en caisse",
              "سكاني هاد الكود ف المحل باش تلقا الدوسي"
            )}
          </span>
        </div>

        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[9px] text-slate-500 space-y-1 leading-relaxed">
          <strong className="text-slate-700 block">
            {t("Conditions Générales de Prise en Charge :", "الشروط:")}
          </strong>
          <p>
            {t(
              "1. Tout appareil non retiré dans un délai de 3 mois après notification de mise à disposition sera considéré comme abandonné.",
              "1. إلا بقا الجهاز 3 شهور من بعد ما عيّطنا ليك وما جيتيش تهزّو، كنعتبروه متخلّى عليه."
            )}
          </p>
          <p>
            {t(
              "2. Le client s'engage à avoir effectué une sauvegarde complète de ses données personnelles avant le dépôt.",
              "2. خاصك تسيفي الداتا ديالك (تصاور، كونطاكات…) قبل ما تخلّي الجهاز ف المحل."
            )}
          </p>
          <p>
            {t(
              "3. Les pièces remplacées bénéficient d'une garantie atelier de 3 mois (pièce et main d'œuvre), hors casse ou oxydation ultérieure.",
              "3. القطع اللي كنبدلو عندها ݣارانتي 3 شهور — القطعة واليد العاملة (ما كتدخلش الطيحة ولا الما)."
            )}
          </p>
          <p>
            {t(
              "4. Ce bon de prise en charge tient lieu d'original et est exigé lors de la restitution ou de toute réclamation.",
              "4. هاد التشيكي هو الأصلي — خاصك تجيبو معاك باش تهزّ الجهاز ولا تشتكي."
            )}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 pt-4">
          <div className="border-t border-slate-300 pt-1 text-center">
            <span className="text-[10px] font-semibold text-slate-700 block">
              {t("Signature du Client", "التوقيع ديال الكليان")}
            </span>
            <div className="h-14 flex items-end justify-center text-[10px] text-slate-400 italic">
              {t('(Mention "Lu et approuvé")', "(كتب «موافق» وسيني)")}
            </div>
          </div>

          <div className="border-t border-slate-300 pt-1 text-center">
            <span className="text-[10px] font-semibold text-slate-700 block">
              {t(`Visa Réception Atelier ${SHOP.name}`, `توقيع المحل ${SHOP.name}`)}
            </span>
            <div className="h-14 flex items-end justify-center text-[10px] text-slate-700 font-medium">
              {repair.technician}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
