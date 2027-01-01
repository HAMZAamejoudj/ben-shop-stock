"use client";

import * as React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n";
import { useRechargeStore } from "@/stores/recharge-store";
import { SaleTab } from "./sale-tab";
import { DayTab } from "./day-tab";
import { StockTab } from "./stock-tab";
import { ClientsTab } from "./clients-tab";

export function RechargeView() {
  const { t, isDarija } = useLocale();
  const { status, error, load } = useRechargeStore();
  const [tab, setTab] = React.useState("sale");

  React.useEffect(() => {
    void load();
  }, [load]);

  const tabs = [
    { id: "sale", label: t("Vente", "البيع"), content: <SaleTab onAddStock={() => setTab("stock")} /> },
    { id: "day", label: t("Journée", "النهار والشهر"), content: <DayTab /> },
    { id: "stock", label: t("Stock & achats", "الستوك (عمّر)"), content: <StockTab /> },
    { id: "clients", label: t("Clients & taux", "الكليان والنسب"), content: <ClientsTab /> },
  ];

  return (
    <div dir={isDarija ? "rtl" : "ltr"} className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          {t("Recharge en gros", "التعبئة بالجملة")}
        </h1>
      </div>

      {status === "loading" && (
        <p className="py-10 text-center text-sm text-slate-400">{t("Chargement…", "كنجيبو الداطا…")}</p>
      )}
      {status === "error" && (
        <div className="space-y-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <p>{t("Impossible de charger la recharge.", "ما قدرناش نجيبو الداطا ديال التعبئة.")}</p>
          <p dir="ltr" className="font-mono text-xs">{error}</p>
          <Button onClick={() => void load()}>{t("Réessayer", "عاود جرّب")}</Button>
        </div>
      )}

      {status === "ready" && (
        <Tabs value={tab} onValueChange={setTab} dir={isDarija ? "rtl" : "ltr"}>
          <TabsList className="h-auto flex-wrap">
            {tabs.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {tabs.map((tab) => (
            <TabsContent key={tab.id} value={tab.id} className="mt-4">
              {tab.content}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}
