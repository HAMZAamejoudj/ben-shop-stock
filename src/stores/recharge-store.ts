"use client";

/**
 * الداطا ديال التعبئة كيفما هي ف الباز. من بعد كل كتابة كنعاودو نقراو،
 * باش اللي باين هو اللي تسجل بالصح.
 */
import { create } from "zustand";
import { toast } from "sonner";
import * as db from "@/lib/data/recharge";
import {
  DEFAULT_RECHARGE_SETTINGS,
  type RechargeClient,
  type RechargeExpense,
  type RechargeLine,
  type RechargePurchase,
  type RechargeSale,
  type RechargeSettings,
} from "@/lib/recharge";

interface RechargeState {
  status: "loading" | "ready" | "error";
  error: string;
  settings: RechargeSettings;
  clients: RechargeClient[];
  purchases: RechargePurchase[];
  sales: RechargeSale[];
  expenses: RechargeExpense[];

  load: () => Promise<void>;
  /** كلهم كيرجعو false / null إلا الكتابة ما دازتش، وكيبينو السبب */
  saveSettings: (settings: RechargeSettings) => Promise<boolean>;
  saveClient: (client: Omit<RechargeClient, "id"> & { id?: string }) => Promise<boolean>;
  removeClient: (id: string) => Promise<boolean>;
  addPurchases: (lines: RechargeLine[]) => Promise<boolean>;
  removePurchase: (id: string) => Promise<boolean>;
  recordSale: (input: Parameters<typeof db.recordSale>[0]) => Promise<RechargeSale | null>;
  cancelSale: (id: string) => Promise<boolean>;
  addExpense: (label: string, amountC: number) => Promise<boolean>;
  removeExpense: (id: string) => Promise<boolean>;
}

export const useRechargeStore = create<RechargeState>()((set, get) => {
  const load = async () => {
    try {
      set({ ...(await db.fetchRecharge()), status: "ready", error: "" });
    } catch (e) {
      set({ status: "error", error: e instanceof Error ? e.message : String(e) });
    }
  };

  const write = async (action: () => Promise<unknown>) => {
    try {
      await action();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : String(e));
      return false;
    }
    await load();
    return true;
  };

  return {
    status: "loading",
    error: "",
    settings: DEFAULT_RECHARGE_SETTINGS,
    clients: [],
    purchases: [],
    sales: [],
    expenses: [],

    load,
    saveSettings: (settings) => write(() => db.updateRates(settings)),
    saveClient: (client) => write(() => db.upsertClient(client)),
    removeClient: (id) => write(() => db.deactivateClient(id)),
    addPurchases: (lines) => write(() => db.insertPurchases(lines)),
    removePurchase: (id) => write(() => db.deletePurchase(id)),
    recordSale: async (input) => {
      let id = "";
      const ok = await write(async () => {
        id = await db.recordSale(input);
      });
      return ok ? (get().sales.find((s) => s.id === id) ?? null) : null;
    },
    cancelSale: (id) => write(() => db.cancelSale(id)),
    addExpense: (label, amountC) => write(() => db.insertExpense(label, amountC)),
    removeExpense: (id) => write(() => db.deleteExpense(id)),
  };
});
