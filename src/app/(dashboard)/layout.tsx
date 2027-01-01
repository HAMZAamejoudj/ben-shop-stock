import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DataBoot } from "@/components/providers/data-boot";
import { SHOP } from "@/lib/shop";

export const metadata = {
  title: `Tableau de bord | ${SHOP.name} Management`,
  description: `Système de gestion commerciale, caisse POS et SAV pour ${SHOP.name}.`,
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardShell>
      <DataBoot>{children}</DataBoot>
    </DashboardShell>
  );
}
