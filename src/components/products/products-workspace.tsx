"use client";

import * as React from "react";
import { useLocale } from "@/lib/i18n";

export function ProductsWorkspace({ children }: { children: React.ReactNode }) {
  const { isDarija } = useLocale();
  return (
    <div dir={isDarija ? "rtl" : "ltr"} className="space-y-4">
      {children}
    </div>
  );
}
