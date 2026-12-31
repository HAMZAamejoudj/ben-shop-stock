"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Copy,
  Edit2,
  Trash2,
  Package,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import { formatDateTime } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { useProductsStore } from "@/stores/products-store";
import { useInventoryStore } from "@/stores/inventory-store";
import { formatDateTimeAr } from "@/lib/stock-display";
import { type LabelSize } from "./barcode-label";
import { BarcodePrintModal } from "./barcode-print-modal";
import { MOCK_MOVEMENTS } from "@/data/mock/products-data";
import { ProductDetailOverview } from "./product-detail-overview";
import { ProductDetailBarcode } from "./product-detail-barcode";
import { ProductDetailTabs } from "./product-detail-tabs";

interface ProductDetailViewProps {
  productId: string;
}

export function ProductDetailView({ productId }: ProductDetailViewProps) {
  const { t, isDarija } = useLocale();
  const router = useRouter();
  const { getProduct, deleteProduct, duplicateProduct, products } = useProductsStore();
  const allInventoryMovements = useInventoryStore((state) => state.movements);

  const product = getProduct(productId);

  const [activeImageIndex, setActiveImageIndex] = React.useState<number>(0);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState<boolean>(false);
  const [printModalOpen, setPrintModalOpen] = React.useState<boolean>(false);

  // Label inline controls
  const [labelQty, setLabelQty] = React.useState<number>(12);
  const [labelSize, setLabelSize] = React.useState<LabelSize>("58x40");

  if (!product) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center max-w-md mx-auto space-y-4 dark:border-slate-800 dark:bg-[#0B1528]">
        <Package className="h-10 w-10 text-amber-500 mx-auto" />
        <h2 className="text-lg font-bold text-[#111B35] dark:text-white">
          {t("Produit introuvable", "ما لقيناش هاد السلعة")}
        </h2>
        <p className="text-xs text-slate-500">
          {t(
            "Cette référence n'existe plus ou le catalogue a été réinitialisé.",
            "هاد السلعة تمسحات، ولا الكاتالوݣ تعاود من اللول."
          )}
        </p>
        <Button asChild variant="outline" className="rounded-xl text-xs">
          <Link href="/products">
            {isDarija ? (
              <ArrowRight className="h-3.5 w-3.5 me-1.5" />
            ) : (
              <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
            )}
            {t("Retour à la liste des produits", "رجع لليستة ديال السلع")}
          </Link>
        </Button>
      </div>
    );
  }

  // Stock movements from live inventory store with fallback
  const storeMovementsForProduct = allInventoryMovements.filter(
    (m) => m.productId === product.id
  );

  const movements =
    storeMovementsForProduct.length > 0
      ? storeMovementsForProduct.map((m) => ({
          id: m.id,
          productId: m.productId,
          date: isDarija ? formatDateTimeAr(m.createdAt) : formatDateTime(m.createdAt),
          type: m.quantityDelta > 0 ? "reception" : "sale",
          typeLabel: m.typeLabel,
          quantity: m.quantityDelta,
          stockAfter: m.newQuantity,
          reference: m.reference,
          user: m.user,
        }))
      : MOCK_MOVEMENTS[product.id] || [
          {
            id: "mov-def-1",
            productId: product.id,
            date: t("28 janv. 2025 à 10:24", "28 يناير 2025، 10:24"),
            type: "reception",
            typeLabel: t("Stock initial", "ستوك البداية"),
            quantity: product.quantity,
            stockAfter: product.quantity,
            reference: "INV-INIT-2025",
            user: "Yassine B.",
          },
        ];

  // Financial calculations
  const effectivePrice = product.promotionalPrice || product.salePrice;
  const salePriceHT = effectivePrice / (1 + product.vatRate / 100);
  const marginDH = salePriceHT - product.purchasePrice;
  const marginRate = salePriceHT > 0 ? (marginDH / salePriceHT) * 100 : 0;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(
      t(
        `${label} copié dans le presse-papier.`,
        `${label} تنسخ — دابا تقدر تلصقو فين بغيتي.`
      )
    );
  };

  const handleDuplicate = () => {
    const dup = duplicateProduct(product.id);
    if (dup) {
      toast.success(
        t(`Produit dupliqué avec succès : "${dup.name}"`, `دوّزنا نسخة من "${dup.name}"`),
        {
          description: t(
            `Nouveau SKU généré : ${dup.sku}`,
            `الكود الجديد ديالها: ${dup.sku}`
          ),
        }
      );
      router.push(`/products/${dup.id}`);
    }
  };

  const handleDelete = () => {
    deleteProduct(product.id);
    toast.success(
      t(
        `Le produit "${product.name}" a été supprimé.`,
        `"${product.name}" تمسحات من الكاتالوݣ.`
      )
    );
    router.push("/products");
  };

  // Associated accessories (other accessories from catalog)
  const accessories = products
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.type === "accessory" ||
          p.category.includes("Accessoires") ||
          p.category.includes("أكسيسوار"))
    )
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link
              href="/products"
              className="inline-flex items-center gap-1 hover:text-[#155DFC] transition-colors"
            >
              {isDarija ? <ArrowRight className="h-3.5 w-3.5" /> : <ArrowLeft className="h-3.5 w-3.5" />}
              <span>{t("Produits", "السلع")}</span>
            </Link>
            <span>{t(">", "<")}</span>
            <span
              dir="auto"
              className="font-semibold text-slate-700 dark:text-slate-300 truncate max-w-xs"
            >
              {product.name}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111B35] dark:text-white">
            {t("Fiche produit", "دوسي السلعة")}
          </h1>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDuplicate}
            className="h-9 rounded-xl text-xs gap-1.5 font-medium"
          >
            <Copy className="h-3.5 w-3.5 text-slate-500" />
            <span>{t("Dupliquer", "دير نسخة")}</span>
          </Button>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-9 rounded-xl text-xs gap-1.5 font-medium"
          >
            <Link href={`/products/${product.id}/edit`}>
              <Edit2 className="h-3.5 w-3.5 text-slate-500" />
              <span>{t("Modifier", "بدّل")}</span>
            </Link>
          </Button>

          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setDeleteDialogOpen(true)}
            className="h-9 rounded-xl text-xs gap-1.5 font-medium"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t("Supprimer", "مسح")}</span>
          </Button>
        </div>
      </div>

      <ProductDetailOverview
        product={product}
        activeImageIndex={activeImageIndex}
        onSelectImage={setActiveImageIndex}
        onCopy={handleCopy}
        marginDH={marginDH}
        marginRate={marginRate}
      />

      <ProductDetailBarcode
        product={product}
        labelQty={labelQty}
        onLabelQtyChange={setLabelQty}
        labelSize={labelSize}
        onLabelSizeChange={setLabelSize}
        onOpenPrintModal={() => setPrintModalOpen(true)}
        onCopy={handleCopy}
      />

      <ProductDetailTabs movements={movements} accessories={accessories} />

      {/* نافذة طباعة الإتيكيتات */}
      <BarcodePrintModal
        product={product}
        open={printModalOpen}
        onOpenChange={setPrintModalOpen}
      />

      {/* تأكيد المسح */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("Confirmer la suppression du produit", "واش بصح بغيتي تمسح هاد السلعة؟")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t(
                "Êtes-vous sûr de vouloir supprimer définitivement la fiche de",
                "غادي نمسحو دوسي"
              )}{" "}
              <strong dir="auto" className="text-slate-900 dark:text-white">
                &ldquo;{product.name}&rdquo;
              </strong>{" "}
              ({t("SKU:", "الكود:")} <span dir="ltr">{product.sku}</span>)
              {t(" ?", " نهائيا.")}
              <br />
              <span className="text-[11px] text-amber-600 block mt-2">
                {t(
                  "* Note démo : cette action supprime l'élément en mémoire pour cette session uniquement.",
                  "* ف النسخة التجريبية: كتمسح غير من الذاكرة — ملي تعاود تحمّل التطبيق كترجع."
                )}
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("Annuler", "سمح")}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>
              {t("Supprimer le produit", "إيه، مسحها")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
