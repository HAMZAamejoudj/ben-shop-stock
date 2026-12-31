"use client";

import { ClipboardCheck, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import type { InventoryCountSession } from "@/types/inventory";

interface CreateCountSessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  category: string;
  location: string;
  notes: string;
  categories: string[];
  onTitleChange: (val: string) => void;
  onCategoryChange: (val: string) => void;
  onLocationChange: (val: string) => void;
  onNotesChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function CreateCountSessionDialog({
  open,
  onOpenChange,
  title,
  category,
  location,
  notes,
  categories,
  onTitleChange,
  onCategoryChange,
  onLocationChange,
  onNotesChange,
  onSubmit,
}: CreateCountSessionDialogProps) {
  const { t } = useLocale();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <form onSubmit={onSubmit}>
          <DialogHeader>
            <div className="flex items-center gap-2 text-blue-600">
              <ClipboardCheck className="h-5 w-5" />
              <DialogTitle className="text-xl">Créer un inventaire physique</DialogTitle>
            </div>
            <DialogDescription>
              {t(
                "Initialise une campagne de comptage en gelant le stock théorique de référence.",
                "التطبيق كيسجّل الأرقام اللي عندو دابا، وانت تمشي تحسب ف المحل وتعمّر اللي لقيتي."
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="my-4 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="session-title" className="text-xs font-semibold">
                {t("Titre de l'inventaire *", "سمّي هاد الحسبان ⭐")}
              </Label>
              <Input
                id="session-title"
                placeholder={t(
                  "Ex: Inventaire général fin de mois / Smartphones vitrine",
                  "مثلا: حسبان آخر الشهر / تيليفونات الفيترين"
                )}
                value={title}
                onChange={(e) => onTitleChange(e.target.value)}
                className="h-10"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="session-cat" className="text-xs font-semibold">
                  {t("Périmètre / Catégorie", "أشمن نوع")}
                </Label>
                <Select value={category} onValueChange={onCategoryChange}>
                  <SelectTrigger id="session-cat" className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("Tous les produits", "كلشي")}</SelectItem>
                    {categories.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="session-loc" className="text-xs font-semibold">
                  {t("Emplacement magasin", "فين ف المحل")}
                </Label>
                <Input
                  id="session-loc"
                  value={location}
                  onChange={(e) => onLocationChange(e.target.value)}
                  placeholder={t("Ex: Magasin Principal", "مثلا: المحل الكبير")}
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="session-notes" className="text-xs font-semibold">
                {t("Notes / Directives de comptage", "ملاحظات للي غادي يحسب")}
              </Label>
              <Textarea
                id="session-notes"
                value={notes}
                onChange={(e) => onNotesChange(e.target.value)}
                placeholder={t(
                  "Instructions pour les équipes en rayon...",
                  "شنو خاصهم يديرو، منين يبداو..."
                )}
                rows={2}
                className="resize-none text-xs"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("Annuler", "بلاتي")}
            </Button>
            <Button type="submit" className="bg-[#155DFC] hover:bg-blue-700 text-white">
              {t("Générer la session", "بدا الحسبان")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface ApproveCountSessionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session: InventoryCountSession | undefined;
  isSubmitting: boolean;
  onConfirm: () => void;
}

export function ApproveCountSessionDialog({
  open,
  onOpenChange,
  session,
  isSubmitting,
  onConfirm,
}: ApproveCountSessionDialogProps) {
  const { t } = useLocale();
  const discQty = session?.totalDiscrepancyQuantity ?? 0;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-2 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
            <AlertDialogTitle>
              {t(
                "Régulariser et clôturer l'inventaire ?",
                "واش بصح نصححو الستوك ونساليو؟"
              )}
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="space-y-2 text-xs text-slate-600">
            <p>
              {t(
                <>
                  Cette action va enregistrer des <strong>mouvements d&apos;ajustement immuables</strong> dans l&apos;historique pour chaque article dont l&apos;écart est non nul.
                </>,
                <>
                  غادي نسجلو <strong>تصحيحات ما كيتمسحوش</strong> ف كلشي اللي وقع، لكل سلعة فيها فرق.
                </>
              )}
            </p>
            <p>
              {t("Écart global :", "الفرق الكامل:")}{" "}
              <strong>
                {discQty > 0 ? "+" : ""}
                {discQty} {t("unité(s)", "وحدة")}
              </strong>{" "}
              {t("pour un impact de", "بقيمة")}{" "}
              <strong>{formatCurrency(session?.totalDiscrepancyValueHT || 0)} {t("HT", "")}</strong>.
            </p>
            <p className="font-semibold text-slate-800">
              {t(
                "Une fois validée, la session d'inventaire sera verrouillée définitivement.",
                "ملي تصادق، هاد الحسبان كيتسدّ ومايمكنش تبدلو."
              )}
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isSubmitting}>
            {t("Annuler", "بلاتي")}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isSubmitting}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {t("Confirmer la régularisation", "إيه، صحّح الستوك")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
