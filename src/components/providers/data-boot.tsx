"use client";

import * as React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/client";
import { loadRefs } from "@/lib/data/refs";
import { useProductsStore } from "@/stores/products-store";
import { useInventoryStore } from "@/stores/inventory-store";
import { usePosStore } from "@/stores/pos-store";
import { fetchSales } from "@/lib/data/sales";
import { useRepairsStore } from "@/stores/repairs-store";
import { fetchRepairs } from "@/lib/data/repairs";
import { useCatalogStore } from "@/stores/catalog-store";
import { fetchCustomers } from "@/lib/data/catalog";
import { fetchPurchaseOrders } from "@/lib/data/purchases";
import { usePurchasesStore } from "@/stores/purchases-store";

/**
 * كيعمّر الستورات من Supabase مرة وحدة ملي كتحل الأبليكاسيون.
 *
 * كنحجبو المحتوى حتى توصل الداطا. بلا هادشي، المحل كيبان خاوي لثانية
 * ولا جوج ف كل مرة — وشي واحد كيشوف "ما كاينة حتى سلعة" ف محل عامر
 * غادي يظن أن السيستم ضيّع ليه السلعة.
 */
export function DataBoot({ children }: { children: React.ReactNode }) {
  const { t } = useLocale();
  const hydrated = useProductsStore((s) => s.hydrated);
  const loadError = useProductsStore((s) => s.loadError);
  const loadFromDb = useProductsStore((s) => s.loadFromDb);
  const loadInventory = useInventoryStore((s) => s.loadFromDb);
  const loadCatalog = useCatalogStore((s) => s.loadCatalog);

  const [attempt, setAttempt] = React.useState(0);

  React.useEffect(() => {
    let alive = true;
    (async () => {
      // الجدول ديال السميات خاصو يجي الأول: القراية ديال السلعة
      // كتعتمد عليه باش تترجم uuid لسمية
      // التوكن كيبقى صالح شي ساعة من بعد ما يتمسح الخدام. التوقيع
      // ديالو مزيان، فالبوابة كتخليه يدوز — ومن بعد كل كتابة كتطيح
      // ف الباز بإيرور ما كيفهمو حتى واحد. فكنتحققو هنا أن الدوسي
      // باقي كاين، ومن غير هكا كنخرجوه.
      const supabase = createClient();
      const { data: auth } = await supabase.auth.getUser();
      if (auth.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("id")
          .eq("id", auth.user.id)
          .maybeSingle();

        if (!profile) {
          await supabase.auth.signOut();
          // reload كامل بقصد، ماشي router.push: الستورات عامرين
          // بالسلعة والبيعات ديال المحل، وخاصهم يتمسحو من الذاكرة
          // ملي كيخرج شي واحد ما بقاش عندو الحق.
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.href = "/login?reason=no-profile";
          return;
        }
      }

      // الجدول ديال السميات واللوائح المرجعية بجوج: ما كيعتمدش
      // واحد على الآخر، فكيمشيو ف نفس الوقت.
      await Promise.all([
        loadRefs().catch(() => {}),
        loadCatalog().catch(() => {}),
      ]);
      if (!alive) return;
      await loadFromDb();
      // الحركات ماشي حرجة بحال السلعة: إلا طاحو، الجورنال كيبان خاوي
      // ولكن المحل كيخدم. فما كنحبسوش الأبليكاسيون عليهم.
      if (alive) await loadInventory().catch(() => {});

      // البيعات والكليان والريباراسيون: هادو ما كيحبسوش المحل.
      // إلا ما وصلاتش شي ليستة، الكيس باقي كيبيع والأتولي باقي
      // خدامة — فكنجيبوهم ف نفس الوقت وكل وحدة كتطيح بوحدها.
      if (alive) {
        const [sales, customers, repairs, orders] = await Promise.all([
          fetchSales().catch(() => null),
          fetchCustomers().catch(() => null),
          fetchRepairs().catch(() => null),
          fetchPurchaseOrders().catch(() => null),
        ]);
        if (!alive) return;
        if (sales || customers) {
          usePosStore.setState({
            ...(sales ? { sales } : {}),
            ...(customers ? { customers } : {}),
          });
        }
        if (repairs) useRepairsStore.setState({ repairs });
        if (orders) usePurchasesStore.setState({ orders });
      }
    })();
    return () => {
      alive = false;
    };
  }, [loadFromDb, loadInventory, loadCatalog, attempt]);

  if (loadError) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertTriangle className="h-7 w-7" />
        </span>
        <div className="max-w-md space-y-1.5">
          <h2 className="text-lg font-bold text-[#111B35]">
            {t(
              "Impossible de charger vos données",
              "ما قدرناش نجيبو الداطا ديالك"
            )}
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            {t(
              "La connexion à la base n'a pas abouti. Vérifiez votre connexion internet, puis réessayez.",
              "ما وصلناش للباز دوني. شوف الكونيكسيون ديال الأنترنيت وعاود جرّب."
            )}
          </p>
          <p dir="ltr" className="pt-1 font-mono text-xs text-slate-400">
            {loadError}
          </p>
        </div>
        <Button
          onClick={() => setAttempt((a) => a + 1)}
          className="h-11 gap-2 rounded-xl"
        >
          <RefreshCw className="h-4 w-4" />
          {t("Réessayer", "عاود جرّب")}
        </Button>
      </div>
    );
  }

  if (!hydrated) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-slate-200 border-t-[#155DFC]" />
        <p className="text-sm text-slate-500">
          {t("Chargement de votre magasin…", "كنجيبو المحل ديالك…")}
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
