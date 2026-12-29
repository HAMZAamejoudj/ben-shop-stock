import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export const metadata = {
  title: "Tableau de bord | Ben Alla Info Management",
  description: "Système de gestion commerciale, caisse POS et SAV pour Ben Alla Info.",
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
