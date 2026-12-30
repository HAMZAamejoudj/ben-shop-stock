"use client";

import { ReceiptLogo } from "@/components/layout/brand-logo";
import { useLocale } from "@/lib/i18n";
import type { ShopSettings } from "@/stores/shop-settings-store";

/**
 * معاينة ديال التشيكي، كتتبدّل مع الإعدادات ف الوقت.
 *
 * ماشي هي الكومبوزان اللي كتطبع — هادي غير باش مول المحل يشوف
 * شنو غادي يخرج من الطابعة قبل ما يطبع ورقة.
 */
export function ReceiptPreview({ settings }: { settings: ShopSettings }) {
  const { t } = useLocale();
  const is80 = settings.receiptWidth === "80mm";

  const legalLine = [
    settings.ice && `ICE: ${settings.ice}`,
    settings.taxId && `IF: ${settings.taxId}`,
    settings.rc && `RC: ${settings.rc}`,
  ]
    .filter(Boolean)
    .join(" • ");

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {t("Aperçu", "المعاينة")}
      </p>

      <div className="flex justify-center rounded-2xl bg-slate-100 p-5">
        <div
          dir="ltr"
          style={{ width: is80 ? 300 : 230 }}
          className="select-none rounded-sm bg-white p-4 font-mono text-[11px] leading-snug text-black shadow-md"
        >
          <div className="space-y-1 border-b border-black pb-2.5 text-center">
            {settings.receiptShowLogo ? (
              <div className="flex justify-center pb-0.5">
                <ReceiptLogo width={is80 ? 170 : 135} />
              </div>
            ) : (
              <p className="font-sans text-sm font-bold">
                {settings.tradeName || "—"}
              </p>
            )}

            {settings.activity && (
              <p className="font-sans text-[10px] leading-tight text-slate-800">
                {settings.activity}
              </p>
            )}
            {settings.website && (
              <p className="font-sans text-[9px] text-slate-700">
                {settings.website}
              </p>
            )}
            <p className="font-sans text-[9px] text-slate-600">
              {[settings.address, settings.city].filter(Boolean).join(", ")}
              {settings.phone && ` • ${settings.phone}`}
            </p>
            {settings.receiptShowLegalIds && legalLine && (
              <p className="font-sans text-[8px] text-slate-500">{legalLine}</p>
            )}
          </div>

          <div className="space-y-1 border-b border-dashed border-black py-2 text-[10px]">
            <div className="flex justify-between font-bold">
              <span>TCK-2026-0042</span>
              <span>30/12/2026</span>
            </div>
          </div>

          <div className="space-y-1.5 border-b border-dashed border-black py-2 text-[10px]">
            <div className="flex justify-between">
              <span className="truncate pe-2">
                {t("Câble USB-C 1 m", "كابل USB-C 1 م")} ×2
              </span>
              <span className="tabular-nums">49,00</span>
            </div>
            <div className="flex justify-between">
              <span className="truncate pe-2">
                {t("Coque silicone", "كوك سيليكون")} ×1
              </span>
              <span className="tabular-nums">35,00</span>
            </div>
          </div>

          <div className="space-y-1 py-2 text-[10px]">
            <div className="flex justify-between text-slate-600">
              <span>{t("Total HT", "بلا ضريبة")}</span>
              <span className="tabular-nums">70,00</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>
                {t("TVA", "الضريبة")} {settings.defaultVatRate}%
              </span>
              <span className="tabular-nums">14,00</span>
            </div>
            <div className="flex justify-between border-t border-black pt-1 text-[12px] font-bold">
              <span>{t("TOTAL", "المجموع")}</span>
              <span className="tabular-nums">
                84,00 {settings.currencySymbol}
              </span>
            </div>
          </div>

          {settings.receiptFooter && (
            <p className="border-t border-dashed border-black pt-2 text-center font-sans text-[10px] font-semibold">
              {settings.receiptFooter}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
