import { create } from "zustand";
import type { Product } from "@/types/product";
import type {
  Customer,
  CartItem,
  CartDiscount,
  PaymentMethod,
  Sale,
} from "@/types/sales";
import { useProductsStore } from "./products-store";
import { calculateLineTotals, roundCurrency } from "@/lib/pricing";
import {
  addProductToCart,
  executeCheckoutSale,
  type CheckoutResult,
} from "./pos-store-helpers";
import { checkoutSaleInDb, fetchSales } from "@/lib/data/sales";
import { useInventoryStore } from "./inventory-store";
import * as catalogDb from "@/lib/data/catalog";
import { reportSaveFailure } from "@/lib/data/save-failure";

interface PosState {
  // Cart
  cart: CartItem[];
  cartDiscount: CartDiscount | null;
  selectedCustomer: Customer | null;
  paymentMethod: PaymentMethod;
  cashReceived: number;
  paymentReference: string;
  isProcessingSale: boolean;

  // Filter & Search states
  categoryFilter: string;
  searchQuery: string;
  barcodeScanInput: string;

  // Customers registry
  customers: Customer[];
  addCustomer: (data: Omit<Customer, "id" | "createdAt">) => Customer;
  updateCustomer: (
    id: string,
    updates: Partial<Omit<Customer, "id" | "createdAt">>
  ) => { success: boolean; error?: string };
  deleteCustomer: (id: string) => { success: boolean; error?: string };
  getCustomer: (id: string) => Customer | undefined;

  // Sales registry
  sales: Sale[];
  lastCompletedSale: Sale | null;
  getSale: (id: string) => Sale | undefined;
  updateSale: (
    id: string,
    updates: {
      customerName?: string;
      customerPhone?: string;
      paymentMethod?: PaymentMethod;
      paymentReference?: string;
      notes?: string;
    }
  ) => { success: boolean; error?: string };
  deleteSale: (id: string) => { success: boolean; error?: string };

  // Cart actions
  setCategoryFilter: (category: string) => void;
  setSearchQuery: (query: string) => void;
  setBarcodeScanInput: (code: string) => void;
  addToCart: (
    product: Product,
    quantity?: number,
    selectedSerial?: string
  ) => { success: boolean; error?: string };
  updateCartQuantity: (
    cartItemId: string,
    newQuantity: number
  ) => { success: boolean; error?: string };
  setItemSerial: (cartItemId: string, serialNumber: string) => void;
  setItemPrice: (cartItemId: string, newUnitPrice: number) => void;
  setItemDiscount: (
    cartItemId: string,
    discount?: { type: "percentage" | "fixed"; value: number }
  ) => void;
  removeCartItem: (cartItemId: string) => void;
  clearCart: () => void;
  setCartDiscount: (discount: CartDiscount | null) => void;
  setSelectedCustomer: (customer: Customer | null) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  setCashReceived: (amount: number) => void;
  setPaymentReference: (ref: string) => void;
  setLastCompletedSale: (sale: Sale | null) => void;

  // Atomic Checkout action
  checkoutSale: () => Promise<CheckoutResult>;

  // Reset
  resetPos: () => void;
}

