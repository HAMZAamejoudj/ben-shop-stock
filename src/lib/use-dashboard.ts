"use client";

import * as React from "react";
import { buildDashboard } from "@/lib/data/dashboard";
import { useProductsStore } from "@/stores/products-store";
import { usePosStore } from "@/stores/pos-store";
import { useRepairsStore } from "@/stores/repairs-store";

/**
 * الداشبورد ديال المحل، محسوبة من الستورات.
 *
 * كتعاود تتحسب غير ملي تتبدل السلعة ولا البيعات ولا الريباراسيون،
 * ماشي ف كل رندر: الحساب كيدوز على كل بنود كل بيعة.
 */
export function useDashboard() {
  const products = useProductsStore((s) => s.products);
  const sales = usePosStore((s) => s.sales);
  const repairs = useRepairsStore((s) => s.repairs);

  return React.useMemo(
    () => buildDashboard(products, sales, repairs),
    [products, sales, repairs]
  );
}
