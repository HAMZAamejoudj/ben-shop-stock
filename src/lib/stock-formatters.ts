import { pickLocale, type AppLocale } from "@/lib/i18n";

const DAY_LABEL_FR = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

const DAY_LABEL_DARIJA = new Intl.DateTimeFormat("ar-MA-u-nu-latn", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

const TIME_LABEL_FR = new Intl.DateTimeFormat("fr-FR", {
  hour: "2-digit",
  minute: "2-digit",
});

const TIME_LABEL_DARIJA = new Intl.DateTimeFormat("ar-MA-u-nu-latn", {
  hour: "2-digit",
  minute: "2-digit",
});

/** "Aujourd'hui" / "Hier" / "lundi 22 décembre" or Darija equivalent. */
export function formatDayGroup(iso: string, locale: AppLocale = "fr"): string {
  const date = new Date(iso);
  const today = new Date();

  const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOf(today) - startOf(date)) / 86_400_000);

  if (diffDays === 0) return pickLocale(locale, "Aujourd'hui", "اليوم");
  if (diffDays === 1) return pickLocale(locale, "Hier", "البارح");
  return pickLocale(locale, DAY_LABEL_FR, DAY_LABEL_DARIJA).format(date);
}

/** "14:32" */
export function formatClock(iso: string, locale: AppLocale = "fr"): string {
  return pickLocale(locale, TIME_LABEL_FR, TIME_LABEL_DARIJA).format(new Date(iso));
}

/** Stable key used to bucket movements per calendar day. */
export function dayKey(iso: string): string {
  return new Date(iso).toISOString().slice(0, 10);
}

const DATE_TIME_LABEL_FR = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const DATE_TIME_LABEL_DARIJA = new Intl.DateTimeFormat("ar-MA-u-nu-latn", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** "20 janv. 2025, 18:30" or "20 يناير 2025، 18:30" */
export function formatDateTimeAr(iso: string, locale: AppLocale = "darija"): string {
  return pickLocale(locale, DATE_TIME_LABEL_FR, DATE_TIME_LABEL_DARIJA).format(new Date(iso));
}

/** Warranty localization helper. */
export function formatWarrantyAr(warranty: string, locale: AppLocale = "darija"): string {
  if (locale === "fr") return warranty;
  return warranty
    .replace("constructeur", "ديال الشركة")
    .replace("mois", "شهر");
}
