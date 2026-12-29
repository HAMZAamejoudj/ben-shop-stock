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
  const [templateType, setTemplateType] = useState<
    "received" | "quote_ready" | "in_progress" | "ready" | "custom"
  >("ready");
  const [copied, setCopied] = useState(false);

  const getTemplateText = (type: string, currentRepair: RepairRecord | null) => {
    if (!currentRepair) return "";
    switch (type) {
      case "received":
        return `Bonjour M./Mme ${currentRepair.customer.name},\nVotre appareil ${currentRepair.device.brand} ${currentRepair.device.model} a bien été pris en charge à notre atelier Ben Alla Info (Dossier N° ${currentRepair.repairNumber}).\nNos techniciens procèdent actuellement au diagnostic technique.\nContact atelier : +212 722 542 765\nSite : https://benallainfo.ma`;
      case "quote_ready":
        return `Bonjour M./Mme ${currentRepair.customer.name},\nLe diagnostic de votre ${currentRepair.device.brand} ${currentRepair.device.model} (Dossier N° ${currentRepair.repairNumber}) est terminé.\nMontant du devis estimé : ${formatCurrency(currentRepair.currentQuote.totalTTC)} TTC.\nMerci de nous contacter pour validation des travaux.\nAtelier Ben Alla Info : +212 722 542 765`;
      case "in_progress":
        return `Bonjour M./Mme ${currentRepair.customer.name},\nLa réparation de votre ${currentRepair.device.brand} ${currentRepair.device.model} (Dossier N° ${currentRepair.repairNumber}) est actuellement en cours dans notre atelier.\nNous vous préviendrons dès que les tests de validation seront achevés.\nBen Alla Info : https://benallainfo.ma`;
      case "ready":
      default:
        return `Bonjour M./Mme ${currentRepair.customer.name},\nBonne nouvelle ! Votre appareil ${currentRepair.device.brand} ${currentRepair.device.model} (Dossier N° ${currentRepair.repairNumber}) a été réparé avec succès et a passé tous les tests de conformité.\nVous pouvez venir le récupérer en magasin.\nSolde à régler : ${formatCurrency(currentRepair.remainingBalance)}.\nAtelier Ben Alla Info : +212 722 542 765`;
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
    toast.success("Message copié dans le presse-papiers !");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenWhatsApp = () => {
    const encoded = encodeURIComponent(message);
    const url = `https://wa.me/${cleanPhone}?text=${encoded}`;
    window.open(url, "_blank", "noopener,noreferrer");
    toast.info("WhatsApp Web ouvert dans un nouvel onglet.");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <MessageSquare className="h-5 w-5 text-emerald-600" />
            <span>Notifier le client —</span>
            <span className="font-mono text-blue-600">{repair.repairNumber}</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Destinataire : {repair.customer.name} ({repair.customer.phone})
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2 text-xs">
          {/* Template buttons */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">
              Modèle de notification :
            </Label>
            <div className="grid grid-cols-2 gap-1.5">
              <Button
                type="button"
                variant={templateType === "received" ? "default" : "outline"}
                size="sm"
                onClick={() => handleSelectTemplate("received")}
                className="text-[11px] h-8 justify-start"
              >
                1. Dépôt / Réception
              </Button>
              <Button
                type="button"
                variant={templateType === "quote_ready" ? "default" : "outline"}
                size="sm"
                onClick={() => handleSelectTemplate("quote_ready")}
                className="text-[11px] h-8 justify-start"
              >
                2. Devis disponible
              </Button>
              <Button
                type="button"
                variant={templateType === "in_progress" ? "default" : "outline"}
                size="sm"
                onClick={() => handleSelectTemplate("in_progress")}
                className="text-[11px] h-8 justify-start"
              >
                3. Intervention en cours
              </Button>
              <Button
                type="button"
                variant={templateType === "ready" ? "default" : "outline"}
                size="sm"
                onClick={() => handleSelectTemplate("ready")}
                className="text-[11px] h-8 justify-start"
              >
                4. Appareil prêt au retrait
              </Button>
            </div>
          </div>

          {/* Editable text */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">
              Contenu du message :
            </Label>
            <Textarea
              rows={6}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="text-xs border-slate-200 font-sans leading-relaxed"
            />
          </div>

          <p className="text-[11px] text-slate-400 italic">
            * Mode démonstration : Le message est préparé pour WhatsApp Web ou SMS manuel. Aucun envoi automatique n&apos;est déclenché sans votre confirmation externe.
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
            Copier le message
          </Button>

          <Button
            type="button"
            onClick={handleOpenWhatsApp}
            className="text-xs h-9 bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
          >
            <ExternalLink className="h-4 w-4" />
            Ouvrir WhatsApp
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
