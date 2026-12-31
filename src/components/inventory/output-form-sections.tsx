"use client";

import Image from "next/image";
import { MinusCircle, Tag, MapPin } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import type { ExitReason } from "@/types/inventory";
import type { Product } from "@/types/product";

export const EXIT_REASONS: {
  value: ExitReason;
  frLabel: string;
  darijaLabel: string;
  frDesc: string;
  darijaDesc: string;
}[] = [
  {
    value: "Produit endommagé",
    frLabel: "Produit endommagé / SAV",
    darijaLabel: "سلعة تهرسات",
    frDesc: "Dégradation, casse ou panne constatée en rayon",
    darijaDesc: "تهرسات، ولا خسرات، ولا لقيتيها خايبة ف الرايون",
  },
  {
    value: "Usage interne magasin",
    frLabel: "Usage interne magasin",
    darijaLabel: "استعملناها ف المحل",
    frDesc: "Matériel utilisé pour l'exploitation (poste de caisse, bureau)",
    darijaDesc: "خديتيها للمحل راسو: الكيس، البيرو، ولا الخدمة",
  },
  {
    value: "Transfert / retrait manuel",
    frLabel: "Transfert / retrait manuel",
    darijaLabel: "مشات لمحل آخر",
    frDesc: "Déplacement vers un autre point de vente ou dépôt",
    darijaDesc: "صيفطيتيها لمحل آخر ولا للديبو",
  },
  {
    value: "Perte / vol",
    frLabel: "Perte / démarque inconnue",
    darijaLabel: "ضاعت ولا تسرقات",
    frDesc: "Article manquant constaté lors d'un contrôle",
    darijaDesc: "ملي حسبتي لقيتيها ناقصة وما عرفتيش فين مشات",
  },
  {
    value: "Retour fournisseur",
    frLabel: "Retour fournisseur",
    darijaLabel: "رجعناها للفورنيسور",
    frDesc: "Renvoi pour avoir ou échange constructeur",
    darijaDesc: "رجعتيها للفورنيسور باش يبدلها ولا يرجع ليك الفلوس",
  },
  {
    value: "Autre",
    frLabel: "Autre justification",
    darijaLabel: "سبب آخر",
    frDesc: "Motif exceptionnel avec justification obligatoire",
    darijaDesc: "شي سبب آخر — خاصك تشرحو",
  },
];

interface OutputProductSelectorProps {
  products: Product[];
  selectedProductId: string;
  selectedProduct: Product | undefined;
  currentStock: number;
  unitCost: number;
  onSelectProduct: (id: string) => void;
}

