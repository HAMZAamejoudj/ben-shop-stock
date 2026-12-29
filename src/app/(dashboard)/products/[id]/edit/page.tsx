import { Suspense } from "react";
import { EditProductClient } from "./edit-product-client";
import { INITIAL_PRODUCTS } from "@/data/mock/products-data";

export const metadata = {
  title: "Modifier le produit | Ben Alla Info Management",
};

export function generateStaticParams() {
  return INITIAL_PRODUCTS.map((p) => ({
    id: p.id,
  }));
}

export default function EditProductPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 flex items-center justify-center text-sm text-slate-400">
          Chargement du formulaire...
        </div>
      }
    >
      <EditProductClient />
    </Suspense>
  );
}
