/**
 * اللوائح المرجعية ديال المحل: الكاتيجوري، المارك، الفورنيسور،
 * والكليان.
 *
 * هادو ماشي داطا ديال كل نهار — هادو الهيكلة اللي كتسند عليها
 * السلعة. السلعة كتشير ليهم بالسمية ف الكود، وبالـ id ف الباز،
 * والترجمة بين الجوج كتوقع هنا.
 *
 * الرايونات (subCategories) كيعيشو ف طابلة category_shelves
 * مربوطة بالكاتيجوري، ماشي ف عمود ديال نصوص: هاكدا السلعة تقدر
 * تشير لرايون معيّن.
 */

import { createClient } from "@/lib/supabase/client";
import type { ProductCategory, ProductBrand } from "@/types/product";
import type { Supplier, SupplierKind, PaymentTerms } from "@/types/partners";
import type { Customer } from "@/types/sales";

/* ----------------------------- الكاتيجوري ----------------------------- */

interface CategoryRow {
  id: string;
  name: string;
  sort_order: number | null;
  shelves: { id: string; name: string; sort_order: number | null }[] | null;
}

export async function fetchCategories(): Promise<ProductCategory[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, sort_order, shelves:category_shelves(id, name, sort_order)")
    .order("sort_order", { ascending: true, nullsFirst: false })
    .order("name");
  if (error) throw new Error(error.message);

  return (data as CategoryRow[]).map((c) => ({
    id: c.id,
    name: c.name,
    subCategories: (c.shelves ?? [])
      .slice()
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
      .map((s) => s.name),
  }));
}

export async function insertCategory(
  category: ProductCategory
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("categories")
    .insert({ id: category.id, name: category.name });
  if (error) throw new Error(error.message);
  await replaceShelves(category.id, category.subCategories);
}

export async function updateCategory(
  id: string,
  name: string,
  subCategories: string[]
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("categories")
    .update({ name })
    .eq("id", id);
  if (error) throw new Error(error.message);
  await replaceShelves(id, subCategories);
}

/**
 * كنمسحو الرايونات القدام وكنكتبو الجداد. السلعة اللي كانت
 * كتشير لرايون تمسح كترجع بلا رايون (shelf_id → null)، ماشي
 * كتمسح معاه.
 */
async function replaceShelves(categoryId: string, names: string[]) {
  const supabase = createClient();
  const clean = names.map((n) => n.trim()).filter(Boolean);

  const { error: delErr } = await supabase
    .from("category_shelves")
    .delete()
    .eq("category_id", categoryId)
    .not("name", "in", `(${clean.map((n) => `"${n}"`).join(",") || '""'})`);
  if (delErr) throw new Error(delErr.message);

  if (clean.length === 0) return;

  const { data: existing } = await supabase
    .from("category_shelves")
    .select("name")
    .eq("category_id", categoryId);
  const have = new Set((existing ?? []).map((r) => (r as { name: string }).name));

  const missing = clean
    .map((name, i) => ({ category_id: categoryId, name, sort_order: i }))
    .filter((r) => !have.has(r.name));

  if (missing.length > 0) {
    const { error } = await supabase.from("category_shelves").insert(missing);
    if (error) throw new Error(error.message);
  }
}

export async function deleteCategory(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/* ------------------------------- المارك ------------------------------- */

interface BrandRow {
  id: string;
  name: string;
  logo_url: string | null;
  category: { name: string } | null;
}

export async function fetchBrands(): Promise<ProductBrand[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("brands")
    .select("id, name, logo_url, category:categories(name)")
    .order("name");
  if (error) throw new Error(error.message);

  return (data as unknown as BrandRow[]).map((b) => ({
    id: b.id,
    name: b.name,
    category: b.category?.name ?? "",
    logo: b.logo_url ?? undefined,
  }));
}

async function categoryIdByName(name: string): Promise<string | null> {
  if (!name.trim()) return null;
  const supabase = createClient();
  const { data } = await supabase
    .from("categories")
    .select("id")
    .ilike("name", name.trim())
    .maybeSingle();
  return (data as { id: string } | null)?.id ?? null;
}

export async function insertBrand(brand: ProductBrand): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("brands").insert({
    id: brand.id,
    name: brand.name,
    category_id: await categoryIdByName(brand.category),
    logo_url: brand.logo ?? null,
  });
  if (error) throw new Error(error.message);
}

