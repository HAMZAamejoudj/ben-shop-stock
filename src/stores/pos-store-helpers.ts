import type { Product } from "@/types/product";
import type {
  Customer,
  CartItem,
  CartDiscount,
  PaymentMethod,
  Sale,
  SaleItemSnapshot,
} from "@/types/sales";
import { useProductsStore } from "./products-store";
import { useInventoryStore } from "./inventory-store";
import {
  calculateLineTotals,
  calculateCartBreakdown,
  calculatePriceHT,
  calculateChangeDue,
} from "@/lib/pricing";

export interface CheckoutResult {
  success: boolean;
  error?: string;
  sale?: Sale;
}

export function addProductToCart(
  cart: CartItem[],
  product: Product,
  quantity = 1,
  selectedSerial?: string
): { success: boolean; error?: string; cart?: CartItem[] } {
  const productsStore = useProductsStore.getState();
  const inventoryStore = useInventoryStore.getState();
  const currentProduct = productsStore.getProduct(product.id) || product;

  if (currentProduct.quantity <= 0) {
    return {
      success: false,
      error: `"${currentProduct.name}" سالات من الستوك.`,
    };
  }

  /*
   * Serialized goods — phones, laptops — never merge into one line.
   * Each unit leaves the shop with its own IMEI or serial, which has to be
   * on the ticket and on the warranty, so two identical phones are two
   * lines carrying two different numbers.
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

    if (selectedSerial) {
      if (serialsInCart.has(selectedSerial)) {
        return {
          success: false,
          error: `الـ IMEI / رقم السيري ${selectedSerial} ديجا ف هاد التيكي.`,
        };
      }
      const unit = unitsOfProduct.find((u) => u.serialNumber === selectedSerial);
      if (unit && unit.status !== "in_stock") {
        return {
          success: false,
          error: `الـ IMEI / رقم السيري ${selectedSerial} ما بقاش كيتباع.`,
        };
      }
    }

    const freeSerials = selectedSerial
      ? [selectedSerial]
      : unitsOfProduct
          .filter((u) => u.status === "in_stock" && !serialsInCart.has(u.serialNumber))
          .map((u) => u.serialNumber);

    const wanted = Math.max(1, quantity);
    const alreadyInCartCount = cart
      .filter((item) => item.productId === currentProduct.id)
      .reduce((sum, item) => sum + item.quantity, 0);

    if (alreadyInCartCount + wanted > currentProduct.quantity) {
      return {
        success: false,
        error: `ما عندكش بزاف: ${currentProduct.quantity} ف المحل، و${alreadyInCartCount} ديجا ف التيكي.`,
      };
    }

    const unitPrice =
      currentProduct.promotionalPrice &&
      currentProduct.promotionalPrice > 0 &&
      currentProduct.promotionalPrice < currentProduct.salePrice
        ? currentProduct.promotionalPrice
        : currentProduct.salePrice;
    const vatRate = currentProduct.vatRate ?? 0;

    const newLines: CartItem[] = Array.from({ length: wanted }, (_, i) => {
      const serial = freeSerials[i];
      return {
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
      };
    });

    return { success: true, cart: [...cart, ...newLines] };
  }

  const existingIndex = cart.findIndex((item) => item.productId === currentProduct.id);

  if (existingIndex > -1) {
    const existingItem = cart[existingIndex];
    const newTotalQty = existingItem.quantity + quantity;

    if (newTotalQty > currentProduct.quantity) {
      return {
        success: false,
        error: `ما عندكش بزاف: ديجا ${existingItem.quantity} ف التيكي، واللي كاين ف المحل ${currentProduct.quantity}.`,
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

    return { success: true, cart: updatedCart };
  }

  if (quantity > currentProduct.quantity) {
    return {
      success: false,
      error: `ما عندكش بزاف: غير ${currentProduct.quantity} ف المحل.`,
    };
  }

  const unitPriceTTC =
    currentProduct.promotionalPrice &&
    currentProduct.promotionalPrice > 0 &&
    currentProduct.promotionalPrice < currentProduct.salePrice
      ? currentProduct.promotionalPrice
      : currentProduct.salePrice;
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

  return { success: true, cart: [...cart, newItem] };
}

export function executeCheckoutSale(params: {
  cart: CartItem[];
  cartDiscount: CartDiscount | null;
  selectedCustomer: Customer | null;
  paymentMethod: PaymentMethod;
  cashReceived: number;
  paymentReference: string;
  /**
   * رقم البيعة ورقم التيكي كيجيو من الباز، ماشي من هنا. القانون
   * المغربي كيطلب ترقيم متسلسل بلا ثقوب وبلا تكرار، وهادشي ما
   * يمكنش يتضمن ف البراوزر: جوز كيسات كيقدرو يعطيو نفس الرقم.
   */
  saleId: string;
  receiptNumber: string;
}): CheckoutResult {
  const {
    cart,
    cartDiscount,
    selectedCustomer,
    paymentMethod,
    cashReceived,
    paymentReference,
    saleId,
    receiptNumber,
  } = params;

  const productsStore = useProductsStore.getState();
  const inventoryStore = useInventoryStore.getState();

  for (const item of cart) {
    const liveProduct = productsStore.getProduct(item.productId);
    if (!liveProduct) {
      return { success: false, error: `ما لقيناش هاد السلعة: ${item.name}` };
    }
    if (liveProduct.quantity < item.quantity) {
      return {
        success: false,
        error: `ما عندكش بزاف من "${item.name}". كاين ${liveProduct.quantity}، وبغيتي ${item.quantity}.`,
      };
    }

    if (item.trackingMode === "serial" && item.selectedSerial) {
      const serialUnit = inventoryStore.serialUnits.find(
        (u) =>
          u.productId === item.productId &&
          u.serialNumber.toLowerCase() === item.selectedSerial!.toLowerCase()
      );

      if (serialUnit && serialUnit.status !== "in_stock") {
        return {
          success: false,
          error: `رقم السيري / IMEI "${item.selectedSerial}" ما بقاش ف الستوك.`,
        };
      }
    }
  }

  const breakdown = calculateCartBreakdown(cart, cartDiscount || undefined);
  const cartTotals = breakdown;

  const effectiveCashReceived =
    paymentMethod === "cash"
      ? cashReceived > 0
        ? cashReceived
        : cartTotals.totalTTC
      : 0;

  if (
    paymentMethod === "cash" &&
    cashReceived > 0 &&
    cashReceived < cartTotals.totalTTC
  ) {
    return {
      success: false,
      error: `الكاش اللي عطاك (${cashReceived} DH) قل من المجموع (${cartTotals.totalTTC} DH).`,
    };
  }

  const now = new Date();
  const nowISO = now.toISOString();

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
      // كنقيدو ثمن الشرا ديال دابا مع السطر. التقارير كتحسب الهامش
      // بهادا، ماشي بثمن الشرا ديال الكاطالوݣ، اللي ممكن يتبدّل من بعد.
      unitCostHT: item.purchasePrice,
      vatRate: item.vatRate,
      discountAmount: lineCalc.totalDiscountAmount,
      totalHT: lineCalc.totalHT,
      totalVAT: lineCalc.totalVAT,
      totalTTC: lineCalc.totalTTC,
      serialNumber: item.selectedSerial,
      warranty: item.warranty || "12 mois",
    };
  });

  const methodLabels: Record<PaymentMethod, string> = {
    cash: "كاش",
    card: "كارط بانكير (CMI)",
    transfer: "فيرمون بانكير",
  };

  const changeGiven =
    paymentMethod === "cash"
      ? calculateChangeDue(cartTotals.totalTTC, effectiveCashReceived)
      : undefined;

  const paymentDetails = {
    method: paymentMethod,
    methodLabel: methodLabels[paymentMethod] || "Paiement comptoir",
    amountTTC: cartTotals.totalTTC,
    cashReceived: paymentMethod === "cash" ? effectiveCashReceived : undefined,
    changeGiven,
    reference: paymentReference || undefined,
  };

  for (const item of cart) {
    const movResult = inventoryStore.recordMovement({
      productId: item.productId,
      type: "SALE_POS",
      typeLabel: "تباعت ف الكيس",
      quantityDelta: -item.quantity,
      reason: `Vente caisse ticket ${receiptNumber}`,
      reference: saleId,
      serials: item.selectedSerial ? [item.selectedSerial] : undefined,
      user: "Yassine B.",
    });

    if (!movResult.success) {
      return {
        success: false,
        error: movResult.error || "Échec lors de la déduction du stock.",
      };
    }

    if (item.selectedSerial) {
      inventoryStore.updateSerialStatus(item.selectedSerial, "sold");
    }
  }

  const completedSale: Sale = {
    id: saleId,
    receiptNumber,
    createdAt: nowISO,
    cashier: "Yassine B.",
    store: "Ben Alla Info — المحل الكبير",
    customer: {
      id: selectedCustomer?.id,
      name: selectedCustomer ? selectedCustomer.name : "كليان عابر",
      phone: selectedCustomer?.phone,
      email: selectedCustomer?.email,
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

  return { success: true, sale: completedSale };
}
