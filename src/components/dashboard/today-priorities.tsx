"use client";

import * as React from "react";
import Link from "next/link";
import {
  Target,
  AlertTriangle,
  Wrench,
  Clock,
  Boxes,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useProductsStore } from "@/stores/products-store";
import { useRepairsStore } from "@/stores/repairs-store";
import { usePurchasesStore } from "@/stores/purchases-store";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function TodayPriorities() {
  const { t, isDarija } = useLocale();
  const products = useProductsStore((s) => s.products);
  const repairs = useRepairsStore((s) => s.repairs);
  const orders = usePurchasesStore((s) => s.orders);

  const todayISO = React.useMemo(() => new Date().toISOString().slice(0, 10), []);

  const lowStockCount = React.useMemo(
    () => products.filter((p) => p.quantity <= p.alertThreshold).length,
    [products]
  );

  const readyRepairsCount = React.useMemo(
    () => repairs.filter((r) => r.status === "ready").length,
    [repairs]
  );

  const overdueRepairsCount = React.useMemo(
    () =>
      repairs.filter(
        (r) =>
          r.estimatedDeliveryDate &&
          r.estimatedDeliveryDate < todayISO &&
          r.status !== "delivered" &&
          r.status !== "cancelled" &&
          r.status !== "ready"
      ).length,
    [repairs, todayISO]
  );

  const pendingReceptionsCount = React.useMemo(
    () =>
      orders.filter((o) => o.status === "ordered" || o.status === "partial").length,
    [orders]
  );

  const priorities = [
    lowStockCount > 0 && {
      id: "low-stock",
      title: t(
        `Produits en stock faible (${lowStockCount})`,
        `منتجات ستوك ناقص (${lowStockCount})`
      ),
      description: t(
        "Réapprovisionnez les articles avant rupture.",
        "أعد تزويد المنتجات لتفادي نفاذ السلع."
      ),
      actionLabel: t("Voir détails", "عرض التفاصيل"),
      href: "/inventory/alerts",
      icon: AlertTriangle,
      tone: "red" as const,
    },
    readyRepairsCount > 0 && {
      id: "ready-repairs",
      title: t(
        `Réparations prêtes (${readyRepairsCount})`,
        `إصلاحات جاهزة للتسليم (${readyRepairsCount})`
      ),
      description: t(
        "Contactez les clients pour la remise.",
        "تواصل مع الزبناء وسلم لهم أجهزتهم."
      ),
      actionLabel: t("Voir réparations", "عرض الإصلاحات"),
      href: "/repairs/list",
      icon: Wrench,
      tone: "blue" as const,
    },
    overdueRepairsCount > 0 && {
      id: "overdue-repairs",
      title: t(
        `Réparations en retard (${overdueRepairsCount})`,
        `إصلاحات متأخرة (${overdueRepairsCount})`
      ),
      description: t(
        "Vérifiez les dossiers dépassant la date prévue.",
        "تحقق من الملفات اللي فاتت الموعد ديالها."
      ),
      actionLabel: t("Traiter", "معالجة"),
      href: "/repairs/list",
      icon: Clock,
      tone: "amber" as const,
    },
    pendingReceptionsCount > 0 && {
      id: "pending-receptions",
      title: t(
        `Réceptions en attente (${pendingReceptionsCount})`,
        `طلبات استقبال ستوك (${pendingReceptionsCount})`
      ),
      description: t(
        "Confirmez la réception des commandes fournisseurs.",
        "تأكد من إدخال السلع المستلمة."
      ),
      actionLabel: t("Gérer", "إدخال الستوك"),
      href: "/purchases",
      icon: Boxes,
      tone: "green" as const,
    },
  ].filter(Boolean) as Array<{
    id: string;
    title: string;
    description: string;
    actionLabel: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    tone: "red" | "blue" | "amber" | "green";
  }>;

  const toneStyles = {
    red: {
      icon: "bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400",
      row: "bg-red-50/40 border-red-100 dark:bg-red-950/15 dark:border-red-900/40",
    },
    blue: {
      icon: "bg-blue-50 text-[#155DFC] dark:bg-blue-950/60 dark:text-blue-400",
      row: "bg-blue-50/40 border-blue-100 dark:bg-blue-950/15 dark:border-blue-900/40",
    },
    amber: {
      icon: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
      row: "bg-amber-50/40 border-amber-100 dark:bg-amber-950/15 dark:border-amber-900/40",
    },
    green: {
      icon: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
      row: "bg-emerald-50/40 border-emerald-100 dark:bg-emerald-950/15 dark:border-emerald-900/40",
    },
  };

  return (
    <Card className="rounded-2xl border-[#E8EEF5] bg-white shadow-xs dark:border-[#1A2E54] dark:bg-[#0B1528] flex flex-col h-full">
      <CardHeader className="pb-2.5 pt-4 px-4">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center dark:bg-rose-950/50 dark:text-rose-400">
            <Target className="h-4 w-4" />
          </div>
          <CardTitle className="text-sm font-bold text-[#111B35] dark:text-white">
            {t("Priorités du jour", "أولويات اليوم")}
          </CardTitle>
        </div>
      </CardHeader>

      <CardContent className="px-4 pb-4 pt-0 flex-1 flex flex-col justify-center">
        {priorities.length === 0 ? (
          <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-5 text-center space-y-1.5 dark:border-emerald-900/50 dark:bg-emerald-950/20">
            <CheckCircle2 className="h-7 w-7 text-emerald-600 mx-auto" />
            <p className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
              {t("Tout est à jour !", "كلشي مزيان ومنظم!")}
            </p>
            <p className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80">
              {t(
                "Aucune alerte urgente de stock ou de réparation pour le moment.",
                "ما كاين حتى تنبيه مستعجل دابا."
              )}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {priorities.map((p) => {
              const Icon = p.icon;
              const style = toneStyles[p.tone];
              return (
                <div
                  key={p.id}
                  className={cn(
                    "flex items-center justify-between gap-2.5 rounded-xl border p-2.5 transition-colors",
                    style.row
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={cn(
                        "h-9 w-9 shrink-0 rounded-xl flex items-center justify-center",
                        style.icon
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#111B35] dark:text-white truncate">
                        {p.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {p.description}
                      </p>
                    </div>
                  </div>

                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="h-8 shrink-0 rounded-lg bg-white text-[11px] font-semibold gap-1 px-2.5 dark:bg-slate-900"
                  >
                    <Link href={p.href}>
                      <span>{p.actionLabel}</span>
                      <ArrowRight className={cn("h-3 w-3", isDarija && "rotate-180")} />
                    </Link>
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
