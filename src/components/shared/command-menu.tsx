"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import {
  Search,
  ArrowRight,
  ScanLine,
  PlusCircle,
  Wrench,
  Boxes,
} from "lucide-react";
import { useUIStore } from "@/stores/ui-store";
import { NAVIGATION_ITEMS } from "@/lib/navigation";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export function CommandMenu() {
  const router = useRouter();
  const { commandOpen, setCommandOpen } = useUIStore();

  // Listen to keyboard shortcuts (Ctrl+K or Cmd+K)
  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandOpen(!commandOpen);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [commandOpen, setCommandOpen]);

  const handleSelect = (href: string) => {
    setCommandOpen(false);
    router.push(href);
  };

  return (
    <Dialog open={commandOpen} onOpenChange={setCommandOpen}>
      <DialogContent className="overflow-hidden p-0 max-w-xl shadow-2xl rounded-2xl border-slate-200 dark:border-slate-800">
        <DialogTitle className="sr-only">Recherche globale et navigation</DialogTitle>
        <Command
          className="[&_[cmdk-root]]:h-full [&_[cmdk-input-wrapper]]:border-b [&_[cmdk-input-wrapper]]:border-slate-100 dark:[&_[cmdk-input-wrapper]]:border-slate-800"
          filter={(value, search) => {
            if (value.toLowerCase().includes(search.toLowerCase())) return 1;
            return 0;
          }}
        >
          <div className="flex items-center px-4 py-3 border-b border-slate-100 dark:border-slate-800 gap-3">
            <Search className="h-5 w-5 text-slate-400 shrink-0" />
            <Command.Input
              autoFocus
              placeholder="Rechercher une section, un module, une action..."
              className="w-full bg-transparent text-sm font-medium text-[#111B35] placeholder:text-slate-400 focus:outline-none dark:text-white"
            />
            <kbd className="hidden sm:inline-flex items-center rounded border border-slate-200 bg-slate-50 px-2 text-[10px] font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-80 overflow-y-auto p-2 scrollbar-none">
            <Command.Empty className="py-8 text-center text-sm text-slate-500">
              Aucun résultat trouvé pour votre recherche.
            </Command.Empty>

            {/* Quick Actions Group */}
            <Command.Group
              heading="Actions rapides"
              className="text-xs font-semibold text-slate-400 px-2 py-1.5 uppercase tracking-wider"
            >
              <Command.Item
                value="scanner code-barres vente pos scan"
                onSelect={() => handleSelect("/pos")}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-[#155DFC]/10 hover:text-[#155DFC] cursor-pointer transition-colors aria-selected:bg-[#155DFC]/10 aria-selected:text-[#155DFC] dark:text-slate-200"
              >
                <div className="h-7 w-7 rounded-md bg-blue-50 text-[#155DFC] flex items-center justify-center shrink-0">
                  <ScanLine className="h-4 w-4" />
                </div>
                <div className="flex flex-col flex-1">
                  <span className="font-medium">Scanner un code-barres</span>
                  <span className="text-xs text-slate-400">
                    Ouvrir le terminal de vente POS
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Command.Item>

              <Command.Item
                value="nouvelle reparation or sav"
                onSelect={() => handleSelect("/repairs")}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-[#155DFC]/10 hover:text-[#155DFC] cursor-pointer transition-colors aria-selected:bg-[#155DFC]/10 aria-selected:text-[#155DFC] dark:text-slate-200"
              >
                <div className="h-7 w-7 rounded-md bg-blue-50 text-[#155DFC] flex items-center justify-center shrink-0">
                  <Wrench className="h-4 w-4" />
                </div>
                <div className="flex flex-col flex-1">
                  <span className="font-medium">Créer un ordre de réparation (OR)</span>
                  <span className="text-xs text-slate-400">
                    Module SAV & Réparations
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Command.Item>

              <Command.Item
                value="ajouter produit reference catalogue"
                onSelect={() => handleSelect("/products")}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-[#155DFC]/10 hover:text-[#155DFC] cursor-pointer transition-colors aria-selected:bg-[#155DFC]/10 aria-selected:text-[#155DFC] dark:text-slate-200"
              >
                <div className="h-7 w-7 rounded-md bg-blue-50 text-[#155DFC] flex items-center justify-center shrink-0">
                  <PlusCircle className="h-4 w-4" />
                </div>
                <div className="flex flex-col flex-1">
                  <span className="font-medium">Ajouter un nouveau produit</span>
                  <span className="text-xs text-slate-400">Catalogue produits</span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Command.Item>

              <Command.Item
                value="reception stock inventaire fournisseur"
                onSelect={() => handleSelect("/inventory")}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-[#155DFC]/10 hover:text-[#155DFC] cursor-pointer transition-colors aria-selected:bg-[#155DFC]/10 aria-selected:text-[#155DFC] dark:text-slate-200"
              >
                <div className="h-7 w-7 rounded-md bg-blue-50 text-[#155DFC] flex items-center justify-center shrink-0">
                  <Boxes className="h-4 w-4" />
                </div>
                <div className="flex flex-col flex-1">
                  <span className="font-medium">Réceptionner du stock</span>
                  <span className="text-xs text-slate-400">Gestion des stocks</span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Command.Item>
            </Command.Group>

            {/* Navigation Modules Group */}
            <Command.Group
              heading="Modules de l'application"
              className="text-xs font-semibold text-slate-400 px-2 py-1.5 uppercase tracking-wider mt-2"
            >
              {NAVIGATION_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <Command.Item
                    key={item.id}
                    value={`${item.title} ${item.description || ""}`}
                    onSelect={() => handleSelect(item.href)}
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-[#155DFC]/10 hover:text-[#155DFC] cursor-pointer transition-colors aria-selected:bg-[#155DFC]/10 aria-selected:text-[#155DFC] dark:text-slate-200"
                  >
                    <Icon className="h-4 w-4 text-slate-400 shrink-0" />
                    <div className="flex flex-col flex-1">
                      <span className="font-medium">{item.title}</span>
                      {item.description && (
                        <span className="text-xs text-slate-400 line-clamp-1">
                          {item.description}
                        </span>
                      )}
                    </div>
                    <kbd className="text-[10px] text-slate-400 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800">
                      {item.href}
                    </kbd>
                  </Command.Item>
                );
              })}
            </Command.Group>
          </Command.List>

          <div className="flex items-center justify-between px-4 py-2 border-t border-slate-100 bg-slate-50 text-[11px] text-slate-500 dark:bg-slate-900/60 dark:border-slate-800">
            <span>Navigation rapide</span>
            <div className="flex items-center gap-2">
              <span>↑↓ Naviguer</span>
              <span>•</span>
              <span>Entrée Ouvrir</span>
            </div>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
