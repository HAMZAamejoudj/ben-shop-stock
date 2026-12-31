"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCatalogStore } from "@/stores/catalog-store";
import { useLocale } from "@/lib/i18n";
import {
  SUPPLIER_KIND_LABEL,
  PAYMENT_TERMS_LABEL,
  type Supplier,
  type SupplierKind,
  type PaymentTerms,
} from "@/types/partners";

interface SupplierFormDialogProps {
  /** Omit to create a new supplier. */
  supplier?: Supplier;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SupplierFormDialog({
  supplier,
  open,
  onOpenChange,
}: SupplierFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {open && (
          <SupplierFormBody supplier={supplier} onDone={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function SupplierFormBody({
  supplier,
  onDone,
}: {
  supplier?: Supplier;
  onDone: () => void;
}) {
  const { t } = useLocale();
  const addSupplier = useCatalogStore((s) => s.addSupplier);
  const updateSupplier = useCatalogStore((s) => s.updateSupplier);

  const [name, setName] = React.useState(supplier?.name ?? "");
  const [kind, setKind] = React.useState<SupplierKind>(supplier?.kind ?? "grossiste");
  const [contactName, setContactName] = React.useState(supplier?.contactName ?? "");
  const [phone, setPhone] = React.useState(supplier?.phone ?? "");
  const [email, setEmail] = React.useState(supplier?.email ?? "");
  const [city, setCity] = React.useState(supplier?.city ?? "");
  const [address, setAddress] = React.useState(supplier?.address ?? "");
  const [ice, setIce] = React.useState(supplier?.ice ?? "");
  const [paymentTerms, setPaymentTerms] = React.useState<PaymentTerms>(
    supplier?.paymentTerms ?? "comptant"
  );
  const [notes, setNotes] = React.useState(supplier?.notes ?? "");
  const [isActive, setIsActive] = React.useState(supplier?.isActive ?? true);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();

    const payload = {
      name: name.trim(),
      kind,
      contactName: contactName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      city: city.trim(),
      address: address.trim() || undefined,
      ice: ice.trim() || undefined,
      paymentTerms,
      notes: notes.trim() || undefined,
      isActive,
    };

    const result = supplier
      ? updateSupplier(supplier.id, payload)
      : addSupplier(payload);

    if (!result.success) {
      toast.error(result.error ?? t("Enregistrement impossible.", "ما قدرناش نسجّلو."));
      return;
    }

    toast.success(
      supplier
        ? t(`Fiche de ${payload.name} mise à jour.`, `دوسي ${payload.name} تبدّل.`)
        : t(`${payload.name} ajouté.`, `${payload.name} تزاد.`)
    );
    onDone();
  };

  return (
    <form onSubmit={submit}>
      <DialogHeader>
        <DialogTitle>
          {supplier
            ? t("Modifier le fournisseur", "بدّل الفورنيسور")
            : t("Nouveau fournisseur", "فورنيسور جديد")}
        </DialogTitle>
        <DialogDescription>
          {t(
            "Chez qui vous achetez votre marchandise, et à quelles conditions vous réglez.",
            "عند شكون كتشري السلعة، شكون كتعيّط ليه، وإمتا خاصك تخلّصو."
          )}
        </DialogDescription>
      </DialogHeader>

      <div className="max-h-[60vh] space-y-4 overflow-y-auto py-5 pr-1">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="sup-name">
              {t("Nom du fournisseur", "سمية الفورنيسور")}{" "}
              <span className="text-rose-600">*</span>
            </Label>
            <Input
              id="sup-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("Disway Maroc", "مثلا: Disway Maroc")}
              className="h-11"
              autoFocus
            />
            {supplier && (
              <p className="text-sm text-slate-500">
                {t(
                  "Renommer met à jour tous les articles qui viennent de lui.",
                  "إلا بدّلتي السمية، غادي تتبدّل ف كل السلعة اللي جاية منو."
                )}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="sup-kind">{t("Genre", "شنو هو")}</Label>
            <Select value={kind} onValueChange={(v) => setKind(v as SupplierKind)}>
              <SelectTrigger id="sup-kind" className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(SUPPLIER_KIND_LABEL) as SupplierKind[]).map((k) => (
                  <SelectItem key={k} value={k}>
                    {SUPPLIER_KIND_LABEL[k]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sup-terms">
              {t("Conditions de paiement", "إمتا كتخلّصو")}
            </Label>
            <Select
              value={paymentTerms}
              onValueChange={(v) => setPaymentTerms(v as PaymentTerms)}
            >
              <SelectTrigger id="sup-terms" className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(PAYMENT_TERMS_LABEL) as PaymentTerms[]).map((term) => (
                  <SelectItem key={term} value={term}>
                    {PAYMENT_TERMS_LABEL[term]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sup-contact">
              {t("Personne à appeler", "شكون كتعيّط ليه")}
            </Label>
            <Input
              id="sup-contact"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder={t("Rachid Benomar", "مثلا: رشيد بنعمر")}
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sup-phone">
              {t("Téléphone", "التيليفون")} <span className="text-rose-600">*</span>
            </Label>
            <Input
              id="sup-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+212 522 678 900"
              dir="ltr"
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sup-email">{t("Email", "الإيميل")}</Label>
            <Input
              id="sup-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="commandes@fournisseur.ma"
              dir="ltr"
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sup-city">{t("Ville", "المدينة")}</Label>
            <Input
              id="sup-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={t("Casablanca", "مثلا: الدار البيضاء")}
              className="h-11"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="sup-address">{t("Adresse", "العنوان")}</Label>
            <Input
              id="sup-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={t(
                "Zone Industrielle Sidi Maârouf",
                "مثلا: المنطقة الصناعية سيدي معروف"
              )}
              className="h-11"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="sup-ice">ICE</Label>
            <Input
              id="sup-ice"
              value={ice}
              onChange={(e) => setIce(e.target.value)}
              placeholder="001543278000045"
              dir="ltr"
              className="h-11"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="sup-notes">{t("Notes", "ملاحظات")}</Label>
            <Textarea
              id="sup-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t(
                "Délai de livraison, remises, qualité des pièces...",
                "مثلا: كيوصل ف 3 أيام، كيعطي ريميز، القطع ديالو مزيانين…"
              )}
              rows={3}
            />
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 sm:col-span-2">
            <div>
              <Label htmlFor="sup-active" className="text-base">
                {t("Fournisseur actif", "باقي كنخدم معاه")}
              </Label>
              <p className="text-sm text-slate-500">
                {t(
                  "Désactivez-le si vous n'achetez plus chez lui, au lieu de le supprimer.",
                  "إلا بقيتيش كتشري عندو، طفّي هادي عوض ما تمسحو — باش تبقى عندك السلعة القديمة ديالو."
                )}
              </p>
            </div>
            <Switch id="sup-active" checked={isActive} onCheckedChange={setIsActive} />
          </div>
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" className="h-11" onClick={onDone}>
          {t("Annuler", "سمح")}
        </Button>
        <Button
          type="submit"
          className="h-11 bg-[#155DFC] text-white hover:bg-[#1150DC]"
        >
          {supplier
            ? t("Enregistrer", "سجّل البدال")
            : t("Ajouter le fournisseur", "زيد الفورنيسور")}
        </Button>
      </DialogFooter>
    </form>
  );
}
