import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DataBoot } from "@/components/providers/data-boot";

export const metadata = {
  title: "Tableau de bord | Ben Alla Info Management",
  description: "Système de gestion commerciale, caisse POS et SAV pour Ben Alla Info.",
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardShell>
      <DataBoot>{children}</DataBoot>
    </DashboardShell>
  );
}
