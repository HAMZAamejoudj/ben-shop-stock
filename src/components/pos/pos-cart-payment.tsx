"use client";

import {
  CreditCard,
  Banknote,
  Building,
  UserPlus,
  Printer,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import type { Customer, PaymentMethod, Sale } from "@/types/sales";

interface PosCartTotals {
  totalQuantity: number;
  linesSubtotalTTC: number;
  totalDiscountAmount: number;
  totalVAT: number;
  totalTTC: number;
}

interface PosCartPaymentProps {
  totals: PosCartTotals;
  cartLength: number;
  customers: Customer[];
  selectedCustomer: Customer | null;
  paymentMethod: PaymentMethod;
  cashReceived: number;
  paymentReference: string;
  changeDue: number;
  isCashInsufficient: boolean;
  isProcessingSale: boolean;
  lastCompletedSale: Sale | null;
  onOpenCustomerModal: () => void;
  onSelectCustomer: (customer: Customer | null) => void;
  onSelectPaymentMethod: (method: PaymentMethod) => void;
  onCashReceivedChange: (amount: number) => void;
  onPaymentReferenceChange: (ref: string) => void;
  onReprintLastSale: () => void;
  onCheckout: () => void;
}

export function PosCartPayment({
  totals,
  cartLength,
  customers,
  selectedCustomer,
  paymentMethod,
  cashReceived,
  paymentReference,
  changeDue,
  isCashInsufficient,
  isProcessingSale,
  lastCompletedSale,
  onOpenCustomerModal,
  onSelectCustomer,
  onSelectPaymentMethod,
  onCashReceivedChange,
  onPaymentReferenceChange,
  onReprintLastSale,
  onCheckout,
}: PosCartPaymentProps) {
  const { t } = useLocale();

  return (
    <>
      {/* Financial Totals Card */}
      <div className="border-t border-slate-200 p-3.5 space-y-1.5 text-xs bg-white">
        <div className="flex items-center justify-between text-slate-600">
          <span>
            {t(
              `Sous-total (${totals.totalQuantity} article${totals.totalQuantity > 1 ? "s" : ""}) :`,
              `المجموع (${totals.totalQuantity}):`
            )}
          </span>
          <span className="font-medium tabular-nums text-slate-800">
            {formatCurrency(totals.linesSubtotalTTC)}
          </span>
        </div>

        {totals.totalDiscountAmount > 0 && (
          <div className="flex items-center justify-between text-rose-600 font-medium">
            <span>{t("Remise totale :", "الريميز كامل:")}</span>
            <span className="tabular-nums">
              - {formatCurrency(totals.totalDiscountAmount)}
            </span>
          </div>
        )}

        {totals.totalVAT > 0 && (
          <div className="flex items-center justify-between text-slate-500 text-[11px]">
            <span>{t("Dont TVA :", "منها ضريبة TVA:")}</span>
            <span className="tabular-nums">{formatCurrency(totals.totalVAT)}</span>
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-slate-200">
          <span className="text-sm font-bold text-slate-900">
            {t("Total à encaisser :", "خاصك تاخد:")}
          </span>
          <span className="whitespace-nowrap text-xl font-extrabold tabular-nums text-blue-700 tracking-tight">
            {formatCurrency(totals.totalTTC)}
          </span>
        </div>
      </div>

      {/* Customer Selection Section */}
      <div className="border-t border-slate-200 p-3.5 bg-slate-50/70 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-700">
            {t("Client", "الكليان")}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onOpenCustomerModal}
            className="h-6 px-1.5 text-xs text-blue-600 hover:bg-blue-50 gap-1 font-medium"
          >
            <UserPlus className="h-3 w-3" />
            <span>{t("+ Nouveau", "+ جديد")}</span>
          </Button>
        </div>

        <SearchableSelect
          value={selectedCustomer?.id || "comptoir"}
          onValueChange={(val) => {
            if (val === "comptoir") {
              onSelectCustomer(null);
            } else {
              const c = customers.find((cust) => cust.id === val);
              if (c) onSelectCustomer(c);
            }
          }}
          placeholder={t("Client comptoir (sans compte)", "كليان عابر (بلا كونط)")}
          searchPlaceholder={t("Chercher un client...", "قلّب على كليان بالسمية ولا التيليفون...")}
          emptyText={t("Aucun client trouvé", "ما لقينا حتى كليان")}
          className="h-9 text-xs"
          options={[
            {
              value: "comptoir",
              label: t("Client comptoir (sans compte)", "كليان عابر (بلا كونط)"),
            },
            ...customers.map((c) => ({
              value: c.id,
              label: c.name,
              subLabel: c.phone,
              keywords: `${c.phone} ${c.email ?? ""} ${c.city ?? ""}`,
            })),
          ]}
        />
      </div>

      {/* Payment Method Selector */}
      <div className="border-t border-slate-200 p-3.5 space-y-2.5 bg-white">
        <span className="text-xs font-semibold text-slate-700 block">
          {t("Mode de paiement", "كيفاش غادي يخلّص")}
        </span>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onSelectPaymentMethod("cash")}
            className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
              paymentMethod === "cash"
                ? "bg-blue-50 border-blue-600 text-blue-700 shadow-xs"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Banknote className="h-4 w-4 mb-1" />
            <span>{t("Espèces (Cash)", "كاش")}</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectPaymentMethod("transfer")}
            className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
              paymentMethod === "transfer"
                ? "bg-blue-50 border-blue-600 text-blue-700 shadow-xs"
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Building className="h-4 w-4 mb-1" />
            <span>{t("Virement", "فيرمون")}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            onSelectPaymentMethod(paymentMethod === "card" ? "cash" : "card")
          }
          className={`flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition-all cursor-pointer ${
            paymentMethod === "card"
              ? "bg-blue-50 border-blue-600 text-blue-700 shadow-xs"
              : "border-dashed border-slate-200 bg-slate-50/70 text-slate-500 hover:border-slate-300 hover:text-slate-700"
          }`}
        >
          <CreditCard className="h-3.5 w-3.5" />
          <span>
            {paymentMethod === "card"
              ? t("Carte bancaire (CMI) sélectionnée", "مختار: كارط (CMI)")
              : t("+ Autre option : Carte (CMI)", "+ اختيار آخر: كارط (CMI)")}
          </span>
        </button>

        {paymentMethod === "cash" && (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600 font-medium">
                {t("Montant reçu :", "شحال عطاك:")}
              </span>
              <div className="w-32">
                <Input
                  type="number"
                  min="0"
                  step="5"
                  value={cashReceived || ""}
                  onChange={(e) =>
                    onCashReceivedChange(parseFloat(e.target.value) || 0)
                  }
                  className="h-8 font-mono font-bold text-right text-xs"
                  placeholder="0,00 DH"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={() => onCashReceivedChange(totals.totalTTC)}
                className="rounded bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-100"
              >
                {t("Exact", "بالضبط")}
              </button>
              <button
                type="button"
                onClick={() =>
                  onCashReceivedChange(Math.ceil(totals.totalTTC / 50) * 50)
                }
                className="rounded bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-100"
              >
                {t("Arrondi 50", "50")}
              </button>
              <button
                type="button"
                onClick={() =>
                  onCashReceivedChange(Math.ceil(totals.totalTTC / 100) * 100)
                }
                className="rounded bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-100"
              >
                {t("Arrondi 100", "100")}
              </button>
            </div>

            {isCashInsufficient ? (
              <div className="flex items-center gap-1.5 text-rose-600 font-medium text-[11px] pt-1">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {t("Montant reçu insuffisant — reste ", "الكاش ما كافيش — باقي ")}
                  <span className="tabular-nums">
                    {formatCurrency(totals.totalTTC - cashReceived)}
                  </span>
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between font-bold text-emerald-700 pt-1 border-t border-slate-200/80">
                <span>{t("Monnaie à rendre :", "الصرف اللي ترد ليه:")}</span>
                <span className="whitespace-nowrap text-sm font-extrabold tabular-nums">
                  {formatCurrency(changeDue)}
                </span>
              </div>
            )}
          </div>
        )}

        {(paymentMethod === "card" || paymentMethod === "transfer") && (
          <div className="space-y-1">
            <Input
              placeholder={
                paymentMethod === "card"
                  ? t(
                      "Réf. autorisation TPE (ex: AUTH-8921)",
                      "رقم العملية ديال TPE (مثلا: AUTH-8921)"
                    )
                  : t(
                      "Réf. virement bancaire (ex: VIR-BP-0091)",
                      "رقم الفيرمون (مثلا: VIR-BP-0091)"
                    )
              }
              value={paymentReference}
              onChange={(e) => onPaymentReferenceChange(e.target.value)}
              className="h-8 text-xs font-mono"
            />
          </div>
        )}
      </div>

      {/* Bottom Checkout & Print Buttons */}
      <div className="border-t border-slate-200 p-3.5 bg-slate-50 flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={!lastCompletedSale}
          onClick={onReprintLastSale}
          className="h-11 px-3 text-xs border-slate-200 text-slate-700 hover:bg-white shrink-0"
          title={t("Réimprimer le dernier ticket (F7)", "عاود طبع آخر تشيكي (F7)")}
        >
          <Printer className="h-4 w-4 me-1.5" />
          <span>F7</span>
        </Button>

        <Button
          type="button"
          onClick={onCheckout}
          disabled={cartLength === 0 || isProcessingSale || isCashInsufficient}
          className="flex-1 h-11 bg-[#155DFC] hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-600/20 cursor-pointer disabled:opacity-50"
        >
          {isProcessingSale ? (
            <>
              <Loader2 className="me-2 h-4 w-4 animate-spin" />
              <span>{t("Validation...", "كنسجّلو…")}</span>
            </>
          ) : (
            <div className="flex items-center justify-between w-full px-1">
              <span>{t("Finaliser la vente", "سالي البيعة")}</span>
              <kbd className="rounded bg-blue-700/60 px-1.5 py-0.5 text-[10px] font-mono font-medium">
                F12
              </kbd>
            </div>
          )}
        </Button>
      </div>
    </>
  );
}
