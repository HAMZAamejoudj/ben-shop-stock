import { create } from "zustand";
import type { Product } from "@/types/product";
import type {
  Customer,
  CartItem,
  CartDiscount,
  PaymentMethod,
  Sale,
  SaleItemSnapshot,
} from "@/types/sales";
import { INITIAL_CUSTOMERS, INITIAL_SALES } from "@/data/mock/sales-data";
import { useProductsStore } from "./products-store";
import { useInventoryStore } from "./inventory-store";
import {
  calculateLineTotals,
  calculateCartBreakdown,
  calculatePriceHT,
  calculateChangeDue,
} from "@/lib/pricing";

interface CheckoutResult {
  success: boolean;
  error?: string;
  sale?: Sale;
}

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

  // Cart actions
  setCategoryFilter: (category: string) => void;
  setSearchQuery: (query: string) => void;
  setBarcodeScanInput: (code: string) => void;
  addToCart: (product: Product, quantity?: number, selectedSerial?: string) => { success: boolean; error?: string };
  updateCartQuantity: (cartItemId: string, newQuantity: number) => { success: boolean; error?: string };
  setItemSerial: (cartItemId: string, serialNumber: string) => void;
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
  checkoutSale: () => CheckoutResult;

  // Reset
  resetPos: () => void;
}

