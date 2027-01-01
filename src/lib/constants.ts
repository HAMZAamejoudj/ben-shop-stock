/**
 * Ben Alla Info Management System - Global Constants
 */

import { SHOP } from "@/lib/shop";

export const APP_CONFIG = {
  name: SHOP.name,
  shortName: "BAI",
  tagline: "Gestion de votre magasin",
  description: `Système de gestion commerciale, point de vente et SAV pour ${SHOP.name}.`,
  websiteUrl: "https://benallainfo.ma/",
  officialEmail: "contact@benallainfo.ma",
  phone: "+212 5 37 XX XX XX",
  currency: {
    code: "MAD",
    symbol: "DH",
    label: "Dirham Marocain",
  },
  defaultLocale: "fr-FR",
  storageKeys: {
    sidebarCollapsed: "bai_sidebar_collapsed",
    selectedStoreId: "bai_selected_store",
    theme: "bai_theme",
    locale: "bai_locale",
  },
  currentStore: {
    id: "store-main-temara",
    name: `${SHOP.name} — المحل الكبير`,
    shortName: SHOP.name,
    city: "Témara / Rabat",
    address: "Avenue Hassan II, Témara, Maroc",
    status: "Ouvert",
  },
  currentUser: {
    name: "Yassine B.",
    email: "yassine@benallainfo.ma",
    role: "Administrateur",
    initials: "YB",
    avatar: "/images/avatar-user.png",
  },
} as const;

export const DATE_PRESETS = [
  { id: "today", label: "Aujourd'hui" },
  { id: "yesterday", label: "Hier" },
  { id: "7days", label: "7 derniers jours" },
  { id: "30days", label: "30 derniers jours" },
  { id: "month", label: "Ce mois-ci" },
] as const;

export type DatePresetId = (typeof DATE_PRESETS)[number]["id"];
