import { create } from "zustand";
import type { Product } from "@/types/product";
import * as db from "@/lib/data/products";
import { reportSaveFailure } from "@/lib/data/save-failure";
import { useInventoryStore } from "./inventory-store";

/**
 * السلعة كتسكن ف Supabase.
 *
 * الكتابة متفائلة: كنبدّلو الشاشة دغيا وكنصيفطو للباز من بعد. إلا طاحت
 * الكتابة، كنرجعو الحالة القديمة وكنقولو لمول المحل بصوت عالي — حيت
 * شي حاجة باينة محفوظة وهي ما تحفظاتش هي أسوأ من إيرور باين.
 */

interface ProductsState {
  products: Product[];
  searchQuery: string;
  selectedCategory: string;
  selectedBrand: string;
  selectedStockStatus: string;
  selectedIds: string[];

  /** false حتى توصل السلعة من الباز */
  hydrated: boolean;
  loadError: string | null;
  loadFromDb: () => Promise<void>;

  // Filter setters
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  setSelectedBrand: (brand: string) => void;
  setSelectedStockStatus: (status: string) => void;
  resetFilters: () => void;

  // Selection
  toggleRowSelection: (id: string) => void;
  selectAllRows: (ids: string[]) => void;
  clearRowSelection: () => void;

  // CRUD actions (demo in-memory)
  getProduct: (id: string) => Product | undefined;
  addProduct: (newProduct: Omit<Product, "id" | "createdAt" | "updatedAt">) => Product;
  updateProduct: (id: string, updates: Partial<Product>, options?: { fromMovement?: boolean }) => void;
  deleteProduct: (id: string) => void;
  deleteProducts: (ids: string[]) => void;
  duplicateProduct: (id: string) => Product | null;
  resetToDefault: () => void;
}

export const useProductsStore = create<ProductsState>((set, get) => ({
  products: [],
  hydrated: false,
  loadError: null,

  loadFromDb: async () => {
    try {
      const products = await db.fetchProducts();
      set({ products, hydrated: true, loadError: null });
    } catch (e) {
      set({
        hydrated: true,
        loadError: e instanceof Error ? e.message : String(e),
      });
    }
  },

  searchQuery: "",
  selectedCategory: "all",
  selectedBrand: "all",
  selectedStockStatus: "all",
  selectedIds: [],

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  setSelectedBrand: (selectedBrand) => set({ selectedBrand }),
  setSelectedStockStatus: (selectedStockStatus) => set({ selectedStockStatus }),

  resetFilters: () =>
    set({
      searchQuery: "",
      selectedCategory: "all",
      selectedBrand: "all",
      selectedStockStatus: "all",
    }),

  toggleRowSelection: (id) =>
    set((state) => {
      const exists = state.selectedIds.includes(id);
      return {
        selectedIds: exists
          ? state.selectedIds.filter((item) => item !== id)
          : [...state.selectedIds, id],
      };
    }),

  selectAllRows: (ids) => set({ selectedIds: ids }),
  clearRowSelection: () => set({ selectedIds: [] }),

  getProduct: (id) => get().products.find((p) => p.id === id),

  addProduct: (productData) => {
    const now = new Date().toISOString();
    const newProduct: Product = {
      ...productData,
      // uuid حقيقي: هادا هو المفتاح ديالها ف الباز حتى هو
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({ products: [newProduct, ...state.products] }));

    db.insertProduct(newProduct).catch((e) => {
      set((state) => ({
        products: state.products.filter((p) => p.id !== newProduct.id),
      }));
      reportSaveFailure("ما تسجلاتش السلعة", newProduct.name, e);
    });

    return newProduct;
  },

  updateProduct: (id, updates, options) => {
    const before = get().products.find((p) => p.id === id);

    // الكمية ما كتتكتبش مباشرة ف Supabase حيت كاين trigger كيرفضها.
    // إلا التبديل جاي من حركة ستوك (fromMovement)، كنحدّثو الكمية ف الستور
    // المحلي نيشان بلا ما نرجعو نعيّطو ل recordAdjustment.
    const { quantity: nextQuantity, ...safeUpdates } = updates;
    const fromMovement = Boolean(options?.fromMovement);
    const quantityChanged =
      !fromMovement &&
      nextQuantity !== undefined &&
      before !== undefined &&
      nextQuantity !== before.quantity;

    set((state) => ({
      products: state.products.map((p) =>
        p.id === id
          ? {
              ...p,
              ...(fromMovement ? updates : safeUpdates),
              updatedAt: new Date().toISOString(),
            }
          : p
      ),
    }));

    if (quantityChanged) {
      const res = useInventoryStore.getState().recordAdjustment({
        productId: id,
        newQuantity: nextQuantity,
        reason: "تسوية من صفحة السلعة",
      });
      if (!res.success) {
        reportSaveFailure(
          "ما تبدلاتش الكمية",
          before?.name ?? id,
          new Error(res.error ?? "الكمية ما تسجلاتش")
        );
      }
    }

    if (Object.keys(safeUpdates).length > 0) {
      db.updateProduct(id, safeUpdates).catch((e) => {
        if (before) {
          set((state) => ({
            products: state.products.map((p) => (p.id === id ? before : p)),
          }));
        }
        reportSaveFailure("ما تبدّلاتش السلعة", before?.name ?? id, e);
      });
    }
  },

  deleteProduct: (id) => {
    const before = get().products;
    set((state) => ({
      products: state.products.filter((p) => p.id !== id),
      selectedIds: state.selectedIds.filter((item) => item !== id),
    }));

    db.deleteProducts([id]).catch((e) => {
      set({ products: before });
      reportSaveFailure("ما تحيداتش السلعة", id, e);
    });
  },

  deleteProducts: (ids) => {
    const before = get().products;
    set((state) => ({
      products: state.products.filter((p) => !ids.includes(p.id)),
      selectedIds: [],
    }));

    db.deleteProducts(ids).catch((e) => {
      set({ products: before });
      reportSaveFailure("ما تحيداتش السلعة", `${ids.length} ديال السلع`, e);
    });
  },

  duplicateProduct: (id) => {
    const target = get().products.find((p) => p.id === id);
    if (!target) return null;

    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const newProduct: Product = {
      ...target,
      id: crypto.randomUUID(),
      name: `${target.name} (Copie)`,
      sku: `${target.sku}-CPY${randomSuffix}`,
      barcode: `${Math.floor(100000000000 + Math.random() * 900000000000)}`,
      internalReference: `${target.internalReference}-C`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    set((state) => ({ products: [newProduct, ...state.products] }));

    db.insertProduct(newProduct).catch((e) => {
      set((state) => ({
        products: state.products.filter((p) => p.id !== newProduct.id),
      }));
      reportSaveFailure("ما تنسخاتش السلعة", newProduct.name, e);
    });

    return newProduct;
  },

  /** كيعاود يجيب السلعة من الباز — ماشي كيرجع للموك */
  resetToDefault: () => {
    set({ selectedIds: [] });
    void get().loadFromDb();
  },
}));
