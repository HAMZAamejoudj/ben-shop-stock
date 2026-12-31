"use client";

import * as React from "react";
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
import { useLocale } from "@/lib/i18n";
import { BarcodePrintModal } from "./barcode-print-modal";
import type { Product } from "@/types/product";

interface ProductsTableDialogsProps {
  printProduct: Product | null;
  onClosePrint: () => void;
  deleteCandidate: Product | null;
  onCloseDelete: () => void;
  onConfirmDelete: () => void;
  bulkDeleteOpen: boolean;
  onBulkDeleteOpenChange: (open: boolean) => void;
  selectedCount: number;
  onConfirmBulkDelete: () => void;
}

export function ProductsTableDialogs({
  printProduct,
  onClosePrint,
  deleteCandidate,
  onCloseDelete,
  onConfirmDelete,
  bulkDeleteOpen,
  onBulkDeleteOpenChange,
  selectedCount,
  onConfirmBulkDelete,
}: ProductsTableDialogsProps) {
  const { t } = useLocale();

  return (
    <>
      {/* Barcode Print Modal */}
      {printProduct && (
        <BarcodePrintModal
          product={printProduct}
          open={Boolean(printProduct)}
          onOpenChange={(open) => !open && onClosePrint()}
        />
      )}

      {/* Single Delete Confirmation Dialog */}
      <AlertDialog
        open={Boolean(deleteCandidate)}
        onOpenChange={(open) => !open && onCloseDelete()}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("Confirmer la suppression du produit", "واش بصح بغيتي تمسح هاد السلعة؟")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("Êtes-vous sûr de vouloir supprimer le produit", "غادي تمسح")}{" "}
              <strong className="text-slate-900 dark:text-white">
                &ldquo;{deleteCandidate?.name}&rdquo;
              </strong>{" "}
              {t(
                `(SKU: ${deleteCandidate?.sku}) ?`,
                `(الكود: ${deleteCandidate?.sku}) من الكاطالوݣ.`
              )}
              <br />
              <span className="text-[11px] text-amber-600 block mt-2">
                {t(
                  "* Note démo : cette action supprime l'élément en mémoire pour cette session uniquement.",
                  "⚠ هاد السلعة غادي تتحيّد من الباز دوني — ما كاينش الرجوع لور."
                )}
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Annuler", "لا، بلاتي")}</AlertDialogCancel>
            <AlertDialogAction onClick={onConfirmDelete}>
              {t("Supprimer le produit", "إيه، مسحها")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Delete Confirmation Dialog */}
      <AlertDialog open={bulkDeleteOpen} onOpenChange={onBulkDeleteOpenChange}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("Confirmer la suppression groupée", "واش بصح بغيتي تمسحهم كاملين؟")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("Êtes-vous sûr de vouloir supprimer les", "غادي تمسح")}{" "}
              <strong className="text-slate-900 dark:text-white">
                {t(
                  `${selectedCount} produits sélectionnés`,
                  `${selectedCount} ديال السلع اللي ختاريتي`
                )}
              </strong>{" "}
              ?
              <br />
              <span className="text-[11px] text-amber-600 block mt-2">
                {t(
                  "* Note démo : cette action supprime les éléments en mémoire pour cette session uniquement.",
                  "⚠ هاد السلع غادي يتحيّدو من الباز دوني — ما كاينش الرجوع لور."
                )}
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Annuler", "لا، بلاتي")}</AlertDialogCancel>
            <AlertDialogAction onClick={onConfirmBulkDelete}>
              {t(`Supprimer les ${selectedCount} produits`, "إيه، مسحهم كاملين")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