export const usePosStore = create<PosState>((set, get) => ({
  cart: [],
  cartDiscount: null,
  selectedCustomer: null,
  paymentMethod: "card",
  cashReceived: 0,
  paymentReference: "",
  isProcessingSale: false,

  categoryFilter: "all",
  searchQuery: "",
  barcodeScanInput: "",

  customers: INITIAL_CUSTOMERS,
  sales: INITIAL_SALES,
  lastCompletedSale: null,

  getSale: (id) => get().sales.find((s) => s.id === id || s.receiptNumber === id),

  setCategoryFilter: (categoryFilter) => set({ categoryFilter }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setBarcodeScanInput: (barcodeScanInput) => set({ barcodeScanInput }),
  setLastCompletedSale: (lastCompletedSale) => set({ lastCompletedSale }),

  addCustomer: (customerData) => {
    const id = `cust-${Date.now().toString().slice(-4)}`;
    const newCustomer: Customer = {
      ...customerData,
      id,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({
      customers: [newCustomer, ...state.customers],
      selectedCustomer: newCustomer,
    }));
    return newCustomer;
  },

  updateCustomer: (id, updates) => {
    const customers = get().customers;
    const existing = customers.find((c) => c.id === id);
    if (!existing) return { success: false, error: "Client introuvable." };

    if (updates.name !== undefined && !updates.name.trim()) {
      return { success: false, error: "Le nom du client est obligatoire." };
    }
    if (updates.phone !== undefined && !updates.phone.trim()) {
      return { success: false, error: "Le numéro de téléphone est obligatoire." };
    }

    // Two files with the same number is how a shop loses track of a customer.
    const phone = (updates.phone ?? existing.phone).trim();
    if (customers.some((c) => c.id !== id && c.phone.trim() === phone)) {
      return {
        success: false,
        error: `Un autre client utilise déjà le numéro ${phone}.`,
      };
    }

    const updated = { ...existing, ...updates };
    set((state) => ({
      customers: state.customers.map((c) => (c.id === id ? updated : c)),
      // Keep the counter in step if this is the customer being served.
      selectedCustomer:
        state.selectedCustomer?.id === id ? updated : state.selectedCustomer,
    }));
    return { success: true };
  },

  deleteCustomer: (id) => {
    const existing = get().customers.find((c) => c.id === id);
    if (!existing) return { success: false, error: "Client introuvable." };

    // A sale already made must keep pointing at a real file.
    const sales = get().sales.filter((sale) => sale.customer.id === id).length;
    if (sales > 0) {
      return {
        success: false,
        error: `Impossible de supprimer : ${sales} vente(s) sont enregistrées au nom de ${existing.name}.`,
      };
    }

    set((state) => ({
      customers: state.customers.filter((c) => c.id !== id),
      selectedCustomer:
        state.selectedCustomer?.id === id ? null : state.selectedCustomer,
    }));
    return { success: true };
  },

  getCustomer: (id) => get().customers.find((c) => c.id === id),

  addToCart: (product, quantity = 1, selectedSerial) => {
    const productsStore = useProductsStore.getState();
    const inventoryStore = useInventoryStore.getState();
    const currentProduct = productsStore.getProduct(product.id) || product;

    // Check overall stock
    if (currentProduct.quantity <= 0) {
      return {
        success: false,
        error: `L'article "${currentProduct.name}" est en rupture de stock.`,
      };
    }

    const cart = get().cart;

    /*
     * Serialized goods — phones, laptops — never merge into one line.
     *
     * Each unit leaves the shop with its own IMEI or serial, which has to be
     * on the ticket and on the warranty, so two identical phones are two
     * lines carrying two different numbers. The old code refused the second
     * one outright and the sale had to be split into two tickets.
     */
    if (currentProduct.trackingMode === "serial") {
      const serialsInCart = new Set(
        cart
          .filter((item) => item.productId === currentProduct.id)
          .map((item) => item.selectedSerial)
          .filter((serial): serial is string => Boolean(serial))
      );

      const unitsOfProduct = inventoryStore.serialUnits.filter(
        (u) => u.productId === currentProduct.id
      );

      // Explicitly picked unit.
      if (selectedSerial) {
        if (serialsInCart.has(selectedSerial)) {
          return {
            success: false,
            error: `L'IMEI / N° de série ${selectedSerial} est déjà sur ce ticket.`,
          };
        }
        const unit = unitsOfProduct.find((u) => u.serialNumber === selectedSerial);
        if (unit && unit.status !== "in_stock") {
          return {
            success: false,
            error: `L'IMEI / N° de série ${selectedSerial} n'est plus disponible à la vente.`,
          };
        }
      }

      const freeSerials = selectedSerial
        ? [selectedSerial]
        : unitsOfProduct
            .filter((u) => u.status === "in_stock" && !serialsInCart.has(u.serialNumber))
            .map((u) => u.serialNumber);

      const wanted = Math.max(1, quantity);

      // Nothing left to pick from: say how many, not just "insuffisant".
      if (freeSerials.length < wanted) {
        const alreadyOnTicket = serialsInCart.size;
        return {
          success: false,
          error:
            freeSerials.length === 0
              ? alreadyOnTicket > 0
                ? `Les ${alreadyOnTicket} "${currentProduct.name}" qui ont un IMEI enregistré sont déjà sur ce ticket.`
                : `Aucun IMEI / N° de série enregistré pour "${currentProduct.name}" : enregistrez-en un dans la fiche produit avant de le vendre.`
              : `Il ne reste que ${freeSerials.length} "${currentProduct.name}" avec un IMEI disponible${
                  alreadyOnTicket > 0 ? `, ${alreadyOnTicket} étant déjà sur ce ticket` : ""
                }.`,
        };
      }

      if (serialsInCart.size + wanted > currentProduct.quantity) {
        return {
          success: false,
          error: `Stock insuffisant : ${currentProduct.quantity} unité(s) en magasin, ${serialsInCart.size} déjà sur ce ticket.`,
        };
      }

      const unitPrice = currentProduct.promotionalPrice || currentProduct.salePrice;
      const vatRate = currentProduct.vatRate || 20;

      // One line per unit, each with its own number.
      const newLines: CartItem[] = freeSerials.slice(0, wanted).map((serial, i) => ({
        id: `cart-${Date.now()}-${i}-${Math.floor(Math.random() * 900 + 100)}`,
        productId: currentProduct.id,
        name: currentProduct.name,
        sku: currentProduct.sku,
        barcode: currentProduct.barcode,
        image: currentProduct.images[0] || "/images/products/placeholder.svg",
        category: currentProduct.category,
        unitPrice,
        purchasePrice: currentProduct.purchasePrice || 0,
        vatRate,
        quantity: 1,
        availableStock: currentProduct.quantity,
        trackingMode: currentProduct.trackingMode,
        selectedSerial: serial,
        warranty: currentProduct.warranty || "12 mois",
        ...calculateLineTotals({ unitPrice, quantity: 1, vatRate }),
      }));

      set({ cart: [...cart, ...newLines] });
      return { success: true };
    }

    const existingIndex = cart.findIndex((item) => item.productId === currentProduct.id);

    if (existingIndex > -1) {
      const existingItem = cart[existingIndex];
      const newTotalQty = existingItem.quantity + quantity;

      if (newTotalQty > currentProduct.quantity) {
        return {
          success: false,
          error: `Stock insuffisant : vous avez déjà ${existingItem.quantity} unité(s) dans le panier. Le stock disponible est de ${currentProduct.quantity}.`,
        };
      }

      const updatedCart = [...cart];
      const lineCalculations = calculateLineTotals({
        unitPrice: existingItem.unitPrice,
        quantity: newTotalQty,
        vatRate: existingItem.vatRate,
        discount: existingItem.discount,
      });

      updatedCart[existingIndex] = {
        ...existingItem,
        quantity: newTotalQty,
        ...lineCalculations,
      };

      set({ cart: updatedCart });
      return { success: true };
    }

    // Adding fresh item
    if (quantity > currentProduct.quantity) {
      return {
        success: false,
        error: `Stock insuffisant : ${currentProduct.quantity} unité(s) disponibles en magasin.`,
      };
    }

    const unitPriceTTC = currentProduct.promotionalPrice || currentProduct.salePrice;
    const lineCalculations = calculateLineTotals({
      unitPrice: unitPriceTTC,
      quantity,
      vatRate: currentProduct.vatRate || 20,
    });

    const newItem: CartItem = {
      id: `cart-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`,
      productId: currentProduct.id,
      name: currentProduct.name,
      sku: currentProduct.sku,
      barcode: currentProduct.barcode,
      image: currentProduct.images[0] || "/images/products/placeholder.svg",
      category: currentProduct.category,
      unitPrice: unitPriceTTC,
      purchasePrice: currentProduct.purchasePrice || 0,
      vatRate: currentProduct.vatRate || 20,
      quantity,
      availableStock: currentProduct.quantity,
      trackingMode: currentProduct.trackingMode,
      selectedSerial: undefined,
      warranty: currentProduct.warranty || "12 mois",
      ...lineCalculations,
    };

    set({ cart: [...cart, newItem] });
    return { success: true };
  },

  updateCartQuantity: (cartItemId, newQuantity) => {
    if (newQuantity <= 0) {
      get().removeCartItem(cartItemId);
      return { success: true };
    }

    const cart = get().cart;
    const targetItem = cart.find((item) => item.id === cartItemId);
    if (!targetItem) return { success: false, error: "Article non trouvé dans le panier." };

    const productsStore = useProductsStore.getState();
    const product = productsStore.getProduct(targetItem.productId);
    const availableStock = product?.quantity ?? targetItem.availableStock;

    if (newQuantity > availableStock) {
      return {
        success: false,
        error: `Impossible d'ajouter : le stock disponible pour "${targetItem.name}" est de ${availableStock} unité(s).`,
      };
    }

    // Serialized products must have 1 unit per line with its individual serial
    if (targetItem.trackingMode === "serial" && newQuantity > 1) {
      return {
        success: false,
        error: `Pour les appareils avec traçabilité unitaire IMEI/Série, chaque appareil doit figurer sur une ligne distincte avec son numéro attribué.`,
      };
    }

    const lineCalculations = calculateLineTotals({
      unitPrice: targetItem.unitPrice,
      quantity: newQuantity,
      vatRate: targetItem.vatRate,
      discount: targetItem.discount,
    });

    const updatedCart = cart.map((item) =>
      item.id === cartItemId
        ? {
            ...item,
            quantity: newQuantity,
            availableStock,
            ...lineCalculations,
          }
        : item
    );

    set({ cart: updatedCart });
    return { success: true };
  },

  setItemSerial: (cartItemId, serialNumber) => {
    set((state) => ({
      cart: state.cart.map((item) =>
        item.id === cartItemId ? { ...item, selectedSerial: serialNumber } : item
      ),
    }));
  },

  setItemDiscount: (cartItemId, discount) => {
    const cart = get().cart;
    const updatedCart = cart.map((item) => {
      if (item.id !== cartItemId) return item;

      const lineCalculations = calculateLineTotals({
        unitPrice: item.unitPrice,
        quantity: item.quantity,
        vatRate: item.vatRate,
        discount,
      });

      const fullDiscount = discount
        ? {
            ...discount,
            amount: lineCalculations.discountAmount,
          }
        : undefined;

      return {
        ...item,
        discount: fullDiscount,
        ...lineCalculations,
      };
    });

    set({ cart: updatedCart });
  },

  removeCartItem: (cartItemId) => {
    set((state) => ({
      cart: state.cart.filter((item) => item.id !== cartItemId),
    }));
  },

  clearCart: () => {
    // Emptying the basket abandons the whole ticket, customer included.
    set({
      cart: [],
      cartDiscount: null,
      selectedCustomer: null,
      cashReceived: 0,
      paymentReference: "",
    });
  },

  setCartDiscount: (cartDiscount) => set({ cartDiscount }),
  setSelectedCustomer: (selectedCustomer) => set({ selectedCustomer }),
  setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
  setCashReceived: (cashReceived) => set({ cashReceived }),
  setPaymentReference: (paymentReference) => set({ paymentReference }),

  checkoutSale: () => {
    // Prevent duplicate submission
    if (get().isProcessingSale) {
      return { success: false, error: "Une transaction est déjà en cours de finalisation." };
    }

    const cart = get().cart;
    if (cart.length === 0) {
      return { success: false, error: "Le panier est vide. Veuillez ajouter au moins un produit." };
    }

    const productsStore = useProductsStore.getState();
    const inventoryStore = useInventoryStore.getState();

    // 1. Strict Stock Validation
    for (const item of cart) {
      const liveProduct = productsStore.getProduct(item.productId);
      if (!liveProduct) {
        return { success: false, error: `Produit introuvable : ${item.name}` };
      }
      if (liveProduct.quantity < item.quantity) {
        return {
          success: false,
          error: `Stock insuffisant pour "${item.name}". Stock disponible : ${liveProduct.quantity}, demandé : ${item.quantity}.`,
        };
      }

      // Check serial tracking
      if (item.trackingMode === "serial") {
        if (!item.selectedSerial) {
          return {
            success: false,
            error: `Veuillez sélectionner un numéro de série / IMEI pour l'article "${item.name}".`,
          };
        }

        // Verify that this serial unit is currently in_stock
        const serialUnit = inventoryStore.serialUnits.find(
          (u) =>
            u.productId === item.productId &&
            u.serialNumber.toLowerCase() === item.selectedSerial!.toLowerCase()
        );

        if (!serialUnit || serialUnit.status !== "in_stock") {
          return {
            success: false,
            error: `Le numéro de série / IMEI "${item.selectedSerial}" n'est plus disponible en stock.`,
          };
        }
      }
    }

    // 2. Calculations
    // One breakdown for the whole checkout: the totals printed at the foot
    // of the ticket and the per-line amounts above them come from the same
    // calculation, so a whole-cart discount cannot make them disagree.
    const breakdown = calculateCartBreakdown(cart, get().cartDiscount || undefined);
    const cartTotals = breakdown;
    const paymentMethod = get().paymentMethod;
    const cashReceived = get().cashReceived;

    if (paymentMethod === "cash" && cashReceived < cartTotals.totalTTC) {
      return {
        success: false,
        error: `Le montant en espèces reçu (${cashReceived} DH) est inférieur au total à payer (${cartTotals.totalTTC} DH).`,
      };
    }

    // Lock processing
    set({ isProcessingSale: true });

    try {
      const now = new Date();
      const saleId = `VTE-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const receiptNumber = `TCK-${now.getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const nowISO = now.toISOString();

      // Snapshot items
      const itemSnapshots: SaleItemSnapshot[] = cart.map((item, index) => {
        const lineCalc = breakdown.lines[index];
        const unitPriceHT = calculatePriceHT(item.unitPrice, item.vatRate);

        return {
          productId: item.productId,
          name: item.name,
          sku: item.sku,
          barcode: item.barcode,
          category: item.category,
          quantity: item.quantity,
          unitPriceTTC: item.unitPrice,
          unitPriceHT,
          vatRate: item.vatRate,
          discountAmount: lineCalc.totalDiscountAmount,
          totalHT: lineCalc.totalHT,
          totalVAT: lineCalc.totalVAT,
          totalTTC: lineCalc.totalTTC,
          serialNumber: item.selectedSerial,
          warranty: item.warranty || "12 mois",
        };
      });

      // Prepare Payment Details
      const methodLabels: Record<PaymentMethod, string> = {
        cash: "Espèces",
        card: "Carte bancaire (CMI)",
        transfer: "Virement bancaire",
      };

      const changeGiven =
        paymentMethod === "cash"
          ? calculateChangeDue(cartTotals.totalTTC, cashReceived)
          : undefined;

      const paymentDetails = {
        method: paymentMethod,
        methodLabel: methodLabels[paymentMethod] || "Paiement comptoir",
        amountTTC: cartTotals.totalTTC,
        cashReceived: paymentMethod === "cash" ? cashReceived : undefined,
        changeGiven,
        reference: get().paymentReference || undefined,
      };

      // 3. Atomically Record Stock Movements in Inventory Store
      for (const item of cart) {
        const movResult = inventoryStore.recordMovement({
          productId: item.productId,
          type: "SALE_POS",
          typeLabel: "Vente caisse POS",
          quantityDelta: -item.quantity,
          reason: `Vente caisse ticket ${receiptNumber}`,
          reference: saleId,
          serials: item.selectedSerial ? [item.selectedSerial] : undefined,
          user: "Yassine B.",
        });

        if (!movResult.success) {
          // If any inventory deduction failed, abort!
          set({ isProcessingSale: false });
          return {
            success: false,
            error: movResult.error || "Échec lors de la déduction du stock.",
          };
        }

        // If serialized device, update serial unit status to sold
        if (item.selectedSerial) {
          inventoryStore.updateSerialStatus(item.selectedSerial, "sold");
        }
      }

      // 4. Create Immutable Sale Record
      const customer = get().selectedCustomer;
      const completedSale: Sale = {
        id: saleId,
        receiptNumber,
        createdAt: nowISO,
        cashier: "Yassine B.",
        store: "Ben Alla Info - Magasin Principal",
        customer: {
          id: customer?.id,
          name: customer ? customer.name : "Client comptoir",
          phone: customer?.phone,
          email: customer?.email,
        },
        items: itemSnapshots,
        totalQuantity: cartTotals.totalQuantity,
        subtotalHT: cartTotals.subtotalHT,
        totalVAT: cartTotals.totalVAT,
        discountAmount: cartTotals.totalDiscountAmount,
        totalTTC: cartTotals.totalTTC,
        payment: paymentDetails,
        inventoryMovementId: saleId,
        status: "completed",
      };

      // 5. Append the sale and reset the counter for the next customer.
      //    selectedCustomer has to go with the rest: leaving it behind put
      //    the next walk-in's ticket, and their loyalty points, on whoever
      //    was served before them.
      set((state) => ({
        sales: [completedSale, ...state.sales],
        lastCompletedSale: completedSale,
        cart: [],
        cartDiscount: null,
        selectedCustomer: null,
        cashReceived: 0,
        paymentReference: "",
        isProcessingSale: false,
      }));

      return { success: true, sale: completedSale };
    } catch {
      set({ isProcessingSale: false });
      return { success: false, error: "Une erreur inattendue est survenue lors de l'encaissement." };
    }
  },

  resetPos: () => {
    set({
      cart: [],
      cartDiscount: null,
      selectedCustomer: null,
      cashReceived: 0,
      paymentReference: "",
      isProcessingSale: false,
      sales: INITIAL_SALES,
      customers: INITIAL_CUSTOMERS,
      lastCompletedSale: null,
    });
  },
}));
