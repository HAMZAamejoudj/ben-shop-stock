import { createClient } from "@/lib/supabase/client";
import type { Product, TechnicalSpecs } from "@/types/product";
import { ensureId, ensureShelfId, idOf } from "./refs";
import { isStoredImageUrl } from "./product-images";

/**
 * قراية وكتابة السلعة ف Supabase.
 *
 * الصف ديال الباز مقسّم على طابلات (المارك، النوع، الرايون، التصاور ف
 * طابلة بوحدها)، والتطبيق كيبغي أوبجي واحد مسطّح. الترجمة كاملة هنا،
 * باش حتى كومبوزان ما يعرف شكل الباز.
 */

interface Named {
  name: string;
}
interface ImageRow {
  url: string;
  sort_order: number;
  is_main: boolean;
}

interface ProductRow {
  id: string;
  name: string;
  type: Product["type"];
  internal_reference: string;
  sku: string;
  barcode: string | null;
  short_description: string;
  description: string;
  status: Product["status"];
  is_featured: boolean;
  purchase_price: number | string;
  sale_price: number | string;
  promotional_price: number | string | null;
  vat_rate: number | string;
  availability: Product["availability"];
  warranty: string;
  quantity: number;
  alert_threshold: number;
  tracking_mode: Product["trackingMode"];
  specs: TechnicalSpecs | null;
  created_at: string;
  updated_at: string;
  brand: Named | null;
  category: Named | null;
  shelf: Named | null;
  supplier: Named | null;
  location: Named | null;
  images: ImageRow[] | null;
}

const SELECT = `
  id, name, type, internal_reference, sku, barcode,
  short_description, description, status, is_featured,
  purchase_price, sale_price, promotional_price, vat_rate,
  availability, warranty, quantity, alert_threshold, tracking_mode,
  specs, created_at, updated_at,
  brand:brands(name),
  category:categories(name),
  shelf:category_shelves(name),
  supplier:suppliers(name),
  location:locations(name),
  images:product_images(url, sort_order, is_main)
`;

/** numeric ف Postgres كيوصل نص، ماشي رقم. */
const num = (v: number | string | null | undefined, fallback = 0): number => {
  if (v === null || v === undefined) return fallback;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
};

