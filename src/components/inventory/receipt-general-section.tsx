"use client";

import { Calendar, Building2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Textarea } from "@/components/ui/textarea";
import { useLocale } from "@/lib/i18n";

export const MOROCCAN_SUPPLIERS = [
  "Disty Technologies Maroc",
  "Disway Maroc",
  "Apple Distributeur FR",
  "Lenovo Maroc",
  "Logicom Maroc",
  "DabaDoc Tech Supply",
  "Ingram Micro North Africa",
  "Autre fournisseur",
];

export const LOCATIONS_FR = [
  "Magasin Principal",
  "Magasin Principal - Rayon PC-01",
  "Magasin Principal - Rayon PC-02",
  "Vitrine Sécurisée - Rayon A1",
  "Vitrine Sécurisée - Rayon A2",
  "Réserve Centrale - Étagère 1",
  "Réserve Centrale - Étagère 2",
];

export const LOCATIONS_DARIJA = [
  "المحل الكبير",
  "المحل الكبير — رايون PC-01",
  "المحل الكبير — رايون PC-02",
  "الفيترين المسدودة — رايون A1",
  "الفيترين المسدودة — رايون A2",
  "الديبو — رف 1",
  "الديبو — رف 2",
];

interface ReceiptGeneralSectionProps {
  supplier: string;
  reference: string;
  orderReference: string;
  date: string;
  location: string;
  notes: string;
  locations: string[];
  onSupplierChange: (val: string) => void;
  onReferenceChange: (val: string) => void;
  onOrderReferenceChange: (val: string) => void;
  onDateChange: (val: string) => void;
  onLocationChange: (val: string) => void;
  onNotesChange: (val: string) => void;
}

export function ReceiptGeneralSection({
  supplier,
  reference,
  orderReference,
  date,
  location,
  notes,
  locations,
  onSupplierChange,
  onReferenceChange,
  onOrderReferenceChange,
  onDateChange,
  onLocationChange,
  onNotesChange,
}: ReceiptGeneralSectionProps) {
  const { t } = useLocale();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <Building2 className="h-4 w-4 text-blue-600" />
        <h3 className="font-semibold text-slate-900 text-sm">
          {t("1. Informations fournisseur & document", "1. البون والفورنيسور")}
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="rec-supplier" className="text-xs font-semibold">
            {t("Fournisseur *", "من عند من ⭐")}
          </Label>
          <SearchableSelect
            id="rec-supplier"
            value={supplier}
            onValueChange={onSupplierChange}
            placeholder={t("Choisir un fournisseur", "ختار فورنيسور")}
            searchPlaceholder={t("Chercher un fournisseur...", "قلّب على فورنيسور...")}
            emptyText={t("Aucun fournisseur", "ما لقينا والو")}
            options={MOROCCAN_SUPPLIERS.map((s) => ({ value: s, label: s }))}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="rec-ref" className="text-xs font-semibold">
            {t("N° Bon de livraison (BL) *", "رقم البون (BL) ⭐")}
          </Label>
          <Input
            id="rec-ref"
            value={reference}
            onChange={(e) => onReferenceChange(e.target.value)}
            placeholder={t("Ex: BL-2025-0891", "مثلا: BL-2025-0891")}
            className="h-10 font-mono"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="rec-order" className="text-xs font-semibold">
            {t("N° Bon de commande (BC)", "رقم الكوموند (BC)")}
          </Label>
          <Input
            id="rec-order"
            value={orderReference}
            onChange={(e) => onOrderReferenceChange(e.target.value)}
            placeholder={t("Ex: BC-2025-0142", "مثلا: BC-2025-0142")}
            className="h-10 font-mono"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="rec-date" className="text-xs font-semibold">
            {t("Date de réception *", "إمتا وصلات ⭐")}
          </Label>
          <div className="relative">
            <Input
              id="rec-date"
              type="date"
              value={date}
              onChange={(e) => onDateChange(e.target.value)}
              className="h-10"
            />
            <Calendar className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          </div>
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <Label htmlFor="rec-location" className="text-xs font-semibold">
            {t("Emplacement de stockage", "فين غادي تحطها")}
          </Label>
          <Select value={location} onValueChange={onLocationChange}>
            <SelectTrigger id="rec-location" className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {locations.map((loc) => (
                <SelectItem key={loc} value={loc}>
                  {loc}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <Label htmlFor="rec-notes" className="text-xs font-semibold">
            {t("Observations / Réserves", "ملاحظات")}
          </Label>
          <Textarea
            id="rec-notes"
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
            placeholder={t(
              "Ex: Colis intacts, vérification effectuée avec le livreur...",
              "مثلا: الكارطونات صحاح، شفناهم مع الشوفور..."
            )}
            rows={2}
            className="resize-none text-xs"
          />
        </div>
      </div>
    </div>
  );
}
