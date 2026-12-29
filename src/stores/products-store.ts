import { create } from "zustand";
import type { Product } from "@/types/product";
import { INITIAL_PRODUCTS } from "@/data/mock/products-data";

interface ProductsState {
  products: Product[];
  searchQuery: string;
  selectedCategory: string;
  selectedBrand: string;
  selectedStockStatus: string;
  selectedIds: string[];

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
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  deleteProducts: (ids: string[]) => void;
  duplicateProduct: (id: string) => Product | null;
  resetToDefault: () => void;
}

export const useProductsStore = create<ProductsState>((set, get) => ({
  products: INITIAL_PRODUCTS,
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
    const id = `prod-${Date.now().toString().slice(-4)}`;
    const now = new Date().toISOString();
    const newProduct: Product = {
      ...productData,
      id,
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({
      products: [newProduct, ...state.products],
    }));
    return newProduct;
  },

  updateProduct: (id, updates) => {
    set((state) => ({
      products: state.products.map((p) =>
        p.id === id
          ? { ...p, ...updates, updatedAt: new Date().toISOString() }
          : p
      ),
    }));
  },

  deleteProduct: (id) => {
    set((state) => ({
      products: state.products.filter((p) => p.id !== id),
      selectedIds: state.selectedIds.filter((item) => item !== id),
    }));
  },

  deleteProducts: (ids) => {
    set((state) => ({
      products: state.products.filter((p) => !ids.includes(p.id)),
      selectedIds: [],
    }));
  },

  duplicateProduct: (id) => {
    const target = get().products.find((p) => p.id === id);
    if (!target) return null;

    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const newProduct: Product = {
      ...target,
      id: `prod-${Date.now().toString().slice(-4)}`,
      name: `${target.name} (Copie)`,
      sku: `${target.sku}-CPY${randomSuffix}`,
      barcode: `${Math.floor(100000000000 + Math.random() * 900000000000)}`,
      internalReference: `${target.internalReference}-C`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    set((state) => ({
      products: [newProduct, ...state.products],
    }));
    return newProduct;
  },

  resetToDefault: () =>
    set({
      products: INITIAL_PRODUCTS,
      selectedIds: [],
    }),
}));
