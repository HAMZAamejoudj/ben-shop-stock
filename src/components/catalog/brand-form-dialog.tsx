"use client";

import * as React from "react";
import { toast } from "sonner";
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
import { useCatalogStore } from "@/stores/catalog-store";
import { useLocale } from "@/lib/i18n";
import type { ProductBrand } from "@/types/product";

export function BrandFormDialog({
  open,
  onOpenChange,
  brand,
  categories,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brand?: ProductBrand;
  categories: string[];
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && (
          <BrandFormBody
            brand={brand}
            categories={categories}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function BrandFormBody({
  brand,
  categories,
  onDone,
}: {
  brand?: ProductBrand;
  categories: string[];
  onDone: () => void;
}) {
  const { t } = useLocale();
  const addBrand = useCatalogStore((s) => s.addBrand);
  const updateBrand = useCatalogStore((s) => s.updateBrand);

  const [name, setName] = React.useState(brand?.name ?? "");
  const [category, setCategory] = React.useState(brand?.category ?? categories[0] ?? "");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const result = brand
      ? updateBrand(brand.id, name, category)
      : addBrand(name, category);

    if (!result.success) {
      toast.error(result.error ?? t("Enregistrement impossible.", "ما قدرناش نسجّلوها."));
      return;
    }
    toast.success(
      brand
        ? t(`Marque "${name.trim()}" mise à jour.`, `الماركة "${name.trim()}" تبدّلات.`)
        : t(`Marque "${name.trim()}" créée.`, `الماركة "${name.trim()}" تزادت.`)
    );
    onDone();
  };

  return (
    <form onSubmit={submit}>
      <DialogHeader>
        <DialogTitle>
          {brand
            ? t("Modifier la marque", "بدّل الماركة")
            : t("Nouvelle marque", "ماركة جديدة")}
        </DialogTitle>
        <DialogDescription>
          {t(
            "La famille indique le rayon principal de la marque ; elle sert à filtrer le catalogue.",
            "الكاتيݣوري كيقول ف أي قسم كتدخل هاد الماركة — كيخدمك باش تفيلتري السلعة من بعد."
          )}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-5 py-5">
        <div className="space-y-2">
          <Label htmlFor="brand-name">{t("Nom de la marque", "سمية الماركة")}</Label>
          <Input
            id="brand-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("Samsung", "مثلا: Samsung")}
            className="h-11"
            autoFocus
          />
          {brand && (
            <p className="text-sm text-slate-500">
              {t(
                "Renommer la marque met à jour tous les articles concernés.",
                "إلا بدّلتي السمية، غادي تتبدّل ف كل السلعة اللي عندها هاد الماركة."
              )}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="brand-category">
            {t("Famille principale", "الكاتيݣوري الرئيسي")}
          </Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger id="brand-category" className="h-11">
              <SelectValue placeholder={t("Choisir une famille", "ختار كاتيݣوري")} />
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
          {brand
            ? t("Enregistrer", "سجّل البدال")
            : t("Créer la marque", "زيد الماركة")}
        </Button>
      </DialogFooter>
    </form>
  );
}