export function OutputProductSelector({
  products,
  selectedProductId,
  selectedProduct,
  currentStock,
  unitCost,
  onSelectProduct,
}: OutputProductSelectorProps) {
  const { t } = useLocale();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <Tag className="h-4 w-4 text-blue-600" />
        <h3 className="font-semibold text-slate-900 text-sm">
          {t("1. Sélection de l'article à sortir", "1. أشمن سلعة غادي تحيّد")}
        </h3>
      </div>

      <div className="space-y-2">
        <Label htmlFor="exit-product" className="text-xs font-semibold">
          {t("Article du catalogue *", "ختار السلعة من الكاطالوݣ ⭐")}
        </Label>
        <SearchableSelect
          id="exit-product"
          value={selectedProductId}
          onValueChange={onSelectProduct}
          placeholder={t("Sélectionnez un article...", "ختار سلعة...")}
          searchPlaceholder={t("Chercher par nom, SKU, marque...", "قلّب بالسمية، الكود، الماركة...")}
          emptyText={t("Aucun article trouvé", "ما لقينا حتى سلعة")}
          className="h-11"
          options={products.map((p) => ({
            value: p.id,
            label: p.name,
            subLabel: `${t("Stock", "الستوك")}: ${p.quantity} • SKU: ${p.sku}`,
            keywords: `${p.sku} ${p.barcode} ${p.brand} ${p.category}`,
          }))}
        />
      </div>

      {selectedProduct && (
        <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white p-1">
            <Image
              src={selectedProduct.images[0] || "/images/products/placeholder.svg"}
              alt={selectedProduct.name}
              fill
              className="object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">
                {selectedProduct.category}
              </span>
              <Badge
                className={
                  currentStock === 0
                    ? "bg-rose-100 text-rose-800 border-rose-200"
                    : currentStock <= selectedProduct.alertThreshold
                    ? "bg-amber-100 text-amber-800 border-amber-200"
                    : "bg-emerald-100 text-emerald-800 border-emerald-200"
                }
              >
                {currentStock === 0
                  ? t("Rupture", "سالات")
                  : currentStock <= selectedProduct.alertThreshold
                  ? t(`Stock faible (${currentStock})`, `قريبة تسالي (${currentStock})`)
                  : t(`En stock (${currentStock})`, `كاين ${currentStock}`)}
              </Badge>
            </div>

            <h4 dir="auto" className="mt-1 font-semibold text-slate-900 text-sm line-clamp-1">
              {selectedProduct.name}
            </h4>

            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-600 font-mono">
              <span>SKU: {selectedProduct.sku}</span>
              <span>•</span>
              <span>{t("Code-barres", "الكود بار")}: {selectedProduct.barcode}</span>
              <span>•</span>
              <span>{t("Coût unitaire", "ثمن الوحدة")}: {formatCurrency(unitCost)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface OutputDetailsSectionProps {
  quantity: number;
  currentStock: number;
  reference: string;
  reason: ExitReason;
  location: string;
  notes: string;
  onQuantityChange: (qty: number) => void;
  onReferenceChange: (ref: string) => void;
  onReasonChange: (reason: ExitReason) => void;
  onLocationChange: (loc: string) => void;
  onNotesChange: (notes: string) => void;
}

export function OutputDetailsSection({
  quantity,
  currentStock,
  reference,
  reason,
  location,
  notes,
  onQuantityChange,
  onReferenceChange,
  onReasonChange,
  onLocationChange,
  onNotesChange,
}: OutputDetailsSectionProps) {
  const { t } = useLocale();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <MinusCircle className="h-4 w-4 text-rose-600" />
        <h3 className="font-semibold text-slate-900 text-sm">
          {t("2. Détails de la sortie", "2. شحال وعلاش")}
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="exit-qty" className="text-xs font-semibold">
            {t("Quantité à déduire *", "شحال باغي تحيّد ⭐")}
          </Label>
          <Input
            id="exit-qty"
            type="number"
            min="1"
            max={currentStock > 0 ? currentStock : 1}
            value={quantity}
            onChange={(e) => onQuantityChange(parseInt(e.target.value) || 0)}
            className="h-10 text-base font-bold"
            required
          />
          <p className="text-[11px] text-slate-500">
            {t(`Maximum disponible : ${currentStock}`, `ما تقدرش تحيّد كثر من ${currentStock}`)}
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="exit-ref-field" className="text-xs font-semibold">
            {t("Référence bon de sortie *", "رقم البون ⭐")}
          </Label>
          <Input
            id="exit-ref-field"
            value={reference}
            onChange={(e) => onReferenceChange(e.target.value)}
            placeholder={t("Ex: SRT-2025-0042", "مثلا: SRT-2025-0042")}
            className="h-10 font-mono"
            required
          />
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <Label htmlFor="exit-reason-select" className="text-xs font-semibold">
            {t("Motif de la sortie *", "علاش كتحيّدها ⭐")}
          </Label>
          <Select value={reason} onValueChange={(val) => onReasonChange(val as ExitReason)}>
            <SelectTrigger id="exit-reason-select" className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EXIT_REASONS.map((r) => (
                <SelectItem key={r.value} value={r.value}>
                  <div className="flex flex-col text-left py-0.5">
                    <span className="font-medium text-slate-900">
                      {t(r.frLabel, r.darijaLabel)}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {t(r.frDesc, r.darijaDesc)}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <Label htmlFor="exit-loc" className="text-xs font-semibold">
            {t("Emplacement d'origine", "منين كتحيّدها")}
          </Label>
          <div className="relative">
            <Input
              id="exit-loc"
              value={location}
              onChange={(e) => onLocationChange(e.target.value)}
              placeholder={t("Ex: Magasin Principal - Rayon PC-02", "مثلا: المحل الكبير — رايون PC-02")}
              className="h-10"
            />
            <MapPin className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          </div>
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <Label htmlFor="exit-justification" className="text-xs font-semibold">
            {t("Justification détaillée", "الشرح الكامل")}
          </Label>
          <Textarea
            id="exit-justification"
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
            placeholder={t(
              "Précisez les circonstances, le N° de ticket SAV ou tout justificatif...",
              "شرح بالضبط شنو وقع، رقم التشيكي ديال الريباراسيون، ولا أي معلومة أخرى..."
            )}
            rows={3}
            className="resize-none text-xs"
          />
        </div>
      </div>
    </div>
  );
}
