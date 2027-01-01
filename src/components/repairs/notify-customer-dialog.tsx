"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency } from "@/lib/formatters";
import type { RepairRecord } from "@/types/repairs";
import { toast } from "sonner";
import { MessageSquare, Copy, ExternalLink, Check } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { SHOP } from "@/lib/shop";

interface NotifyCustomerDialogProps {
  repair: RepairRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NotifyCustomerDialog({
  repair,
  open,
  onOpenChange,
}: NotifyCustomerDialogProps) {
  const { t } = useLocale();
  const [templateType, setTemplateType] = useState<
    "received" | "quote_ready" | "in_progress" | "ready" | "custom"
  >("ready");
  const [copied, setCopied] = useState(false);

  const getTemplateText = (type: string, currentRepair: RepairRecord | null) => {
    if (!currentRepair) return "";
    switch (type) {
      case "received":
        return t(
          `Bonjour M./Mme ${currentRepair.customer.name},\nVotre appareil ${currentRepair.device.brand} ${currentRepair.device.model} a bien été pris en charge à notre atelier ${SHOP.name} (Dossier N° ${currentRepair.repairNumber}).\nNos techniciens procèdent actuellement au diagnostic technique.\nContact atelier : +212 722 542 765\nSite : https://benallainfo.ma`,
          `السلام عليكم ${currentRepair.customer.name}،\nالجهاز ديالك ${currentRepair.device.brand} ${currentRepair.device.model} وصل للمحل ${SHOP.name} (الدوسي رقم ${currentRepair.repairNumber}).\nالتقنيين ديالنا غادي يشوفو فين المشكل دابا.\nالهاتف: +212 722 542 765\nالموقع: https://benallainfo.ma`
        );
      case "quote_ready":
        return t(
          `Bonjour M./Mme ${currentRepair.customer.name},\nLe diagnostic de votre ${currentRepair.device.brand} ${currentRepair.device.model} (Dossier N° ${currentRepair.repairNumber}) est terminé.\nMontant du devis estimé : ${formatCurrency(currentRepair.currentQuote.totalTTC)} TTC.\nMerci de nous contacter pour validation des travaux.\nAtelier ${SHOP.name} : +212 722 542 765`,
          `السلام عليكم ${currentRepair.customer.name}،\nسالينا الفحص ديال ${currentRepair.device.brand} ${currentRepair.device.model} (الدوسي رقم ${currentRepair.repairNumber}).\nالثمن التقريبي: ${formatCurrency(currentRepair.currentQuote.totalTTC)}.\nعيّط لينا ولا صيفط لينا باش تأكّد لينا واش نبدأو الخدمة.\n${SHOP.name}: +212 722 542 765`
        );
      case "in_progress":
        return t(
          `Bonjour M./Mme ${currentRepair.customer.name},\nLa réparation de votre ${currentRepair.device.brand} ${currentRepair.device.model} (Dossier N° ${currentRepair.repairNumber}) est actuellement en cours dans notre atelier.\nNous vous préviendrons dès que les tests de validation seront achevés.\n${SHOP.name} : https://benallainfo.ma`,
          `السلام عليكم ${currentRepair.customer.name}،\nالريباراسيون ديال ${currentRepair.device.brand} ${currentRepair.device.model} (الدوسي رقم ${currentRepair.repairNumber}) خدامين عليها دابا ف المحل.\nغادي نعلموك غير يساليو التجارب.\n${SHOP.name}: https://benallainfo.ma`
        );
      case "ready":
      default:
        return t(
          `Bonjour M./Mme ${currentRepair.customer.name},\nBonne nouvelle ! Votre appareil ${currentRepair.device.brand} ${currentRepair.device.model} (Dossier N° ${currentRepair.repairNumber}) a été réparé avec succès et a passé tous les tests de conformité.\nVous pouvez venir le récupérer en magasin.\nSolde à régler : ${formatCurrency(currentRepair.remainingBalance)}.\nAtelier ${SHOP.name} : +212 722 542 765`,
          `السلام عليكم ${currentRepair.customer.name}،\nبشارة زوينة! الجهاز ديالك ${currentRepair.device.brand} ${currentRepair.device.model} (الدوسي رقم ${currentRepair.repairNumber}) تصاوب وتجرّب مزيان.\nتقدر تجي تهزّو من المحل.\nالباقي للخلاص: ${formatCurrency(currentRepair.remainingBalance)}.\n${SHOP.name}: +212 722 542 765`
        );
    }
  };

  const [message, setMessage] = useState(() => getTemplateText("ready", repair));

  if (!repair) return null;

  const cleanPhone = (repair.customer.whatsapp || repair.customer.phone).replace(
    /[^0-9]/g,
    ""
  );

  const handleSelectTemplate = (
    type: "received" | "quote_ready" | "in_progress" | "ready" | "custom"
  ) => {
    setTemplateType(type);
    if (type !== "custom") {
      setMessage(getTemplateText(type, repair));
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(message);
    setCopied(true);
    toast.success(
      t(
        "Message copié dans le presse-papiers.",
        "الرسالة تنسخات — لصّقها فين بغيتي."
      )
    );
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenWhatsApp = () => {
    const encoded = encodeURIComponent(message);
    const url = `https://wa.me/${cleanPhone}?text=${encoded}`;
    window.open(url, "_blank", "noopener,noreferrer");
    toast.info(
      t(
        "Ouverture de WhatsApp dans un nouvel onglet.",
        "واتساب تحلّ ف أونݣلي جديد."
      )
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <MessageSquare className="h-5 w-5 text-emerald-600" />
            <span>{t("Notifier le client —", "عيّط للكليان —")}</span>
            <span className="font-mono text-blue-600">{repair.repairNumber}</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            {t("Destinataire :", "الكليان:")} {repair.customer.name} ({repair.customer.phone})
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2 text-xs">
          {/* Template buttons */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Modèle de message :", "ختار الرسالة:")}
            </Label>
            <div className="grid grid-cols-2 gap-1.5">
              <Button
                type="button"
                variant={templateType === "received" ? "default" : "outline"}
                size="sm"
                onClick={() => handleSelectTemplate("received")}
                className="text-[11px] h-8 justify-start"
              >
                {t("1. Appareil reçu", "1. وصل الجهاز")}
              </Button>
              <Button
                type="button"
                variant={templateType === "quote_ready" ? "default" : "outline"}
                size="sm"
                onClick={() => handleSelectTemplate("quote_ready")}
                className="text-[11px] h-8 justify-start"
              >
                {t("2. Devis disponible", "2. الثمن واجد")}
              </Button>
              <Button
                type="button"
                variant={templateType === "in_progress" ? "default" : "outline"}
                size="sm"
                onClick={() => handleSelectTemplate("in_progress")}
                className="text-[11px] h-8 justify-start"
              >
                {t("3. En cours", "3. كيتصاوب دابا")}
              </Button>
              <Button
                type="button"
                variant={templateType === "ready" ? "default" : "outline"}
                size="sm"
                onClick={() => handleSelectTemplate("ready")}
                className="text-[11px] h-8 justify-start"
              >
                {t("4. Prêt au retrait", "4. الجهاز واجد، يجي يهزّو")}
              </Button>
            </div>
          </div>

          {/* Editable text */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">
              {t("Contenu du message :", "الرسالة:")}
            </Label>
            <Textarea
              rows={6}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="text-xs border-slate-200 font-sans leading-relaxed"
            />
          </div>

          <p className="text-[11px] text-slate-400 italic">
            {t(
              "* Simulation locale : prépare votre message pour WhatsApp ou SMS. Aucun envoi automatique n'est effectué.",
              "* نسخة تجريبية: الرسالة غير كتوجّد ليك لواتساب ولا SMS. حتى شي حاجة ما كتصيفط بوحدها."
            )}
          </p>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            type="button"
            variant="outline"
            onClick={handleCopy}
            className="text-xs h-9 gap-1.5"
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {t("Copier le message", "نسخ الرسالة")}
          </Button>

          <Button
            type="button"
            onClick={handleOpenWhatsApp}
            className="text-xs h-9 bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
          >
            <ExternalLink className="h-4 w-4" />
            {t("Ouvrir dans WhatsApp", "حلّ واتساب")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