export const usePosStore = create<PosState>((set, get) => ({
  cart: [],
  cartDiscount: null,
  selectedCustomer: null,
  paymentMethod: "cash",
  cashReceived: 0,
  paymentReference: "",
  isProcessingSale: false,

  categoryFilter: "all",
  searchQuery: "",
  barcodeScanInput: "",

  customers: [],
  sales: [],
  lastCompletedSale: null,

  getSale: (id) => get().sales.find((s) => s.id === id || s.receiptNumber === id),

  updateSale: (id, updates) => {
    const existing = get().sales.find((s) => s.id === id);
    if (!existing) return { success: false, error: "ما لقيناش هاد البيعة." };

    const methodLabels: Record<PaymentMethod, string> = {
      card: "Carte bancaire (CMI)",
      cash: "Espèces",
      transfer: "Virement bancaire",
    };

    const nextMethod = updates.paymentMethod ?? existing.payment.method;
    const updated: Sale = {
      ...existing,
      customer: {
        ...existing.customer,
        name: updates.customerName?.trim() || existing.customer.name,
        phone: updates.customerPhone?.trim() || undefined,
      },
      payment: {
        ...existing.payment,
        method: nextMethod,
        methodLabel: methodLabels[nextMethod],
        reference: updates.paymentReference?.trim() || undefined,
      },
      notes: updates.notes?.trim() || undefined,
    };

    set((state) => ({
      sales: state.sales.map((s) => (s.id === id ? updated : s)),
      lastCompletedSale:
        state.lastCompletedSale?.id === id ? updated : state.lastCompletedSale,
    }));
    return { success: true };
  },

  deleteSale: (id) => {
    const existing = get().sales.find((s) => s.id === id);
    if (!existing) return { success: false, error: "ما لقيناش هاد البيعة." };

    set((state) => ({
      sales: state.sales.filter((s) => s.id !== id),
      lastCompletedSale:
        state.lastCompletedSale?.id === id ? null : state.lastCompletedSale,
    }));
    return { success: true };
  },

  setCategoryFilter: (categoryFilter) => set({ categoryFilter }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setBarcodeScanInput: (barcodeScanInput) => set({ barcodeScanInput }),
  setLastCompletedSale: (lastCompletedSale) => set({ lastCompletedSale }),

  addCustomer: (customerData) => {
    const newCustomer: Customer = {
      ...customerData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    const before = get().customers;
    set((state) => ({
      customers: [newCustomer, ...state.customers],
      selectedCustomer: newCustomer,
    }));

    catalogDb.insertCustomer(newCustomer).catch((e) => {
      set({ customers: before, selectedCustomer: null });
      reportSaveFailure("ما تزادش الكليان", newCustomer.name, e);
    });
    return newCustomer;
  },

  updateCustomer: (id, updates) => {
    const customers = get().customers;
    const existing = customers.find((c) => c.id === id);
    if (!existing) return { success: false, error: "ما لقيناش هاد الكليان." };

    if (updates.name !== undefined && !updates.name.trim()) {
      return { success: false, error: "كتب سمية الكليان." };
    }
    if (updates.phone !== undefined && !updates.phone.trim()) {
      return { success: false, error: "كتب رقم التيليفون." };
    }

    const phone = (updates.phone ?? existing.phone).trim();
    if (customers.some((c) => c.id !== id && c.phone.trim() === phone)) {
      return {
        success: false,
        error: `كاين كليان آخر عندو هاد الرقم ${phone}.`,
      };
    }

    const updated = { ...existing, ...updates };
    const before = get().customers;
    set((state) => ({
      customers: state.customers.map((c) => (c.id === id ? updated : c)),
      selectedCustomer:
        state.selectedCustomer?.id === id ? updated : state.selectedCustomer,
    }));

    catalogDb.updateCustomer(id, updates).catch((e) => {
      set({ customers: before });
      reportSaveFailure("ما تبدلش الكليان", existing.name, e);
    });
    return { success: true };
  },

  deleteCustomer: (id) => {
    const existing = get().customers.find((c) => c.id === id);
    if (!existing) return { success: false, error: "ما لقيناش هاد الكليان." };

    const sales = get().sales.filter((sale) => sale.customer.id === id).length;
    if (sales > 0) {
      return {
        success: false,
        error: `ما يمكنش تحيّدو: كاينة ${sales} ديال البيعات مسجلة على سمية ${existing.name}.`,
      };
    }

    const before = get().customers;
    set((state) => ({
      customers: state.customers.filter((c) => c.id !== id),
      selectedCustomer:
        state.selectedCustomer?.id === id ? null : state.selectedCustomer,
    }));

    catalogDb.deleteCustomer(id).catch((e) => {
      set({ customers: before });
      reportSaveFailure("ما تمسحش الكليان", existing.name, e);
    });
    return { success: true };
  },

  getCustomer: (id) => get().customers.find((c) => c.id === id),

  addToCart: (product, quantity = 1, selectedSerial) => {
    const result = addProductToCart(get().cart, product, quantity, selectedSerial);
    if (result.success && result.cart) {
      set({ cart: result.cart });
      return { success: true };
    }
    return { success: false, error: result.error };
  },

  updateCartQuantity: (cartItemId, newQuantity) => {
    if (newQuantity <= 0) {
      get().removeCartItem(cartItemId);
      return { success: true };
    }

    const cart = get().cart;
    const targetItem = cart.find((item) => item.id === cartItemId);
    if (!targetItem) return { success: false, error: "ما لقيناش هاد السلعة ف التيكي." };

    const product = useProductsStore.getState().getProduct(targetItem.productId);
    const availableStock = product?.quantity ?? targetItem.availableStock;

    if (newQuantity > availableStock) {
      return {
        success: false,
        error: `ما يمكنش تزيد: "${targetItem.name}" كاين منها غير ${availableStock} ف المحل.`,
      };
    }

    if (targetItem.trackingMode === "serial" && newQuantity > 1) {
      return {
        success: false,
        error: `السلعة اللي كل وحدة عندها IMEI ولا رقم سيري، خاص كل وحدة سطر بوحدو بالرقم ديالها.`,
      };
    }

    const lineCalculations = calculateLineTotals({
      unitPrice: targetItem.unitPrice,
      quantity: newQuantity,
      vatRate: targetItem.vatRate,
      discount: targetItem.discount,
    });

    set({
      cart: cart.map((item) =>
        item.id === cartItemId
          ? {
              ...item,
              quantity: newQuantity,
              availableStock,
              ...lineCalculations,
            }
          : item
      ),
    });
    return { success: true };
  },

  setItemSerial: (cartItemId, serialNumber) => {
    set((state) => ({
      cart: state.cart.map((item) =>
        item.id === cartItemId ? { ...item, selectedSerial: serialNumber } : item
      ),
    }));
  },

  setItemPrice: (cartItemId, newUnitPrice) => {
    const safePrice = Math.max(0, roundCurrency(newUnitPrice));
    set((state) => ({
      cart: state.cart.map((item) => {
        if (item.id !== cartItemId) return item;

        const lineCalculations = calculateLineTotals({
          unitPrice: safePrice,
          quantity: item.quantity,
          vatRate: item.vatRate,
          discount: item.discount,
        });

        const fullDiscount = item.discount
          ? { ...item.discount, amount: lineCalculations.discountAmount }
          : undefined;

        return {
          ...item,
          unitPrice: safePrice,
          discount: fullDiscount,
          ...lineCalculations,
        };
      }),
    }));
  },

  setItemDiscount: (cartItemId, discount) => {
    set((state) => ({
      cart: state.cart.map((item) => {
        if (item.id !== cartItemId) return item;

        const lineCalculations = calculateLineTotals({
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          vatRate: item.vatRate,
          discount,
        });

        const fullDiscount = discount
          ? { ...discount, amount: lineCalculations.discountAmount }
          : undefined;

        return {
          ...item,
          discount: fullDiscount,
          ...lineCalculations,
        };
      }),
    }));
  },

  removeCartItem: (cartItemId) => {
    set((state) => ({
      cart: state.cart.filter((item) => item.id !== cartItemId),
    }));
  },

  clearCart: () => {
    set({
      cart: [],
      cartDiscount: null,
      selectedCustomer: null,
      paymentMethod: "cash",
      cashReceived: 0,
      paymentReference: "",
    });
  },

  setCartDiscount: (cartDiscount) => set({ cartDiscount }),
  setSelectedCustomer: (selectedCustomer) => set({ selectedCustomer }),
  setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
  setCashReceived: (cashReceived) => set({ cashReceived }),
  setPaymentReference: (paymentReference) => set({ paymentReference }),

  checkoutSale: async () => {
    if (get().isProcessingSale) {
      return { success: false, error: "كاينة بيعة كتسالا دابا — تسنى شوية." };
    }

    const {
      cart,
      cartDiscount,
      selectedCustomer,
      paymentMethod,
      cashReceived,
      paymentReference,
    } = get();

    if (cart.length === 0) {
      return { success: false, error: "التيكي خاوي — زيد على الأقل سلعة وحدة." };
    }

    set({ isProcessingSale: true });
    try {
      // البيعة كتوقع ف الباز الأول، ف عملية وحدة: الرقم، البيعة،
      // البنود، نقصان الستوك والسيريالات. إلا طاحت، ما تبدل
      // والو — لا ستوك لا رقم. وعاد كنعمرو الشاشة بالأرقام اللي
      // رجعات بيهم.
      let saved: Awaited<ReturnType<typeof checkoutSaleInDb>>;
      try {
        saved = await checkoutSaleInDb({
          items: cart.map((item) => ({
            product_id: item.productId,
            quantity: item.quantity,
            unit_price_ttc: item.unitPrice,
            discount_amount: item.discount?.amount ?? 0,
            serial_number: item.selectedSerial,
          })),
          paymentMethod,
          customerId: selectedCustomer?.id,
          customerName: selectedCustomer?.name,
          customerPhone: selectedCustomer?.phone,
          cashReceived: paymentMethod === "cash" ? cashReceived : undefined,
          paymentReference: paymentReference || undefined,
          cartDiscount: cartDiscount?.amount ?? 0,
        });
      } catch (e) {
        set({ isProcessingSale: false });
        return {
          success: false,
          error:
            e instanceof Error
              ? `ما تسجلاتش البيعة: ${e.message}`
              : "ما تسجلاتش البيعة. ما بعنا حتى حاجة — عاود جرّب.",
        };
      }

      const result = executeCheckoutSale({
        cart,
        cartDiscount,
        selectedCustomer,
        paymentMethod,
        cashReceived,
        paymentReference,
        saleId: saved.id,
        receiptNumber: saved.receiptNumber,
      });

      if (!result.success || !result.sale) {
        set({ isProcessingSale: false });
        return result;
      }

      const completedSale = result.sale;
      set((state) => ({
        sales: [completedSale, ...state.sales],
        lastCompletedSale: completedSale,
        cart: [],
        cartDiscount: null,
        selectedCustomer: null,
        paymentMethod: "cash",
        cashReceived: 0,
        paymentReference: "",
        isProcessingSale: false,
      }));

      // الستوك تنقص ف الباز. كنعاودو نجيبو السلعة والجورنال باش
      // الشاشة توري الكميات الحقيقية.
      void useProductsStore.getState().loadFromDb();
      void useInventoryStore.getState().loadFromDb();

      return { success: true, sale: completedSale };
    } catch {
      set({ isProcessingSale: false });
      return { success: false, error: "وقع شي مشكل ملي كنا كنسجلو البيعة." };
    }
  },

  resetPos: () => {
    set({
      cart: [],
      cartDiscount: null,
      selectedCustomer: null,
      paymentMethod: "cash",
      cashReceived: 0,
      paymentReference: "",
      isProcessingSale: false,
      lastCompletedSale: null,
    });

    // التيكي كيتخوى، ولكن البيعات والكليان كيعاودو يجيو من الباز:
    // الموك كان كيمحي البيعات الحقيقية من الشاشة.
    Promise.all([fetchSales(), catalogDb.fetchCustomers()])
      .then(([sales, customers]) => set({ sales, customers }))
      .catch((e) => reportSaveFailure("ما قدرناش نعاودو نجيبو البيعات", "", e));
  },
}));
