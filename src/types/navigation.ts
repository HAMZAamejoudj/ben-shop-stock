import type { ComponentType } from "react";

export interface NavigationItem {
  id: string;
  title: string;
  titleDarija?: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  badge?: string | number;
  badgeDarija?: string | number;
  badgeVariant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning";
  exact?: boolean;
  description?: string;
  descriptionDarija?: string;
  category?: "principal" | "commerce" | "gestion" | "systeme";
}

export interface NavigationSection {
  title?: string;
  items: NavigationItem[];
}
