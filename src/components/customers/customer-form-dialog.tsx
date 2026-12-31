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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePosStore } from "@/stores/pos-store";
import { useLocale } from "@/lib/i18n";
import type { Customer, CustomerKind } from "@/types/sales";

interface CustomerFormDialogProps {
  /** Omit to create a new customer. */
  customer?: Customer;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CustomerFormDialog({
  customer,
  open,
  onOpenChange,
}: CustomerFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {open && (
          <CustomerFormBody customer={customer} onDone={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function CustomerFormBody({
  customer,
  onDone,
}: {
  customer?: Customer;
  onDone: () => void;
}) {
  const { t } = useLocale();
  const addCustomer = usePosStore((s) => s.addCustomer);
  const updateCustomer = usePosStore((s) => s.updateCustomer);
  const customers = usePosStore((s) => s.customers);

  const [kind, setKind] = React.useState<CustomerKind>(customer?.kind ?? "particulier");
  const [name, setName] = React.useState(customer?.name ?? "");
  const [phone, setPhone] = React.useState(customer?.phone ?? "");
  const [email, setEmail] = React.useState(customer?.email ?? "");
  const [city, setCity] = React.useState(customer?.city ?? "");
  const [address, setAddress] = React.useState(customer?.address ?? "");
  const [ice, setIce] = React.useState(customer?.ice ?? "");
  const [notes, setNotes] = React.useState(customer?.notes ?? "");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!name.trim()) {
      toast.error(t("Le nom du client est obligatoire.", "خاصك تكتب سمية الكليان."));
      return;
    }
    if (!phone.trim()) {
      toast.error(
        t(
          "Le numéro de téléphone est obligatoire : c'est par là qu'on le rappelle.",
          "خاصك التيليفون — هو اللي غادي تعيّط ليه بيه."
        )
      );
      return;
    }

    const payload = {
      kind,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      city: city.trim() || undefined,
      address: address.trim() || undefined,
      ice: ice.trim() || undefined,
      notes: notes.trim() || undefined,
    };

    if (customer) {
      const result = updateCustomer(customer.id, payload);
      if (!result.success) {
        toast.error(result.error ?? t("Enregistrement impossible.", "ما قدرناش نسجّلو."));
        return;
      }
      toast.success(
        t(`Fiche de ${payload.name} mise à jour.`, `دوسي ${payload.name} تبدّل.`)
      );
    } else {
      // Catch the duplicate before creating a second file for one person.
      const clash = customers.find((c) => c.phone.trim() === payload.phone);
      if (clash) {
        toast.error(
          t(
            `${clash.name} utilise déjà le numéro ${payload.phone}.`,
            `النمرة ${payload.phone} ديجا عند ${clash.name} — ما تزيدش نفس الكليان جوج مرات.`
          )
        );
        return;
      }
      addCustomer(payload);
      toast.success(
        t(
          `${payload.name} ajouté au fichier clients.`,
          `${payload.name} تزاد لدفتر الكليان.`
        )
      );
    }

    onDone();
  };

  return (
    <form onSubmit={submit}>
      <DialogHeader>
        <DialogTitle>
          {customer
            ? t("Modifier le client", "بدّل الكليان")
            : t("Nouveau client", "كليان جديد")}
        </DialogTitle>
        <DialogDescription>
          {t(
            "Le nom et le téléphone suffisent. Le reste se remplit quand vous en avez besoin, par exemple l'ICE pour facturer une entreprise.",
            "السمية والتيليفون كافيين. الباقي كتعمرو غير ملي تحتاجو، بحال الـ ICE إلا بغيتي تدير فاكتورة لشي شركة."
          )}
        </DialogDescription>
      </DialogHeader>

      <div className="max-h-[60vh] space-y-4 overflow-y-auto py-5 pr-1">
        <div className="space-y-2">
          <Label htmlFor="cust-kind">{t("Type de client", "شنو هو الكليان")}</Label>
          <Select value={kind} onValueChange={(v) => setKind(v as CustomerKind)}>
            <SelectTrigger id="cust-kind" className="h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="particulier">{t("Particulier", "واحد عادي")}</SelectItem>
              <SelectItem value="entreprise">{t("Entreprise", "شركة")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="cust-name">
              {t("Nom complet", "السمية كاملة")} <span className="text-rose-600">*</span>
            </Label>
            <Input
              id="cust-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                kind === "entreprise"
                  ? t("Atlas Digital SARL", "مثلا: Atlas Digital SARL")
                  : t("Karim Alami", "مثلا: كريم العلمي")
              }
              className="h-11"
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cust-phone">
              {t("Téléphone", "التيليفون")} <span className="text-rose-600">*</span>
            </Label>
            <Input
              id="cust-phone"
              dir="ltr"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+212 661 234 567"
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cust-email">{t("Email", "الإيميل")}</Label>
            <Input
              id="cust-email"
              dir="ltr"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="client@gmail.com"
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cust-city">{t("Ville", "المدينة")}</Label>
            <Input
              id="cust-city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={t("Casablanca", "مثلا: الدار البيضاء")}
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cust-ice">
              ICE{" "}
              {kind === "entreprise"
                ? ""
                : t("(si facture au nom d'une société)", "(إلا كانت الفاكتورة باسم شي شركة)")}
            </Label>
            <Input
              id="cust-ice"
              dir="ltr"
              value={ice}
              onChange={(e) => setIce(e.target.value)}
              placeholder="001234567000089"
              className="h-11"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="cust-address">{t("Adresse", "العنوان")}</Label>
            <Input
              id="cust-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={t("12 rue Ibn Sina, Maârif", "مثلا: 12 زنقة ابن سينا، المعاريف")}
              className="h-11"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="cust-notes">{t("Notes", "ملاحظات")}</Label>
            <Textarea
              id="cust-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t(
                "Paye toujours en espèces, passe le samedi...",
                "مثلا: ديما كيخلّص كاش، كيجي نهار السبت…"
              )}
              rows={3}
            />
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
          {customer
            ? t("Enregistrer", "سجّل البدال")
            : t("Ajouter le client", "زيد الكليان")}
        </Button>
      </DialogFooter>
    </form>
  );
}
