/**
 * هوية المحل. كل نسخة كتقراها من الإعدادات ديالها (NEXT_PUBLIC_SHOP_*).
 * بلا إعدادات: Ben Alla Info، كيف ما كان.
 */
const custom = Boolean(process.env.NEXT_PUBLIC_SHOP_NAME);

export const SHOP = {
  custom,
  name: process.env.NEXT_PUBLIC_SHOP_NAME || "Ben Alla Info",
  /** اللوغو بالألوان، للشاشة */
  logo: process.env.NEXT_PUBLIC_SHOP_LOGO || "/images/logo-benalla.png",
  /** الكلمة اللي كتطبع بيضا وسط مربع كحل ف التيكي */
  accent: process.env.NEXT_PUBLIC_SHOP_ACCENT || "",
  domain: process.env.NEXT_PUBLIC_SHOP_DOMAIN || (custom ? "" : "benallainfo.ma"),
  phone: process.env.NEXT_PUBLIC_SHOP_PHONE || (custom ? "" : "+212 722 542 765"),
};
