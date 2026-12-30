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
        {/* Remounted on each opening, so the fields always start fresh. */}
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
      toast.error(result.error ?? "Enregistrement impossible.");
      return;
    }

    toast.success(
      category
        ? `Famille "${name.trim()}" mise à jour.`
        : `Famille "${name.trim()}" créée.`
    );
    onDone();
  };

  return (
    <form onSubmit={submit}>
      <DialogHeader>
        <DialogTitle>
          {category ? "Modifier la famille" : "Nouvelle famille de produits"}
        </DialogTitle>
        <DialogDescription>
          Une famille regroupe des articles du même genre. Les rayons sont les
          sous-ensembles à l&apos;intérieur, par exemple « Câbles &amp; Chargeurs ».
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-5 py-5">
        <div className="space-y-2">
          <Label htmlFor="cat-name">Nom de la famille</Label>
          <Input
            id="cat-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Accessoires & Périphériques"
            className="h-11"
            autoFocus
          />
          {category && (
            <p className="text-sm text-slate-500">
              Renommer la famille met à jour tous les articles qui y sont rangés.
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label>Rayons de cette famille</Label>
          <div className="space-y-2">
            {rows.map((row, index) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  value={row}
                  onChange={(e) => setRow(index, e.target.value)}
                  placeholder="Câbles & Chargeurs"
                  className="h-11"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11 shrink-0 text-slate-400 hover:text-rose-600"
                  onClick={() => setRows((prev) => prev.filter((_, i) => i !== index))}
                  aria-label="Retirer ce rayon"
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
            Ajouter un rayon
          </Button>
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" className="h-11" onClick={onDone}>
          Annuler
        </Button>
        <Button
          type="submit"
          className="h-11 bg-[#155DFC] text-white hover:bg-[#1150DC]"
        >
          {category ? "Enregistrer" : "Créer la famille"}
        </Button>
      </DialogFooter>
    </form>
  );
}
