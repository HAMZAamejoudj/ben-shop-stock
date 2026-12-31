"use client";

import { useMemo, useState, useEffect } from "react";
import Image from "next/image";
import { Plus, Check, PackageX, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useProductsStore } from "@/stores/products-store";
import { usePosStore } from "@/stores/pos-store";
import { formatCurrency } from "@/lib/formatters";
import { useLocale } from "@/lib/i18n";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { toast } from "sonner";
import type { Product } from "@/types/product";

const PAGE_SIZE = 8;

export function ProductGrid() {
  const { t } = useLocale();
  const products = useProductsStore((state) => state.products);
  const { categoryFilter, searchQuery, cart, addToCart } = usePosStore();
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [categoryFilter, searchQuery]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Category filter
      if (categoryFilter !== "all" && p.category !== categoryFilter) {
        return false;
      }

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = p.name.toLowerCase().includes(q);
        const matchSku = p.sku.toLowerCase().includes(q);
        const matchBarcode = p.barcode.toLowerCase().includes(q);
        const matchBrand = p.brand.toLowerCase().includes(q);
        if (!matchName && !matchSku && !matchBarcode && !matchBrand) {
          return false;
        }
      }

      return true;
    });
  }, [products, categoryFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );
  const startItem = filteredProducts.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(currentPage * PAGE_SIZE, filteredProducts.length);

  const handleAddToCart = (product: Product) => {
    const result = addToCart(product);
    if (result.success) {
      toast.success(t(`${product.name} ajouté au panier.`, `${product.name} تزادت للتيكي.`));
    } else {
      toast.error(result.error || t("Impossible d'ajouter cet article.", "ما قدرناش نزيدو هاد السلعة."));
    }
  };

  return (
    <div className="space-y-3">
      {/* Grid Header */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center gap-1.5 font-semibold text-slate-800">
          <Package className="h-4 w-4 text-blue-600" />
          <span>{t(`Produits disponibles (${filteredProducts.length})`, `السلعة اللي كاينة (${filteredProducts.length})`)}</span>
        </div>
        <span>{t("Cliquer sur un produit ou scanner son code", "كليكي على السلعة ولا سكاني الكود ديالها")}</span>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-2">
          <PackageX className="h-10 w-10 text-slate-300 mx-auto" />
          <h4 className="font-semibold text-slate-700 text-sm">
            {t("Aucun produit ne correspond à votre recherche", "ما لقينا حتى سلعة")}
          </h4>
          <p className="text-xs text-slate-400">
            {t("Essayez de modifier votre mot-clé ou sélectionnez une autre catégorie.", "بدّل الكلمة اللي كتقلّب بيها، ولا ختار نوع آخر.")}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
            {paginatedProducts.map((p) => {
            const isOutOfStock = p.quantity === 0;
            const isLowStock = p.quantity > 0 && p.quantity <= p.alertThreshold;
            const inCart = cart.find((item) => item.productId === p.id);
            const inCartQty = inCart ? inCart.quantity : 0;
            const hasValidPromo = Boolean(
              p.promotionalPrice && p.promotionalPrice > 0 && p.promotionalPrice < p.salePrice
            );
            const effectivePrice = hasValidPromo ? p.promotionalPrice! : p.salePrice;

            return (
              <div
                key={p.id}
                className={`group relative flex flex-col justify-between rounded-2xl border bg-white p-3 shadow-xs transition-all duration-200 hover:shadow-md hover:border-blue-200 ${
                  isOutOfStock ? "opacity-60 bg-slate-50" : ""
                }`}
              >
                {/* Top Badge: in-cart indicator */}
                {inCartQty > 0 && (
                  <div className="absolute top-2 right-2 z-10">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white shadow-xs">
                      {inCartQty}
                    </span>
                  </div>
                )}

                <div>
                  {/* Image container */}
                  <div className="relative aspect-4/3 w-full overflow-hidden rounded-xl border border-slate-100 bg-slate-50/60 p-2 group-hover:bg-blue-50/20 transition-colors">
                    <Image
                      src={p.images[0] || "/images/products/placeholder.svg"}
                      alt={p.name}
                      fill
                      className="object-contain p-1 group-hover:scale-105 transition-transform duration-200"
                    />
                  </div>

                  {/* Product Details */}
                  <div className="mt-2.5 space-y-1">
                    <h4
                      dir="auto"
                      className="font-semibold text-xs text-slate-900 line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors"
                      title={p.name}
                    >
                      {p.name}
                    </h4>

                    <p className="text-[11px] font-mono text-slate-400">
                      {t("Réf. :", "الكود:")} {p.sku}
                    </p>

                    {/* Stock status pill */}
                    <div className="pt-0.5">
                      {isOutOfStock ? (
                        <span className="inline-flex items-center text-[10px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                          {t("Rupture de stock", "سالات")}
                        </span>
                      ) : isLowStock ? (
                        <span className="inline-flex items-center text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                          {t(`Stock : ${p.quantity} restant(s)`, `باقي ${p.quantity}`)}
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          {t(`En stock (${p.quantity})`, `كاين ${p.quantity}`)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Bottom: Price and Add button */}
                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-1.5">
                  <div className="min-w-0">
                    <span className="block whitespace-nowrap text-sm font-bold leading-tight tabular-nums text-emerald-600">
                      {formatCurrency(effectivePrice)}
                    </span>
                    {hasValidPromo && (
                      <span className="whitespace-nowrap text-[10px] tabular-nums text-slate-400 line-through">
                        {formatCurrency(p.salePrice)}
                      </span>
                    )}
                  </div>

                  <Button
                    type="button"
                    size="icon"
                    onClick={() => handleAddToCart(p)}
                    disabled={isOutOfStock || inCartQty >= p.quantity}
                    className="h-8 w-8 rounded-lg bg-[#155DFC] hover:bg-blue-700 text-white shrink-0 shadow-xs cursor-pointer disabled:opacity-40"
                    title={
                      isOutOfStock
                        ? t("Rupture de stock", "سالات من الستوك")
                        : inCartQty >= p.quantity
                        ? t("Stock maximum atteint", "ما بقا والو ف الستوك")
                        : t("Ajouter au panier", "زيدها للتيكي")
                    }
                  >
                    {inCartQty > 0 ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
          </div>

          {filteredProducts.length > PAGE_SIZE && (
            <PaginationBar
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredProducts.length}
              startItem={startItem}
              endItem={endItem}
              itemLabelFr="produits"
              itemLabelDarija="سلعة"
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </div>
  );
}
