import { RepairsKanbanBoard } from "@/components/repairs/repairs-kanban-board";
import { SHOP } from "@/lib/shop";

export const metadata = {
  title: `لوحة لاتولي | ${SHOP.name}`,
  description: "لوحة كتوريك كل جهاز فين واصل ف لاتولي، عمود بعمود.",
};

export default function RepairsBoardPage() {
  return (
    <RepairsKanbanBoard />
  );
}
