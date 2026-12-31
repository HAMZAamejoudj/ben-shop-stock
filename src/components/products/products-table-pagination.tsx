"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useLocale } from "@/lib/i18n";
import { getPaginationItems } from "@/components/shared/pagination-bar";

interface ProductsTablePaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  view: "cards" | "list";
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function ProductsTablePagination({
  page,
  pageSize,
  totalItems,
  totalPages,
  view,
  onPageChange,
  onPageSizeChange,
}: ProductsTablePaginationProps) {
  const { t } = useLocale();

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 border-t border-slate-100 bg-slate-50/50 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900/30">
      <div className="flex items-center gap-2">
        <span>
          {t("Affichage de", "كتشوف من")}{" "}
          <strong className="text-slate-800 dark:text-slate-200">
            {totalItems === 0 ? 0 : (page - 1) * pageSize + 1}
          </strong>{" "}
          {t("à", "حتى ل")}{" "}
          <strong className="text-slate-800 dark:text-slate-200">
            {Math.min(page * pageSize, totalItems)}
          </strong>{" "}
          {t("sur", "من")}{" "}
          <strong className="text-slate-800 dark:text-slate-200">{totalItems}</strong>{" "}
          {t(`produit${totalItems > 1 ? "s" : ""}`, "سلعة")}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span>
            {view === "cards"
              ? t("Par page :", "ف كل صفحة :")
              : t("Lignes :", "سطور :")}
          </span>
          <Select
            value={String(pageSize)}
            onValueChange={(val) => onPageSizeChange(parseInt(val))}
          >
            <SelectTrigger className="h-8 w-16 rounded-lg text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="40">40</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={page <= 1}
            className="h-8 rounded-lg text-xs"
          >
            {t("Précédent", "اللي قبل")}
          </Button>
          {getPaginationItems(page, totalPages).map((item, idx) =>
            item === "ellipsis" ? (
              <span key={`ellipsis-${idx}`} className="px-1.5 text-xs text-slate-400">
                …
              </span>
            ) : (
              <Button
                key={item}
                type="button"
                variant={item === page ? "default" : "outline"}
                size="sm"
                onClick={() => onPageChange(item)}
                className={cn(
                  "h-8 min-w-8 rounded-lg px-2 text-xs font-bold tabular-nums",
                  item === page && "bg-[#155DFC] text-white hover:bg-[#1150DC]"
                )}
              >
                {item}
              </Button>
            )
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            disabled={page >= totalPages}
            className="h-8 rounded-lg text-xs"
          >
            {t("Suivant", "اللي من بعد")}
          </Button>
        </div>
      </div>
    </div>
  );
}
