import { RepairsKanbanBoard } from "@/components/repairs/repairs-kanban-board";
import { SHOP } from "@/lib/shop";

export const metadata = {
  title: `Réparations | ${SHOP.name}`,
  description: "Tableau Kanban de l'atelier SAV : suivez et déplacez chaque appareil par glisser-déposer.",
};

export default function RepairsPage() {
  return <RepairsKanbanBoard />;
}
