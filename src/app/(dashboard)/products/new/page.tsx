import { PageContainer } from "@/components/layout/page-container";
import { ProductForm } from "@/components/products/product-form";

export const metadata = {
  title: "Ajouter un produit | Ben Alla Info Management",
};

export default function NewProductPage() {
  return (
    <PageContainer>
      <ProductForm />
    </PageContainer>
  );
}
