import { RepairsKanbanBoard } from "@/components/repairs/repairs-kanban-board";

export const metadata = {
  title: "Réparations | Ben Alla Info",
  description: "Tableau Kanban de l'atelier SAV : suivez et déplacez chaque appareil par glisser-déposer.",
};

export default function RepairsPage() {
  return <RepairsKanbanBoard />;
}
