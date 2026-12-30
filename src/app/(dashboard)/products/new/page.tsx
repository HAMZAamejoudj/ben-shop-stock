import { PageContainer } from "@/components/layout/page-container";
import { ProductForm } from "@/components/products/product-form";

export const metadata = {
  title: "Ajouter un produit | Ben Alla Info Management",
};

/**
 * Scanning an unknown code at the till or in the stockroom lands here with
 * `?barcode=…`, so the article is created against the code that was just
 * read instead of someone copying the digits across by hand.
 */
export default async function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<{ barcode?: string }>;
}) {
  const { barcode } = await searchParams;

  return (
    <PageContainer>
      <ProductForm scannedBarcode={barcode} />
    </PageContainer>
  );
}
