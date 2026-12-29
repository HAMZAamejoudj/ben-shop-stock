"use client";

import * as React from "react";
import Link from "next/link";
import { ScanLine, Wrench, Boxes, Plus } from "lucide-react";
import { useInventoryStore } from "@/stores/inventory-store";

export function QuickActions() {
  const setScannerOpen = useInventoryStore((state) => state.setScannerOpen);

  const actions = [
    {
      id: "scan",
      title: "Scanner un code",
      description: "Vente, recherche ou entrée de stock",
      icon: ScanLine,
      onClick: () => setScannerOpen(true),
      primary: true,
    },
    {
      id: "add-product",
      title: "Ajouter un produit",
      description: "Produit, prix ou code-barres",
      icon: Plus,
      href: "/products/new",
      primary: false,
    },
    {
      id: "new-repair",
      title: "Nouvelle réparation",
      description: "Créer un ordre de réparation (OR)",
      icon: Wrench,
      href: "/repairs/new",
      primary: false,
    },
    {
      id: "stock-receipt",
      title: "Réception de stock",
      description: "Entrée de marchandise & réassort",
      icon: Boxes,
      href: "/inventory/receipts/new",
      primary: false,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {actions.map((action) => {
        const Icon = action.icon;

        if (action.primary) {
          return (
            <button
              key={action.id}
              type="button"
              onClick={action.onClick}
              className="text-left group relative flex items-center gap-3.5 rounded-2xl bg-gradient-to-r from-[#155DFC] to-[#0D44BF] p-4 text-white shadow-md shadow-blue-500/15 transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/25 hover:-translate-y-0.5 outline-none cursor-pointer"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md text-white transition-transform group-hover:scale-105">
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-semibold text-sm leading-tight">
                  {action.title}
                </span>
                <span className="text-xs text-blue-100 truncate mt-0.5">
                  {action.description}
                </span>
              </div>
            </button>
          );
        }

        return (
          <Link
            key={action.id}
            href={action.href!}
            className="group flex items-center gap-3.5 rounded-2xl border border-[#E8EEF5] bg-white p-4 text-[#111B35] shadow-xs transition-all duration-200 hover:border-blue-200 hover:bg-blue-50/20 hover:shadow-md hover:-translate-y-0.5 outline-none dark:border-[#1A2E54] dark:bg-[#0B1528] dark:text-slate-100 dark:hover:border-blue-900"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 group-hover:bg-blue-50 group-hover:text-[#155DFC] transition-colors dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-blue-950/50">
              <Icon className="h-5 w-5" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-sm leading-tight group-hover:text-[#155DFC] transition-colors">
                {action.title}
              </span>
              <span className="text-xs text-[#64748B] truncate mt-0.5 dark:text-slate-400">
                {action.description}
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
