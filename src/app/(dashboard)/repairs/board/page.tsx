import { RepairsKanbanBoard } from "@/components/repairs/repairs-kanban-board";

export const metadata = {
  title: "لوحة لاتولي | Ben Alla Info",
  description: "لوحة كتوريك كل جهاز فين واصل ف لاتولي، عمود بعمود.",
};

export default function RepairsBoardPage() {
  return (
    <RepairsKanbanBoard />
  );
}
