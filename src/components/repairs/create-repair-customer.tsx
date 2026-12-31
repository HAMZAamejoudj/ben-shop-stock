"use client";

import { User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { SearchableSelect } from "@/components/ui/searchable-select";
import type { Customer } from "@/types/sales";
import { useLocale } from "@/lib/i18n";

interface CustomerSectionProps {
  customerMode: "existing" | "new";
  setCustomerMode: (m: "existing" | "new") => void;
  selectedCustomerId: string;
  onSelectExistingCustomer: (id: string) => void;
  customers: Customer[];
  customerName: string;
  setCustomerName: (v: string) => void;
  customerPhone: string;
  setCustomerPhone: (v: string) => void;
  customerWhatsapp: string;
  setCustomerWhatsapp: (v: string) => void;
  customerEmail: string;
  setCustomerEmail: (v: string) => void;
  customerAddress: string;
  setCustomerAddress: (v: string) => void;
}

export function CustomerSection({
  customerMode,
  setCustomerMode,
  selectedCustomerId,
  onSelectExistingCustomer,
  customers,
  customerName,
  setCustomerName,
  customerPhone,
  setCustomerPhone,
  customerWhatsapp,
  setCustomerWhatsapp,
  customerEmail,
  setCustomerEmail,
  customerAddress,
  setCustomerAddress,
}: CustomerSectionProps) {
  const { t } = useLocale();

  return (
    <Card className="border-slate-200 shadow-2xs">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3.5 px-4 sm:px-5">
        <CardTitle className="text-sm font-bold text-slate-800 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <User className="h-4 w-4 text-blue-600" />
            <span>{t("Section A — Client", "القسم A — الكليان")}</span>
          </span>
          <span className="text-xs font-normal text-slate-500">
            {t("Étape 1 sur 7", "1 من 7")}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 sm:p-5 space-y-4 text-xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <button
            type="button"
            onClick={() => setCustomerMode("existing")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              customerMode === "existing"
                ? "bg-blue-600 text-white shadow-2xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {t("Client existant", "ختار كليان قديم")}
          </button>
          <button
            type="button"
            onClick={() => setCustomerMode("new")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              customerMode === "new"
                ? "bg-blue-600 text-white shadow-2xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {t("Nouveau client", "كليان جديد")}
          </button>
        </div>

        {customerMode === "existing" && (
          <div className="space-y-1.5 bg-blue-50/40 p-3 rounded-xl border border-blue-100">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Rechercher un client :", "قلّب ف الكليان:")}
            </Label>
            <SearchableSelect
              value={selectedCustomerId}
              onValueChange={onSelectExistingCustomer}
              placeholder={t("Sélectionner un client enregistré...", "ختار كليان مسجّل…")}
              searchPlaceholder={t("Chercher par nom ou téléphone...", "قلّب بالسمية ولا التيليفون...")}
              emptyText={t("Aucun client trouvé", "ما لقينا حتى كليان")}
              className="h-9 text-xs"
              options={customers.map((c) => ({
                value: c.id,
                label: c.name,
                subLabel: `${c.phone}${c.email ? ` • ${c.email}` : ""}`,
                keywords: `${c.phone} ${c.email ?? ""}`,
              }))}
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Nom complet", "السمية كاملة")} <span className="text-rose-500">*</span>
            </Label>
            <Input
              placeholder={t("Ex: Mohammed Alami", "مثلا: محمد العلمي")}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="h-9 text-xs border-slate-200"
              required
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Téléphone", "رقم التيليفون")} <span className="text-rose-500">*</span>
            </Label>
            <Input
              placeholder="+212 661 234 567"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="h-9 text-xs font-mono border-slate-200"
              required
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("WhatsApp (pour notifications) :", "رقم واتساب (باش تعيّط ليه):")}
            </Label>
            <Input
              placeholder="+212 661 234 567"
              value={customerWhatsapp}
              onChange={(e) => setCustomerWhatsapp(e.target.value)}
              className="h-9 text-xs font-mono border-slate-200"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Email (optionnel) :", "الإيميل (ماشي إجباري):")}
            </Label>
            <Input
              type="email"
              placeholder="client@domaine.ma"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              className="h-9 text-xs border-slate-200"
            />
          </div>
        </div>

        <div className="space-y-1">
          <Label className="text-xs font-semibold text-slate-700">
            {t("Adresse / Ville (optionnel) :", "العنوان / المدينة (ماشي إجباري):")}
          </Label>
          <Input
            placeholder={t("Ex: Maarif, Casablanca", "مثلا: المعاريف، الدار البيضا")}
            value={customerAddress}
            onChange={(e) => setCustomerAddress(e.target.value)}
            className="h-9 text-xs border-slate-200"
          />
        </div>
      </CardContent>
    </Card>
  );
}
