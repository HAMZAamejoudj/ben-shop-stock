"use client";

import type { RepairRecord, RepairStatus } from "@/types/repairs";
import type { STATUS_PRESENTATION } from "@/lib/repair-display";
import { useLocale } from "@/lib/i18n";
import { BoardCard } from "./kanban-board-card";
import { cn } from "@/lib/utils";

export interface KanbanColumnData {
  status: RepairStatus;
  label: string;
  nextAction: string;
  presentation: (typeof STATUS_PRESENTATION)[RepairStatus];
  items: RepairRecord[];
  lateCount: number;
}

interface KanbanColumnsProps {
  columns: KanbanColumnData[];
  today: string;
  draggedId: string | null;
  dragOverStatus: RepairStatus | null;
  totalOnBoard: number;
  onDragOverColumn: (status: RepairStatus) => void;
  onDragLeaveColumn: () => void;
  onDropColumn: (e: React.DragEvent<HTMLElement>, status: RepairStatus) => void;
  onCardDragStart: (e: React.DragEvent<HTMLElement>, repairId: string) => void;
  onCardDragEnd: () => void;
  onChangeStatus: (r: RepairRecord) => void;
  onDeliver: (r: RepairRecord) => void;
  onDelete: (r: RepairRecord) => void;
}

export function KanbanBoardColumns({
  columns,
  today,
  draggedId,
  dragOverStatus,
  totalOnBoard,
  onDragOverColumn,
  onDragLeaveColumn,
  onDropColumn,
  onCardDragStart,
  onCardDragEnd,
  onChangeStatus,
  onDeliver,
  onDelete,
}: KanbanColumnsProps) {
  const { t } = useLocale();

  return (
    <>
      {/* Below xl: stacked sections */}
      <div className="space-y-4 xl:hidden">
        {columns.map((column) => {
          const Icon = column.presentation.icon;
          if (column.items.length === 0) return null;

          return (
            <section
              key={column.status}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                if (dragOverStatus !== column.status) onDragOverColumn(column.status);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  onDragLeaveColumn();
                }
              }}
              onDrop={(e) => onDropColumn(e, column.status)}
              className={cn(
                "overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-colors",
                dragOverStatus === column.status && "border-[#155DFC] ring-2 ring-[#155DFC]/25 bg-blue-50/40"
              )}
            >
              <div className="flex items-center gap-3 border-b border-slate-200 bg-slate-50/80 p-4">
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1",
                    column.presentation.iconClass
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-bold text-[#111B35]">{column.label}</h2>
                  <p className="text-sm text-slate-500">{column.nextAction}</p>
                </div>
                <span className="shrink-0 rounded-lg bg-slate-200 px-2.5 py-1 text-sm font-bold tabular-nums text-slate-800">
                  {column.items.length}
                </span>
              </div>

              <div className="space-y-3 p-3">
                {column.items.map((repair) => (
                  <BoardCard
                    key={repair.id}
                    repair={repair}
                    today={today}
                    isDragging={draggedId === repair.id}
                    onDragStart={onCardDragStart}
                    onDragEnd={onCardDragEnd}
                    onChangeStatus={onChangeStatus}
                    onDeliver={onDeliver}
                    onDelete={onDelete}
                  />
                ))}
              </div>
            </section>
          );
        })}

        {totalOnBoard === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <p className="text-lg font-semibold text-slate-700">
              {t("Aucun appareil dans l'atelier", "ما كاين حتى جهاز ف لاتولي")}
            </p>
          </div>
        )}
      </div>

      {/* xl+: horizontal scrolling board */}
      <div className="hidden xl:block">
        <div className="flex gap-4 overflow-x-auto pb-4">
          {columns.map((column) => {
            const Icon = column.presentation.icon;

            return (
              <div
                key={column.status}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (dragOverStatus !== column.status) onDragOverColumn(column.status);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    onDragLeaveColumn();
                  }
                }}
                onDrop={(e) => onDropColumn(e, column.status)}
                className={cn(
                  "flex max-h-[calc(100vh-19rem)] min-h-80 w-[290px] shrink-0 flex-col rounded-2xl border border-slate-200 bg-slate-50/70 transition-colors",
                  dragOverStatus === column.status && "border-[#155DFC] bg-blue-50/60 ring-2 ring-[#155DFC]/25"
                )}
              >
                <div className="shrink-0 rounded-t-2xl border-b border-slate-200 bg-white p-3.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1",
                        column.presentation.iconClass
                      )}
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <h2 className="min-w-0 flex-1 truncate text-sm font-bold text-[#111B35]">
                      {column.label}
                    </h2>
                    <span className="shrink-0 rounded-lg bg-slate-200 px-2 py-0.5 text-sm font-bold tabular-nums text-slate-800">
                      {column.items.length}
                    </span>
                  </div>

                  <p className="mt-1.5 truncate text-xs text-slate-500">
                    {column.nextAction}
                  </p>

                  {column.lateCount > 0 && (
                    <p className="mt-1.5 inline-block rounded-md bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-800">
                      {column.lateCount} {t("en retard", "فاتهم الوقت")}
                    </p>
                  )}
                </div>

                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
                  {column.items.length === 0 ? (
                    <p className="py-10 text-center text-sm text-slate-400">
                      {dragOverStatus === column.status
                        ? t("Déposer ici", "حطّو هنا")
                        : t("Rien ici", "ما كاين والو هنا")}
                    </p>
                  ) : (
                    column.items.map((repair) => (
                      <BoardCard
                        key={repair.id}
                        repair={repair}
                        today={today}
                        isDragging={draggedId === repair.id}
                        onDragStart={onCardDragStart}
                        onDragEnd={onCardDragEnd}
                        onChangeStatus={onChangeStatus}
                        onDeliver={onDeliver}
                        onDelete={onDelete}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
