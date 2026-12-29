"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { ProductForm } from "@/components/products/product-form";
import { useProductsStore } from "@/stores/products-store";
import { Button } from "@/components/ui/button";

export function EditProductClient() {
  const params = useParams();
  const id = typeof params?.id === "string" ? params.id : "";
  const { getProduct } = useProductsStore();

  const product = getProduct(id);

  if (!product) {
    return (
      <PageContainer>
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center max-w-md mx-auto space-y-4 dark:border-slate-800 dark:bg-[#0B1528]">
          <AlertCircle className="h-10 w-10 text-amber-500 mx-auto" />
          <h2 className="text-lg font-bold text-[#111B35] dark:text-white">
            Produit introuvable
          </h2>
          <p className="text-xs text-slate-500">
            La référence recherchée n&apos;existe pas ou a été réinitialisée.
          </p>
          <Button asChild variant="outline" className="rounded-xl text-xs">
            <Link href="/products">
              <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
              Retour au catalogue
            </Link>
          </Button>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <ProductForm initialProduct={product} isEdit={true} />
    </PageContainer>
  );
}
