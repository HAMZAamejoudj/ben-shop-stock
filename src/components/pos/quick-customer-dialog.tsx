"use client";

import { useState } from "react";
import { UserPlus, User, Phone, Mail, FileText } from "lucide-react";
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
import { usePosStore } from "@/stores/pos-store";
import { useLocale } from "@/lib/i18n";
import { toast } from "sonner";

interface QuickCustomerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function QuickCustomerDialog({
  open,
  onOpenChange,
}: QuickCustomerDialogProps) {
  const { t } = useLocale();
  const addCustomer = usePosStore((state) => state.addCustomer);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+212 ");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error(t("Le nom du client est obligatoire.", "كتب سمية الكليان."));
      return;
    }
    if (!phone.trim() || phone.trim() === "+212") {
      toast.error(t("Le numéro de téléphone est obligatoire.", "كتب رقم التيليفون."));
      return;
    }

    const newCustomer = addCustomer({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      notes: notes.trim() || undefined,
    });

    toast.success(
      t(
        `Client "${newCustomer.name}" enregistré et associé à la vente.`,
        `الكليان "${newCustomer.name}" تسجّل وتلصّق مع البيعة.`
      )
    );
    onOpenChange(false);
    setName("");
    setPhone("+212 ");
    setEmail("");
    setNotes("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <div className="flex items-center gap-2 text-blue-600">
              <UserPlus className="h-5 w-5" />
              <DialogTitle className="text-lg">{t("Nouveau client comptoir", "كليان جديد")}</DialogTitle>
            </div>
            <DialogDescription className="text-xs">
              {t(
                "Enregistrez rapidement les coordonnées du client pour rattacher la vente et la garantie.",
                "سجّل الكليان بزربة باش البيعة والݣارانتي يمشيو على سميتو."
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="my-4 space-y-3">
            <div className="space-y-1">
              <Label htmlFor="cust-name" className="text-xs font-semibold">
                {t("Nom complet *", "السمية كاملة *")}
              </Label>
              <div className="relative">
                <Input
                  id="cust-name"
                  placeholder={t("Ex: Youssef Amrani / Ste Tech SARL", "مثلا: يوسف العمراني / شركة Tech SARL")}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="ps-9 h-10"
                  required
                  autoFocus
                />
                <User className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="cust-phone" className="text-xs font-semibold">
                {t("Téléphone mobile *", "رقم التيليفون *")}
              </Label>
              <div className="relative">
                <Input
                  id="cust-phone"
                  placeholder="+212 661 234 567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="ps-9 h-10 font-mono"
                  required
                />
                <Phone className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="cust-email" className="text-xs font-semibold">
                {t("Email (facultatif)", "الإيميل (ماشي إجباري)")}
              </Label>
              <div className="relative">
                <Input
                  id="cust-email"
                  type="email"
                  placeholder="client@domaine.ma"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="ps-9 h-10"
                />
                <Mail className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="cust-notes" className="text-xs font-semibold">
                {t("Remarques / Société", "ملاحظات / الشركة")}
              </Label>
              <div className="relative">
                <Textarea
                  id="cust-notes"
                  placeholder={t("Ex: Demande de facture avec ICE, client fidèle...", "مثلا: بغا فاتورة بـ ICE، كليان ديما كيجي…")}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="resize-none text-xs"
                />
                <FileText className="pointer-events-none absolute end-3 top-3 h-4 w-4 text-slate-400" />
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t("Annuler", "خرج")}
            </Button>
            <Button
              type="submit"
              className="bg-[#155DFC] hover:bg-blue-700 text-white"
            >
              {t("Enregistrer le client", "سجّل الكليان")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
