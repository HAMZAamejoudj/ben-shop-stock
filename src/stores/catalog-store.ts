import { create } from "zustand";
import type { ProductCategory, ProductBrand } from "@/types/product";
import type { Supplier } from "@/types/partners";
import { PRODUCT_CATEGORIES, PRODUCT_BRANDS } from "@/data/mock/products-data";
import { INITIAL_SUPPLIERS } from "@/data/mock/partners-data";
import { useProductsStore } from "./products-store";
import * as db from "@/lib/data/catalog";
import { reportSaveFailure } from "@/lib/data/save-failure";

type Result = { success: boolean; error?: string };

/**
 * The shop's reference lists: categories, brands and suppliers.
 *
 * Products point at these by **name**, not by id, so renaming one has to
 * rewrite every product that uses it, and deleting one is refused while
 * any product still does. Letting either slip is how a catalogue ends up
 * with articles filed under a family that no longer exists.
 */
interface CatalogState {
  categories: ProductCategory[];
  brands: ProductBrand[];
  suppliers: Supplier[];

  addCategory: (name: string, subCategories: string[]) => Result;
  updateCategory: (id: string, name: string, subCategories: string[]) => Result;
  deleteCategory: (id: string) => Result;

  addBrand: (name: string, category: string) => Result;
  updateBrand: (id: string, name: string, category: string) => Result;
  deleteBrand: (id: string) => Result;

  addSupplier: (data: Omit<Supplier, "id" | "createdAt">) => Result;
  updateSupplier: (id: string, updates: Partial<Supplier>) => Result;
  deleteSupplier: (id: string) => Result;
  getSupplier: (id: string) => Supplier | undefined;

  /** كيجيب اللوائح من الباز. كيتنادى مرة ملي كتحل لابليكاسيون. */
  loadCatalog: () => Promise<void>;
}

/** Products referencing a category / brand / supplier by name. */
function countProductsBy(field: "category" | "brand" | "supplier", name: string) {
  return useProductsStore
    .getState()
    .products.filter((p) => p[field] === name).length;
}

/** Rewrites every product that referenced the old name. */
function renameOnProducts(
  field: "category" | "brand" | "supplier",
  from: string,
  to: string
) {
  if (from === to) return;
  const { products } = useProductsStore.getState();
  useProductsStore.setState({
    products: products.map((p) => (p[field] === from ? { ...p, [field]: to } : p)),
  });
}

