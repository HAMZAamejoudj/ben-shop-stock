import { Suspense } from "react";
import { EditProductClient } from "./edit-product-client";

export const metadata = {
  title: "Modifier le produit | Ben Alla Info Management",
};

// بلا generateStaticParams: السلعة كتسكن ف الباز دوني والـ id ديالها
// كيتصاوب تما، فما كاين حتى رابط نعرفوه قبل الوقت. نقص الفونكسيون
// كيخلي الصفحة تترندر ملي كتطلب — وهادا اللي بغينا.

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
