import { useUIStore } from "@/stores/ui-store";

export type AppLocale = "fr" | "darija";

export function pickLocale<T>(locale: AppLocale, fr: T, darija: T): T {
  return locale === "darija" ? darija : fr;
}

export function useLocale() {
  const locale = useUIStore((s) => s.locale);
  const setLocale = useUIStore((s) => s.setLocale);
  const toggleLocale = useUIStore((s) => s.toggleLocale);

  const isDarija = locale === "darija";
  const isFr = locale === "fr";

  const t = <T,>(fr: T, darija: T): T => (isDarija ? darija : fr);

  return {
    locale,
    isDarija,
    isFr,
    setLocale,
    toggleLocale,
    t,
  };
}