export async function updateBrand(
  id: string,
  name: string,
  category: string
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("brands")
    .update({ name, category_id: await categoryIdByName(category) })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteBrand(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("brands").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/* ----------------------------- الفورنيسور ----------------------------- */

interface SupplierRow {
  id: string;
  name: string;
  kind: SupplierKind | null;
  contact_name: string | null;
  phone: string;
  email: string | null;
  city: string | null;
  address: string | null;
  ice: string | null;
  payment_terms: PaymentTerms | null;
  notes: string | null;
  is_active: boolean | null;
  created_at: string;
}

function toSupplier(r: SupplierRow): Supplier {
  return {
    id: r.id,
    name: r.name,
    kind: (r.kind ?? "grossiste") as SupplierKind,
    contactName: r.contact_name ?? "",
    phone: r.phone,
    email: r.email ?? undefined,
    city: r.city ?? "",
    address: r.address ?? undefined,
    ice: r.ice ?? undefined,
    paymentTerms: (r.payment_terms ?? "comptant") as PaymentTerms,
    notes: r.notes ?? undefined,
    isActive: r.is_active ?? true,
    createdAt: r.created_at,
  };
}

function supplierRow(s: Partial<Supplier>) {
  const row: Record<string, unknown> = {};
  const put = (k: string, v: unknown) => {
    if (v !== undefined) row[k] = v;
  };
  put("name", s.name);
  put("kind", s.kind);
  put("contact_name", s.contactName);
  put("phone", s.phone);
  put("email", s.email ?? null);
  put("city", s.city);
  put("address", s.address ?? null);
  put("ice", s.ice ?? null);
  put("payment_terms", s.paymentTerms);
  put("notes", s.notes ?? null);
  put("is_active", s.isActive);
  return row;
}

export async function fetchSuppliers(): Promise<Supplier[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("suppliers")
    .select("*")
    .order("name");
  if (error) throw new Error(error.message);
  return (data as SupplierRow[]).map(toSupplier);
}

export async function insertSupplier(supplier: Supplier): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("suppliers")
    .insert({ id: supplier.id, ...supplierRow(supplier) });
  if (error) throw new Error(error.message);
}

export async function updateSupplier(
  id: string,
  updates: Partial<Supplier>
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("suppliers")
    .update(supplierRow(updates))
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteSupplier(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("suppliers").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/* ------------------------------ الكليان ------------------------------- */

interface CustomerRow {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  kind: string | null;
  city: string | null;
  address: string | null;
  ice: string | null;
  notes: string | null;
  created_at: string;
}

export async function fetchCustomers(): Promise<Customer[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .order("name");
  if (error) throw new Error(error.message);

  return (data as CustomerRow[]).map((c) => ({
    id: c.id,
    name: c.name,
    phone: c.phone,
    email: c.email ?? undefined,
    notes: c.notes ?? undefined,
    createdAt: c.created_at,
    kind: (c.kind ?? undefined) as Customer["kind"],
    city: c.city ?? undefined,
    address: c.address ?? undefined,
    ice: c.ice ?? undefined,
  }));
}

function customerRow(c: Partial<Customer>) {
  const row: Record<string, unknown> = {};
  const put = (k: string, v: unknown) => {
    if (v !== undefined) row[k] = v;
  };
  put("name", c.name);
  put("phone", c.phone);
  put("email", c.email ?? null);
  put("kind", c.kind);
  put("city", c.city ?? null);
  put("address", c.address ?? null);
  put("ice", c.ice ?? null);
  put("notes", c.notes ?? null);
  return row;
}

export async function insertCustomer(customer: Customer): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("customers")
    .insert({ id: customer.id, ...customerRow(customer) });
  if (error) throw new Error(error.message);
}

export async function updateCustomer(
  id: string,
  updates: Partial<Customer>
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("customers")
    .update(customerRow(updates))
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deleteCustomer(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from("customers").delete().eq("id", id);
  if (error) throw new Error(error.message);
}
