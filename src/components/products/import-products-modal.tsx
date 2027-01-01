"use client";

import * as React from "react";
import { Upload, Download, FileText, AlertCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n";
import { SHOP } from "@/lib/shop";

interface ImportProductsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ImportProductsModal({
  open,
  onOpenChange,
}: ImportProductsModalProps) {
  const { t } = useLocale();
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);

  const handleDownloadTemplate = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      "nom_produit,sku,code_barres,categorie,sous_categorie,marque,prix_achat,prix_vente,quantite,seuil_alerte,garantie,fournisseur\n" +
      "HP EliteBook 840 G7,PC-HP-840G7,194552591001,Laptops Tablets & PCs,PC Portable,HP,6200,7990,5,2,12 mois,Disway Maroc\n" +
      "Samsung Galaxy S24,TEL-SAM-S24,880609489001,Smartphones & Telephones,Samsung Galaxy,Samsung,7100,8990,8,3,12 mois,Samsung Maroc\n";

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      t("modele_import_produits_benallainfo.csv", "namouadaj-sila3-benallainfo.csv")
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-2xl p-6">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-blue-50 text-[#155DFC] flex items-center justify-center dark:bg-blue-950/60 dark:text-blue-400">
              <Upload className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-base font-bold text-[#111B35] dark:text-white">
                {t("Importer des produits (CSV / Excel)", "دخّل السلع من فايل (CSV / Excel)")}
              </DialogTitle>
              <p className="text-xs text-slate-500">
                {t(
                  `Importation en masse de références dans votre catalogue ${SHOP.name}.`,
                  "بدل ما تزيد السلع وحدة بوحدة، دخّلهم كاملين مرة وحدة من فايل."
                )}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 my-2">
          {/* Download sample template */}
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-blue-100 bg-blue-50/50 dark:border-blue-900/40 dark:bg-blue-950/20">
            <div className="flex items-center gap-2.5">
              <FileText className="h-5 w-5 text-[#155DFC]" />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-[#111B35] dark:text-white">
                  {t("Télécharger le modèle de fichier", "نزّل النموذج ديال الفايل")}
                </span>
                <span className="text-[11px] text-slate-500">
                  {t(
                    "Structure de colonnes officielle conforme (CSV encodé UTF-8)",
                    "عمّرو بالسلع ديالك وما تبدّلش العمدان (CSV بـ UTF-8)"
                  )}
                </span>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDownloadTemplate}
              className="gap-1.5 rounded-lg text-xs"
            >
              <Download className="h-3.5 w-3.5" />
              {t("Télécharger .CSV", "نزّل .CSV")}
            </Button>
          </div>

          {/* Drag & drop upload area */}
          <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center hover:border-[#155DFC] transition-colors cursor-pointer dark:border-slate-800">
            <input
              type="file"
              accept=".csv"
              id="csv-file-input"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setSelectedFile(e.target.files[0]);
                }
              }}
            />
            <label
              htmlFor="csv-file-input"
              className="cursor-pointer flex flex-col items-center justify-center space-y-2"
            >
              <div className="h-12 w-12 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center dark:bg-slate-800 dark:text-slate-300">
                <Upload className="h-6 w-6" />
              </div>
              <p className="text-sm font-semibold text-[#111B35] dark:text-white">
                {selectedFile
                  ? selectedFile.name
                  : t(
                      "Glissez votre fichier CSV ici ou cliquez pour parcourir",
                      "جرّ الفايل CSV لهنا، ولا كليكي باش تقلّب عليه"
                    )}
              </p>
              <p className="text-xs text-slate-400">
                {t(
                  "Taille maximale : 10 Mo • Fichiers .csv uniquement",
                  "أقصى حجم: 10 Mo • غير فايلات .csv"
                )}
              </p>
            </label>
          </div>

          {/* Honest notice regarding backend state */}
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/60 text-amber-800 flex items-start gap-2.5 text-xs dark:bg-amber-950/30 dark:border-amber-900 dark:text-amber-300">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
            <div className="space-y-1">
              <p className="font-semibold">
                {t("Préparation visuelle — Phase 2", "هادي غير الشكل — باقي ما خدّامش")}
              </p>
              <p className="leading-relaxed opacity-90">
                {t(
                  "Le modèle CSV est téléchargeable et la maquette est prête. L'analyse et l'insertion automatisée dans la base de données PostgreSQL seront connectées lors de l'intégration Supabase.",
                  "النموذج CSV تقدر تنزّلو دابا. أما إدخال السلع بصح للباز ديال الداتا غادي يخدم ملي نربطو Supabase."
                )}
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl"
          >
            {t("Fermer", "سد")}
          </Button>
          <Button
            type="button"
            disabled
            className="rounded-xl bg-slate-300 text-slate-600 cursor-not-allowed dark:bg-slate-800 dark:text-slate-500"
          >
            {t("Importer (Disponible en Phase 3)", "دخّلهم (باقي ما خدّامش)")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
