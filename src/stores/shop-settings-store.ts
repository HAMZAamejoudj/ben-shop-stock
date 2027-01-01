import { create } from "zustand";
import { SHOP } from "@/lib/shop";

/**
 * الإعدادات ديال المحل.
 *
 * هادو ماشي داطا ديال الخدمة — هادو الحوايج اللي كيكتبهم مول المحل
 * مرة وحدة وكيبقاو: السمية القانونية، ICE، الشي اللي كيتطبع ف التشيكي.
 * كيتحتافظو ف localStorage ديال الجهاز، باش ما يطيروش مع كل F5.
 *
 * ملاحظة: كل كايسة عندها النسخة ديالها. ملي نربطو كلشي بـ Supabase،
 * هادو كيمشيو لطابلة وحدة وكيولّيو مشتركين بين الأجهزة.
 */

const STORAGE_KEY = "bai_shop_settings";

export interface ShopSettings {
  // الهوية
  legalName: string;
  tradeName: string;
  activity: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  website: string;

  // الأرقام القانونية المغربية
  ice: string;
  taxId: string; // IF
  rc: string;
  patente: string;
  cnss: string;

  // التشيكي
  receiptShowLogo: boolean;
  receiptShowLegalIds: boolean;
  receiptFooter: string;
  receiptWidth: "58mm" | "80mm";

  // الفلوس والضريبة
  defaultVatRate: number;
  currencySymbol: string;
  defaultAlertThreshold: number;
}

export const DEFAULT_SETTINGS: ShopSettings = {
  legalName: SHOP.custom ? SHOP.name : "Ben Alla Info SARL",
  tradeName: SHOP.name,
  activity: "بيسيات • تيليفونات • أكسيسوار",
  address: "Avenue Hassan II",
  city: "Témara",
  phone: "+212 5 22 00 00 00",
  email: "contact@benallainfo.ma",
  website: "https://benallainfo.ma",

  ice: "002345678000091",
  taxId: "45678912",
  rc: "123456",
  patente: "",
  cnss: "",

  receiptShowLogo: true,
  receiptShowLegalIds: true,
  receiptFooter: "شكرا على الثقة!",
  receiptWidth: "80mm",

  defaultVatRate: 20,
  currencySymbol: "DH",
  defaultAlertThreshold: 3,
};

// محل آخر: العنوان والأرقام القانونية ديال Ben Alla ما خاصهمش يبانو ليه
if (SHOP.custom) {
  Object.assign(DEFAULT_SETTINGS, {
    activity: "", address: "", city: "", phone: SHOP.phone,
    email: "", website: SHOP.domain, ice: "", taxId: "", rc: "",
  } satisfies Partial<ShopSettings>);
}

interface ShopSettingsState {
  settings: ShopSettings;
  /** false حتى يتقرا localStorage — باش ما يوقعش hydration mismatch */
  loaded: boolean;
  hydrate: () => void;
  update: (patch: Partial<ShopSettings>) => void;
  reset: () => void;
}

function persist(settings: ShopSettings) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // الكوطا عامرة ولا الناڤيݣاتور حاصر التخزين — ما كاين ما ندير
  }
}

export const useShopSettingsStore = create<ShopSettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  loaded: false,

  hydrate: () => {
    if (get().loaded || typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<ShopSettings>;
        // الدمج مع الافتراضي: إلا زدنا حقل جديد ف نسخة جاية،
        // الإعدادات المحفوظة القدام ما كيخسروش.
        set({ settings: { ...DEFAULT_SETTINGS, ...saved } });
      }
    } catch {
      // JSON مخربق — كنبقاو على الافتراضي
    }
    set({ loaded: true });
  },

  update: (patch) => {
    const next = { ...get().settings, ...patch };
    persist(next);
    set({ settings: next });
  },

  reset: () => {
    persist(DEFAULT_SETTINGS);
    set({ settings: DEFAULT_SETTINGS });
  },
}));