function toProduct(row: ProductRow): Product {
  const images = [...(row.images ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order
  );
  const mainIndex = Math.max(
    0,
    images.findIndex((i) => i.is_main)
  );

  return {
    id: row.id,
    name: row.name,
    type: row.type,
    internalReference: row.internal_reference,
    sku: row.sku,
    barcode: row.barcode ?? "",
    brand: row.brand?.name ?? "",
    category: row.category?.name ?? "",
    subCategory: row.shelf?.name ?? "",
    shortDescription: row.short_description,
    description: row.description,
    status: row.status,
    isFeatured: row.is_featured,

    purchasePrice: num(row.purchase_price),
    salePrice: num(row.sale_price),
    promotionalPrice:
      row.promotional_price === null ? undefined : num(row.promotional_price),
    vatRate: num(row.vat_rate, 20),
    availability: row.availability,
    warranty: row.warranty,
    supplier: row.supplier?.name ?? "",

    quantity: row.quantity,
    alertThreshold: row.alert_threshold,
    location: row.location?.name ?? "",
    trackingMode: row.tracking_mode,

    images: images.map((i) => i.url),
    mainImageIndex: mainIndex,

    specs: row.specs ?? {},

    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function fetchProducts(): Promise<Product[]> {
  const supabase = createClient();
  const all: Product[] = [];
  const PAGE = 500;

  // PostgREST كيحدّد عدد الصفوف، فكنجيبوهم على دفعات
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("products")
      .select(SELECT)
      .order("created_at", { ascending: false })
      .range(from, from + PAGE - 1);

    if (error) throw new Error(error.message);
    const rows = (data ?? []) as unknown as ProductRow[];
    all.push(...rows.map(toProduct));
    if (rows.length < PAGE) break;
  }

  return all;
}

/** الحقول ديال طابلة products وحدها — بلا التصاور واللي كيجي من طابلة أخرى. */
async function toRow(p: Partial<Product>) {
  const categoryId = p.category !== undefined
    ? await ensureId("categories", p.category)
    : undefined;

  const row: Record<string, unknown> = {};
  const put = (k: string, v: unknown) => {
    if (v !== undefined) row[k] = v;
  };

  put("name", p.name);
  put("type", p.type);
  put("internal_reference", p.internalReference);
  put("sku", p.sku);
  put("barcode", p.barcode || null);
  put("short_description", p.shortDescription);
  put("description", p.description);
  put("status", p.status);
  put("is_featured", p.isFeatured);
  put("purchase_price", p.purchasePrice);
  put("sale_price", p.salePrice);
  put("promotional_price", p.promotionalPrice ?? null);
  put("vat_rate", p.vatRate);
  put("availability", p.availability);
  put("warranty", p.warranty);
  put("alert_threshold", p.alertThreshold);
  put("tracking_mode", p.trackingMode);
  put("specs", p.specs);

  if (categoryId !== undefined) put("category_id", categoryId);
  if (p.brand !== undefined) put("brand_id", await ensureId("brands", p.brand));
  if (p.supplier !== undefined)
    put("supplier_id", await ensureId("suppliers", p.supplier));
  if (p.location !== undefined)
    put("location_id", await ensureId("locations", p.location));
  if (p.subCategory !== undefined) {
    const catId = categoryId ?? (p.category ? idOf("categories", p.category) : null);
    put("shelf_id", await ensureShelfId(catId, p.subCategory));
  }

  // ملاحظة: quantity ما كيتكتبش هنا نيشان — كاين trigger ف الباز
  // كيرفضها. الستوك كيتبدّل غير عبر apply_stock_movement().

  return row;
}

async function saveImages(productId: string, product: Partial<Product>) {
  if (product.images === undefined) return;

  const supabase = createClient();
  await supabase.from("product_images").delete().eq("product_id", productId);

  if (product.images.length === 0) return;

  // حاجز: غير الروابط ديال الستوراج كيدخلو. blob: كتموت ملي يتسد
  // البراوزر، وdata: معناها التصويرة كاملة بالـ base64 داخلة
  // للباز — جوج طرق باش نضيعو التصاور ولا نعمرو الباز.
  const main = product.mainImageIndex ?? 0;
  const rows = product.images
    .map((url, i) => ({ url, isMain: i === main }))
    .filter(({ url }) => isStoredImageUrl(url))
    .map(({ url, isMain }, i) => ({
      product_id: productId,
      url,
      sort_order: i,
      is_main: isMain,
    }));

  if (rows.length === 0) return;
  // إلا طاحت التصويرة الرئيسية ف الفلتر، نديرو اللولة هي الرئيسية.
  if (!rows.some((r) => r.is_main)) rows[0].is_main = true;

  await supabase.from("product_images").insert(rows);
}

/**
 * كتصاوب السلعة. الكمية الأولانية كتدوز عبر حركة ستوك، ماشي نيشان
 * ف العمود — باش تبان ف جورنال الحركات بحال أي دخول آخر.
 */
export async function insertProduct(product: Product): Promise<void> {
  const supabase = createClient();
  const row = await toRow(product);
  row.id = product.id;

  const { error } = await supabase.from("products").insert(row);
  if (error) throw new Error(error.message);

  await saveImages(product.id, product);

  if (product.quantity > 0) {
    const { error: moveError } = await supabase.rpc("apply_stock_movement", {
      p_product_id: product.id,
      p_type: "INITIAL_STOCK",
      p_delta: product.quantity,
      p_reason: "الكمية الأولانية ملي تزادت السلعة",
      p_reference: product.sku,
      p_unit_cost: product.purchasePrice,
      p_serials: product.serialNumber ? [product.serialNumber] : [],
      p_location_id: idOf("locations", product.location),
    });
    if (moveError) throw new Error(moveError.message);
  }
}

export async function updateProduct(
  id: string,
  updates: Partial<Product>
): Promise<void> {
  const supabase = createClient();
  const row = await toRow(updates);

  if (Object.keys(row).length > 0) {
    const { error } = await supabase.from("products").update(row).eq("id", id);
    if (error) throw new Error(error.message);
  }

  await saveImages(id, updates);
}

export async function deleteProducts(ids: string[]): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("products").delete().in("id", ids);
  if (error) throw new Error(error.message);
}
