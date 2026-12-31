"use client";

import * as React from "react";
import { Plus, X } from "lucide-react";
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
import { useCatalogStore } from "@/stores/catalog-store";
import { useLocale } from "@/lib/i18n";
import type { ProductCategory } from "@/types/product";

interface CategoryFormDialogProps {
  /** Omit to create a new family. */
  category?: ProductCategory;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CategoryFormDialog({
  category,
  open,
  onOpenChange,
}: CategoryFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {/* كتعاود تبدا من اللول ف كل مرة كتحل. */}
        {open && (
          <CategoryFormBody category={category} onDone={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function CategoryFormBody({
  category,
  onDone,
}: {
  category?: ProductCategory;
  onDone: () => void;
}) {
  const { t } = useLocale();
  const addCategory = useCatalogStore((s) => s.addCategory);
  const updateCategory = useCatalogStore((s) => s.updateCategory);

  const [name, setName] = React.useState(category?.name ?? "");
  const [rows, setRows] = React.useState<string[]>(
    category?.subCategories.length ? [...category.subCategories] : [""]
  );

  const setRow = (index: number, value: string) =>
    setRows((prev) => prev.map((row, i) => (i === index ? value : row)));

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const subCategories = rows.map((r) => r.trim()).filter(Boolean);

    const result = category
      ? updateCategory(category.id, name, subCategories)
      : addCategory(name, subCategories);

    if (!result.success) {
      toast.error(result.error ?? t("Enregistrement impossible.", "ما قدرناش نسجّلو."));
      return;
    }

    toast.success(
      category
        ? t(`Famille "${name.trim()}" mise à jour.`, `الكاتيݣوري "${name.trim()}" تبدّل.`)
        : t(`Famille "${name.trim()}" créée.`, `الكاتيݣوري "${name.trim()}" تزاد.`)
    );
    onDone();
  };

  return (
    <form onSubmit={submit}>
      <DialogHeader>
        <DialogTitle>
          {category
            ? t("Modifier la famille", "بدّل الكاتيݣوري")
            : t("Nouvelle famille de produits", "كاتيݣوري جديد")}
        </DialogTitle>
        <DialogDescription>
          {t(
            "Une famille regroupe des articles du même genre. Les rayons sont les sous-ensembles à l'intérieur, par exemple « Câbles & Chargeurs ».",
            "الكاتيݣوري كتجمع فيه السلع اللي من نفس النوع. والرايونات هوما التقسيمات اللي داخل فيه، مثلا « كابلات وشارجورات »."
          )}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-5 py-5">
        <div className="space-y-2">
          <Label htmlFor="cat-name">
            {t("Nom de la famille", "سمية الكاتيݣوري")}
          </Label>
          <Input
            id="cat-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("Accessoires & Périphériques", "مثلا: أكسيسوار")}
            className="h-11"
            autoFocus
          />
          {category && (
            <p className="text-sm text-slate-500">
              {t(
                "Renommer la famille met à jour tous les articles qui y sont rangés.",
                "إلا بدّلتي السمية، غادي تتبدّل ف كل السلعة اللي مرتّبة فيها."
              )}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label>{t("Rayons de cette famille", "الرايونات ديال هاد الكاتيݣوري")}</Label>
          <div className="space-y-2">
            {rows.map((row, index) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  value={row}
                  onChange={(e) => setRow(index, e.target.value)}
                  placeholder={t("Câbles & Chargeurs", "مثلا: كابلات وشارجورات")}
                  className="h-11"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11 shrink-0 text-slate-400 hover:text-rose-600"
                  onClick={() => setRows((prev) => prev.filter((_, i) => i !== index))}
                  aria-label={t("Retirer ce rayon", "حيّد هاد الرايون")}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-11 w-full gap-2 rounded-xl"
            onClick={() => setRows((prev) => [...prev, ""])}
          >
            <Plus className="h-4 w-4" />
            {t("Ajouter un rayon", "زيد رايون")}
          </Button>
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
          {category
            ? t("Enregistrer", "سجّل البدال")
            : t("Créer la famille", "زيد الكاتيݣوري")}
        </Button>
      </DialogFooter>
    </form>
  );
}