export const useCatalogStore = create<CatalogState>((set, get) => ({
  // كنبداو باللوائح المحلية باش الشاشة ما تبانش خاوية ف أول لحظة،
  // ومن بعد loadCatalog كيعوضهم باللي كاين ف الباز.
  categories: PRODUCT_CATEGORIES,
  brands: PRODUCT_BRANDS,
  suppliers: INITIAL_SUPPLIERS,

  loadCatalog: async () => {
    const [categories, brands, suppliers] = await Promise.all([
      db.fetchCategories(),
      db.fetchBrands(),
      db.fetchSuppliers(),
    ]);
    set({ categories, brands, suppliers });
  },

  /* ---------------------------------------------------------------- */
  /*  Categories                                                       */
  /* ---------------------------------------------------------------- */

  addCategory: (name, subCategories) => {
    const clean = name.trim();
    if (!clean) return { success: false, error: "Donnez un nom à la famille." };
    if (get().categories.some((c) => c.name.toLowerCase() === clean.toLowerCase())) {
      return { success: false, error: `La famille "${clean}" existe déjà.` };
    }

    // الباز كتسنى uuid، ماشي slug. الـ slug بقا غير ف الروابط.
    const row = {
      id: crypto.randomUUID(),
      name: clean,
      subCategories: subCategories.map((s) => s.trim()).filter(Boolean),
    };
    const before = get().categories;
    set((state) => ({ categories: [...state.categories, row] }));

    db.insertCategory(row).catch((e) => {
      set({ categories: before });
      reportSaveFailure("ما تزاداتش العائلة", clean, e);
    });
    return { success: true };
  },

  updateCategory: (id, name, subCategories) => {
    const existing = get().categories.find((c) => c.id === id);
    if (!existing) return { success: false, error: "Famille introuvable." };

    const clean = name.trim();
    if (!clean) return { success: false, error: "Donnez un nom à la famille." };
    if (
      get().categories.some(
        (c) => c.id !== id && c.name.toLowerCase() === clean.toLowerCase()
      )
    ) {
      return { success: false, error: `La famille "${clean}" existe déjà.` };
    }

    // The articles carry the name, so they have to follow it.
    renameOnProducts("category", existing.name, clean);

    const shelves = subCategories.map((s) => s.trim()).filter(Boolean);
    const before = get().categories;
    set((state) => ({
      categories: state.categories.map((c) =>
        c.id === id ? { ...c, name: clean, subCategories: shelves } : c
      ),
    }));

    db.updateCategory(id, clean, shelves).catch((e) => {
      set({ categories: before });
      reportSaveFailure("ما تبدلاتش العائلة", clean, e);
    });
    return { success: true };
  },

  deleteCategory: (id) => {
    const existing = get().categories.find((c) => c.id === id);
    if (!existing) return { success: false, error: "Famille introuvable." };

    const used = countProductsBy("category", existing.name);
    if (used > 0) {
      return {
        success: false,
        error: `Impossible de supprimer : ${used} article(s) sont rangés dans "${existing.name}". Déplacez-les d'abord dans une autre famille.`,
      };
    }

    const before = get().categories;
    set((state) => ({ categories: state.categories.filter((c) => c.id !== id) }));
    db.deleteCategory(id).catch((e) => {
      set({ categories: before });
      reportSaveFailure("ما تمسحاتش العائلة", existing.name, e);
    });
    return { success: true };
  },

  /* ---------------------------------------------------------------- */
  /*  Brands                                                           */
  /* ---------------------------------------------------------------- */

  addBrand: (name, category) => {
    const clean = name.trim();
    if (!clean) return { success: false, error: "Donnez un nom à la marque." };
    if (get().brands.some((b) => b.name.toLowerCase() === clean.toLowerCase())) {
      return { success: false, error: `La marque "${clean}" existe déjà.` };
    }

    const row = { id: crypto.randomUUID(), name: clean, category };
    const before = get().brands;
    set((state) => ({ brands: [...state.brands, row] }));

    db.insertBrand(row).catch((e) => {
      set({ brands: before });
      reportSaveFailure("ما تزاداتش المارك", clean, e);
    });
    return { success: true };
  },

  updateBrand: (id, name, category) => {
    const existing = get().brands.find((b) => b.id === id);
    if (!existing) return { success: false, error: "Marque introuvable." };

    const clean = name.trim();
    if (!clean) return { success: false, error: "Donnez un nom à la marque." };
    if (
      get().brands.some(
        (b) => b.id !== id && b.name.toLowerCase() === clean.toLowerCase()
      )
    ) {
      return { success: false, error: `La marque "${clean}" existe déjà.` };
    }

    renameOnProducts("brand", existing.name, clean);

    const before = get().brands;
    set((state) => ({
      brands: state.brands.map((b) =>
        b.id === id ? { ...b, name: clean, category } : b
      ),
    }));

    db.updateBrand(id, clean, category).catch((e) => {
      set({ brands: before });
      reportSaveFailure("ما تبدلاتش المارك", clean, e);
    });
    return { success: true };
  },

  deleteBrand: (id) => {
    const existing = get().brands.find((b) => b.id === id);
    if (!existing) return { success: false, error: "Marque introuvable." };

    const used = countProductsBy("brand", existing.name);
    if (used > 0) {
      return {
        success: false,
        error: `Impossible de supprimer : ${used} article(s) portent la marque "${existing.name}".`,
      };
    }

    const before = get().brands;
    set((state) => ({ brands: state.brands.filter((b) => b.id !== id) }));
    db.deleteBrand(id).catch((e) => {
      set({ brands: before });
      reportSaveFailure("ما تمسحاتش المارك", existing.name, e);
    });
    return { success: true };
  },

  /* ---------------------------------------------------------------- */
  /*  Suppliers                                                        */
  /* ---------------------------------------------------------------- */

  addSupplier: (data) => {
    const clean = data.name.trim();
    if (!clean) return { success: false, error: "Donnez un nom au fournisseur." };
    if (!data.phone.trim()) {
      return { success: false, error: "Un numéro de téléphone est nécessaire." };
    }
    if (get().suppliers.some((s) => s.name.toLowerCase() === clean.toLowerCase())) {
      return { success: false, error: `Le fournisseur "${clean}" existe déjà.` };
    }

    const row: Supplier = {
      ...data,
      name: clean,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    const before = get().suppliers;
    set((state) => ({ suppliers: [...state.suppliers, row] }));

    db.insertSupplier(row).catch((e) => {
      set({ suppliers: before });
      reportSaveFailure("ما تزادش الفورنيسور", clean, e);
    });
    return { success: true };
  },

  updateSupplier: (id, updates) => {
    const existing = get().suppliers.find((s) => s.id === id);
    if (!existing) return { success: false, error: "Fournisseur introuvable." };

    if (updates.name !== undefined) {
      const clean = updates.name.trim();
      if (!clean) return { success: false, error: "Donnez un nom au fournisseur." };
      if (
        get().suppliers.some(
          (s) => s.id !== id && s.name.toLowerCase() === clean.toLowerCase()
        )
      ) {
        return { success: false, error: `Le fournisseur "${clean}" existe déjà.` };
      }
      renameOnProducts("supplier", existing.name, clean);
      updates = { ...updates, name: clean };
    }

    const patch = updates;
    const before = get().suppliers;
    set((state) => ({
      suppliers: state.suppliers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));

    db.updateSupplier(id, patch).catch((e) => {
      set({ suppliers: before });
      reportSaveFailure("ما تبدلش الفورنيسور", existing.name, e);
    });
    return { success: true };
  },

  deleteSupplier: (id) => {
    const existing = get().suppliers.find((s) => s.id === id);
    if (!existing) return { success: false, error: "Fournisseur introuvable." };

    const used = countProductsBy("supplier", existing.name);
    if (used > 0) {
      return {
        success: false,
        error: `Impossible de supprimer : ${used} article(s) viennent de "${existing.name}". Passez-le plutôt en inactif.`,
      };
    }

    const before = get().suppliers;
    set((state) => ({ suppliers: state.suppliers.filter((s) => s.id !== id) }));
    db.deleteSupplier(id).catch((e) => {
      set({ suppliers: before });
      reportSaveFailure("ما تمسحش الفورنيسور", existing.name, e);
    });
    return { success: true };
  },

  getSupplier: (id) => get().suppliers.find((s) => s.id === id),
}));
