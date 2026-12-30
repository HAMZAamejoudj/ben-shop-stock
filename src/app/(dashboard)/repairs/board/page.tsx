import { RepairsKanbanBoard } from "@/components/repairs/repairs-kanban-board";

export const metadata = {
  title: "Suivi des réparations (Kanban) | Ben Alla Info Management",
  description: "Tableau de suivi visuel du flux des ordres de réparation en atelier.",
};

export default function RepairsBoardPage() {
  return (
    <RepairsKanbanBoard />
  );
}
