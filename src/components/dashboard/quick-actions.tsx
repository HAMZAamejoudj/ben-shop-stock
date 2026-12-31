"use client";

import * as React from "react";
import Link from "next/link";
import { ScanLine, Wrench, Boxes, Plus } from "lucide-react";
import { useInventoryStore } from "@/stores/inventory-store";
import { useLocale } from "@/lib/i18n";

export function QuickActions() {
  const { t } = useLocale();
  const setScannerOpen = useInventoryStore((state) => state.setScannerOpen);

  const secondaryActions = [
    {
      id: "add-product",
      title: t("Ajouter un produit", "إضافة منتج جديد"),
      description: t("Produit, prix ou code-barres", "منتج، ثمن وكود بار"),
      icon: Plus,
      href: "/products/new",
    },
    {
      id: "new-repair",
      title: t("Nouvelle réparation", "إصلاح جديد"),
      description: t("Créer un ordre de réparation (SAV)", "إنشاء أمر إصلاح (SAV)"),
      icon: Wrench,
      href: "/repairs/new",
    },
    {
      id: "stock-receipt",
      title: t("Réception de stock", "استقبال ستوك"),
      description: t("Entrée de marchandise fournisseur", "إدخال سلعة من المورد"),
      icon: Boxes,
      href: "/inventory/receipts/new",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <button
        type="button"
        onClick={() => setScannerOpen(true)}
        className="text-start group flex items-center gap-3 rounded-2xl bg-[#155DFC] hover:bg-[#1249CC] px-4 py-3 min-h-[56px] text-white shadow-sm shadow-blue-500/20 transition-colors outline-none cursor-pointer"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/20 text-white">
          <ScanLine className="h-5 w-5" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-bold text-xs sm:text-sm leading-tight">
            {t("Scanner un code", "سكاني كود")}
          </span>
          <span className="text-[11px] text-blue-100 truncate mt-0.5">
            {t("Vente, recherche ou stock", "بيع، بحث أو إدخال للستوك")}
          </span>
        </div>
      </button>

      {secondaryActions.map((action) => {
        const Icon = action.icon;
        return (
          <Link
            key={action.id}
            href={action.href}
            className="group flex items-center gap-3 rounded-2xl border border-[#E8EEF5] bg-white px-4 py-3 min-h-[56px] text-[#111B35] shadow-2xs transition-colors hover:border-blue-200 hover:bg-blue-50/30 outline-none dark:border-[#1A2E54] dark:bg-[#0B1528] dark:text-slate-100 dark:hover:border-blue-900"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 group-hover:bg-blue-50 group-hover:text-[#155DFC] transition-colors dark:bg-slate-800 dark:text-slate-300">
              <Icon className="h-4.5 w-4.5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-xs sm:text-sm leading-tight group-hover:text-[#155DFC] transition-colors">
                {action.title}
              </span>
              <span className="text-[11px] text-[#64748B] truncate mt-0.5 dark:text-slate-400">
                {action.description}
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
