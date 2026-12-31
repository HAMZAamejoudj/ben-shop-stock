"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Returns a compact page list like:
 *   [1, 2, 3, "...", 26]         when on page 1
 *   [1, "...", 4, 5, 6, "...", 26] when in the middle
 *   [1, "...", 24, 25, 26]       when near the end
 */
export function getPaginationItems(
  currentPage: number,
  totalPages: number
): Array<number | "ellipsis"> {
  if (totalPages <= 6) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const items: Array<number | "ellipsis"> = [1];

  let start = Math.max(2, currentPage - 1);
  let end = Math.min(totalPages - 1, currentPage + 1);

  if (currentPage <= 3) {
    start = 2;
    end = 3;
  } else if (currentPage >= totalPages - 2) {
    start = totalPages - 2;
    end = totalPages - 1;
  }

  if (start > 2) {
    items.push("ellipsis");
  }

  for (let p = start; p <= end; p++) {
    items.push(p);
  }

  if (end < totalPages - 1) {
    items.push("ellipsis");
  }

  items.push(totalPages);
  return items;
}

interface PaginationBarProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startItem: number;
  endItem: number;
  itemLabelFr?: string;
  itemLabelDarija?: string;
  onPageChange: (page: number) => void;
}

export function PaginationBar({
  currentPage,
  totalPages,
  totalItems,
  startItem,
  endItem,
  itemLabelFr = "éléments",
  itemLabelDarija = "عنصر",
  onPageChange,
}: PaginationBarProps) {
  const { t } = useLocale();
  const items = getPaginationItems(currentPage, totalPages);

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-600 whitespace-nowrap">
        {t(
          <>
            Affichage de <span className="font-semibold tabular-nums">{startItem}</span> à{" "}
            <span className="font-semibold tabular-nums">{endItem}</span> sur{" "}
            <span className="font-semibold tabular-nums">{totalItems}</span> {itemLabelFr}
          </>,
          <>
            معروضين من <span className="font-semibold tabular-nums">{startItem}</span> ل{" "}
            <span className="font-semibold tabular-nums">{endItem}</span> من أصل{" "}
            <span className="font-semibold tabular-nums">{totalItems}</span> {itemLabelDarija}
          </>
        )}
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          className="h-9 gap-1 rounded-xl px-3 text-xs font-semibold"
        >
          <ChevronLeft className="h-4 w-4" />
          {t("Précédent", "اللي قبل")}
        </Button>

        {items.map((item, idx) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-1.5 text-sm font-semibold text-slate-400 select-none"
            >
              …
            </span>
          ) : (
            <Button
              key={item}
              type="button"
              variant={item === currentPage ? "default" : "outline"}
              size="sm"
              onClick={() => onPageChange(item)}
              className={cn(
                "h-9 min-w-9 rounded-xl px-2.5 text-xs font-bold tabular-nums",
                item === currentPage && "bg-[#155DFC] text-white hover:bg-[#1150DC]"
              )}
            >
              {item}
            </Button>
          )
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          className="h-9 gap-1 rounded-xl px-3 text-xs font-semibold"
        >
          {t("Suivant", "اللي جاي")}
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
