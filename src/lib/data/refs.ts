import { createClient } from "@/lib/supabase/client";

/**
 * التطبيق كيخدم بالسميات ("طنجة"، "Samsung"، "تيليفونات")، والباز كتخدم
 * بـ uuid. هاد الملف هو اللي كيترجم بيناتهم.
 *
 * كنحتافظو بالجدول ف الذاكرة: كيتعمر مرة وحدة ملي كتحل الأبليكاسيون.
 * ملي كتكتب شي سمية جديدة (نوع جديد، مارك جديدة)، كنصاوبوها ف الباز
 * وكنزيدوها للجدول — بدل ما نضيّعوها بلا ما نقولو ليك.
 */

export type RefTable = "categories" | "brands" | "suppliers" | "locations";

type Lookup = Map<string, string>; // سمية (بحروف صغار) → uuid

const cache: Record<RefTable, Lookup> = {
  categories: new Map(),
  brands: new Map(),
  suppliers: new Map(),
  locations: new Map(),
};

const names: Record<RefTable, Map<string, string>> = {
  categories: new Map(), // uuid → سمية
  brands: new Map(),
  suppliers: new Map(),
  locations: new Map(),
};

/** الرايونات: (category_id, سمية) → uuid */
const shelves = new Map<string, string>();
const shelfNames = new Map<string, string>();

const key = (s: string) => s.trim().toLowerCase();

export async function loadRefs(): Promise<void> {
  const supabase = createClient();

  const [cats, brands, suppliers, locations, shelfRows] = await Promise.all([
    supabase.from("categories").select("id, name"),
    supabase.from("brands").select("id, name"),
    supabase.from("suppliers").select("id, name"),
    supabase.from("locations").select("id, name"),
    supabase.from("category_shelves").select("id, name, category_id"),
  ]);

  const fill = (table: RefTable, rows: { id: string; name: string }[] | null) => {
    cache[table].clear();
    names[table].clear();
    for (const row of rows ?? []) {
      cache[table].set(key(row.name), row.id);
      names[table].set(row.id, row.name);
    }
  };

  fill("categories", cats.data);
  fill("brands", brands.data);
  fill("suppliers", suppliers.data);
  fill("locations", locations.data);

  shelves.clear();
  shelfNames.clear();
  for (const row of shelfRows.data ?? []) {
    shelves.set(`${row.category_id}::${key(row.name)}`, row.id);
    shelfNames.set(row.id, row.name);
  }
}

export function idOf(table: RefTable, name: string | undefined | null) {
  if (!name) return null;
  return cache[table].get(key(name)) ?? null;
}

export function nameOf(table: RefTable, id: string | null | undefined) {
  if (!id) return "";
  return names[table].get(id) ?? "";
}

/**
 * الـ id ديال سمية. إلا ما كايناش، كنصاوبوها.
 * هكا شي نوع جديد ولا مارك جديدة كيتحفظو بدل ما يطيحو ف null.
 */
export async function ensureId(
  table: RefTable,
  name: string | undefined | null
): Promise<string | null> {
  if (!name || !name.trim()) return null;

  const existing = idOf(table, name);
  if (existing) return existing;

  const supabase = createClient();
  const { data, error } = await supabase
    .from(table)
    .insert({ name: name.trim() })
    .select("id, name")
    .single();

  if (error || !data) return null;

  cache[table].set(key(data.name), data.id);
  names[table].set(data.id, data.name);
  return data.id;
}

export async function ensureShelfId(
  categoryId: string | null,
  name: string | undefined | null
): Promise<string | null> {
  if (!categoryId || !name || !name.trim()) return null;

  const k = `${categoryId}::${key(name)}`;
  const existing = shelves.get(k);
  if (existing) return existing;

  const supabase = createClient();
  const { data, error } = await supabase
    .from("category_shelves")
    .insert({ category_id: categoryId, name: name.trim() })
    .select("id, name")
    .single();

  if (error || !data) return null;

  shelves.set(k, data.id);
  shelfNames.set(data.id, data.name);
  return data.id;
}

export function shelfNameOf(id: string | null | undefined) {
  if (!id) return "";
  return shelfNames.get(id) ?? "";
}
