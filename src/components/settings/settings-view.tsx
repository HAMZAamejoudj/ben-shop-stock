"use client";

import * as React from "react";
import {
  Building2,
  LogOut,
  Printer,
  RotateCcw,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n";
import {
  useShopSettingsStore,
  type ShopSettings,
} from "@/stores/shop-settings-store";
import { createClient } from "@/lib/supabase/client";
import { PROFILE_STORAGE_KEY } from "@/components/shared/user-nav";
import { Field, Grid, Section, Toggle } from "./settings-pieces";
import { ReceiptPreview } from "./receipt-preview";

interface StaffRow {
  id: string;
  full_name: string | null;
  short_name: string | null;
  role: string | null;
  is_active: boolean | null;
}

export function SettingsView() {
  const { t } = useLocale();
  const settings = useShopSettingsStore((s) => s.settings);
  const loaded = useShopSettingsStore((s) => s.loaded);
  const hydrate = useShopSettingsStore((s) => s.hydrate);
  const update = useShopSettingsStore((s) => s.update);
  const reset = useShopSettingsStore((s) => s.reset);

  React.useEffect(() => {
    hydrate();
  }, [hydrate]);

  const set = <K extends keyof ShopSettings>(key: K) =>
    (v: string) => update({ [key]: v } as Pick<ShopSettings, K>);

  const setNumber = (key: "defaultVatRate" | "defaultAlertThreshold") =>
    (v: string) => {
      const n = Number(v);
      update({ [key]: Number.isFinite(n) && n >= 0 ? n : 0 });
    };

  // ============ الخدامة، من Supabase ============
  const [staff, setStaff] = React.useState<StaffRow[] | null>(null);
  const [staffError, setStaffError] = React.useState<string | null>(null);
  const [me, setMe] = React.useState<string | null>(null);
  const [myId, setMyId] = React.useState<string | null>(null);
  const [myFullName, setMyFullName] = React.useState("");
  const [myShortName, setMyShortName] = React.useState("");
  const [savingProfile, setSavingProfile] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const supabase = createClient();
        const { data: auth } = await supabase.auth.getUser();
        const { data, error } = await supabase
          .from("profiles")
          .select("id, full_name, short_name, role, is_active")
          .order("created_at", { ascending: true });
        if (!alive) return;
        const userId = auth.user?.id ?? null;
        setMe(auth.user?.email ?? null);
        setMyId(userId);
        if (error) {
          setStaffError(error.message);
        } else {
          const rows = data as StaffRow[];
          setStaff(rows);
          const mine = rows.find((r) => r.id === userId);
          if (mine) {
            setMyFullName(mine.full_name ?? "");
            setMyShortName(mine.short_name ?? "");
          }
        }
      } catch (e) {
        if (alive) setStaffError(e instanceof Error ? e.message : String(e));
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const saveMyProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullName = myFullName.trim();
    const shortName = myShortName.trim();
    if (!fullName && !shortName) {
      toast.error(t("Saisissez votre nom.", "كتب السمية ديالك."));
      return;
    }
    setSavingProfile(true);
    try {
      try {
        localStorage.setItem(
          PROFILE_STORAGE_KEY,
          JSON.stringify({ fullName, shortName })
        );
      } catch {
        // ignore storage errors
      }
      if (myId) {
        const supabase = createClient();
        const { error } = await supabase
          .from("profiles")
          .update({
            full_name: fullName || null,
            short_name: shortName || null,
          })
          .eq("id", myId);
        if (error) throw error;
        setStaff((prev) =>
          prev
            ? prev.map((row) =>
                row.id === myId
                  ? { ...row, full_name: fullName || null, short_name: shortName || null }
                  : row
              )
            : prev
        );
      }
      window.dispatchEvent(new Event("benalla:profile-updated"));
      toast.success(t("Nom mis à jour.", "السمية تبدّلات ف الهيدر."));
    } catch (err) {
      window.dispatchEvent(new Event("benalla:profile-updated"));
      toast.error(
        err instanceof Error
          ? err.message
          : t("Erreur lors de la sauvegarde.", "وقع شي مشكل ف الحفظ.")
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const roleLabel = (role: string | null) =>
    ({
      owner: t("Propriétaire", "مول المحل"),
      manager: t("Responsable", "مسؤول"),
      cashier: t("Caissier", "كايسي"),
      technician: t("Technicien", "تكنيسيان"),
    })[role ?? ""] ?? role ?? "—";

  const onReset = () => {
    reset();
    toast.success(
      t("Réglages remis par défaut.", "الإعدادات رجعات للعادية.")
    );
  };

  if (!loaded) {
    return (
      <div className="h-64 animate-pulse rounded-2xl border border-[#E8EEF5] bg-white" />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111B35] sm:text-3xl">
            {t("Réglages", "الإعدادات")}
          </h1>
          <p className="mt-1.5 max-w-2xl text-base leading-relaxed text-slate-600">
            {t(
              "Les informations de votre magasin, ce qui s'imprime sur le ticket, et qui a accès au système. Tout s'enregistre dès que vous tapez.",
              "المعلومات ديال المحل ديالك، شنو كيتطبع ف التشيكي، وشكون عندو الحق يدخل للسيستم. كلشي كيتسجّل بوحدو ملي كتكتب — ما كاينش شي بوطون ديال الحفظ."
            )}
          </p>
        </div>

        <Button
          variant="outline"
          onClick={onReset}
          className="h-11 shrink-0 gap-2 rounded-xl text-sm font-semibold"
        >
          <RotateCcw className="h-4 w-4" />
          {t("Remettre par défaut", "رجّع العادي")}
        </Button>
      </div>

      {/* ========== المحل ========== */}
      <Section
        id="shop"
        icon={Building2}
        title={t("Votre magasin", "المحل ديالك")}
        explain={t(
          "Le nom et les coordonnées qui apparaissent sur les tickets et les factures.",
          "السمية والكونطاكت اللي كيبانو ف التشيكيات وف الفاتورات. بدّلهم هنا ويتبدّلو ف كل بلاصة."
        )}
      >
        <Grid>
          <Field
            label={t("Raison sociale", "السمية القانونية")}
            hint={t(
              "Le nom officiel inscrit au registre du commerce.",
              "السمية الرسمية اللي مسجلة ف السجل التجاري — هادي اللي كتمشي ف الفاتورة."
            )}
            value={settings.legalName}
            onChange={set("legalName")}
          />
          <Field
            label={t("Nom d'enseigne", "السمية ديال المحل")}
            hint={t(
              "Le nom que connaissent vos clients.",
              "السمية اللي كيعرفوها الكليان ديالك."
            )}
            value={settings.tradeName}
            onChange={set("tradeName")}
          />
          <Field
            label={t("Activité", "الخدمة")}
            hint={t(
              "S'imprime sous le logo du ticket.",
              "كتطبع تحت اللوغو ف التشيكي."
            )}
            value={settings.activity}
            onChange={set("activity")}
            wide
          />
          <Field
            label={t("Adresse", "العنوان")}
            value={settings.address}
            onChange={set("address")}
          />
          <Field
            label={t("Ville", "المدينة")}
            value={settings.city}
            onChange={set("city")}
          />
          <Field
            label={t("Téléphone", "التيليفون")}
            value={settings.phone}
            onChange={set("phone")}
            numeric
          />
          <Field
            label={t("E-mail", "الإيميل")}
            value={settings.email}
            onChange={set("email")}
            numeric
            type="email"
          />
          <Field
            label={t("Site web", "الموقع")}
            value={settings.website}
            onChange={set("website")}
            numeric
            wide
          />
        </Grid>
      </Section>

      {/* ========== التشيكي ========== */}
      <Section
        id="receipt"
        icon={Printer}
        title={t("Le ticket", "التشيكي")}
        explain={t(
          "Ce que le client emporte. L'aperçu à droite se met à jour pendant que vous tapez.",
          "هادا هو اللي كياخد معاه الكليان. المعاينة اللي حدا كتتبدّل معاك ملي كتكتب."
        )}
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-5">
            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-slate-800">
                {t("Largeur du papier", "العرض ديال الورقة")}
              </span>
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
                {(["58mm", "80mm"] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => update({ receiptWidth: w })}
                    className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                      settings.receiptWidth === w
                        ? "bg-[#155DFC] text-white"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
              <p className="text-xs leading-relaxed text-slate-500">
                {t(
                  "58 mm : petite imprimante de comptoir. 80 mm : imprimante de caisse standard.",
                  "58 مم: الطابعة الصغيرة ديال الكونطوار. 80 مم: الطابعة العادية ديال الكيس. إلا ما عرفتيش، قيس الورقة بالمسطرة."
                )}
              </p>
            </div>

            <Toggle
              label={t("Imprimer le logo", "طبع اللوغو")}
              hint={t(
                "Le logo Ben Alla Info en haut du ticket.",
                "اللوغو ديال Ben Alla Info ف الفوق ديال التشيكي."
              )}
              checked={settings.receiptShowLogo}
              onChange={(v) => update({ receiptShowLogo: v })}
            />

            <Toggle
              label={t("Imprimer ICE / IF / RC", "طبع ICE / IF / RC")}
              hint={t(
                "Obligatoire si le client demande une facture.",
                "إجباري إلا طلب منك الكليان فاتورة."
              )}
              checked={settings.receiptShowLegalIds}
              onChange={(v) => update({ receiptShowLegalIds: v })}
            />

            <Field
              label={t("Mot de la fin", "الكلمة ديال اللخر")}
              hint={t(
                "La dernière ligne, sous le total.",
                "آخر سطر، تحت المجموع."
              )}
              value={settings.receiptFooter}
              onChange={set("receiptFooter")}
            />
          </div>

          <ReceiptPreview settings={settings} />
        </div>
      </Section>

      {/* ========== الفلوس والضريبة ========== */}
      <Section
        id="money"
        icon={Wallet}
        title={t("Argent et TVA", "الفلوس والضريبة")}
        explain={t(
          "Les valeurs proposées par défaut quand vous ajoutez un article.",
          "القيم اللي كتجي معمّرة بوحدها ملي كتزيد شي سلعة. تقدر تبدّلها ف كل سلعة على حدة."
        )}
      >
        <Grid>
          <Field
            label={t("Taux de TVA par défaut (%)", "الضريبة العادية (%)")}
            hint={t(
              "20 % au Maroc pour l'informatique et la téléphonie.",
              "20 % ف المغرب على البيسيات والتيليفونات."
            )}
            value={settings.defaultVatRate}
            onChange={setNumber("defaultVatRate")}
            numeric
            type="number"
          />
          <Field
            label={t("Symbole monétaire", "رمز العملة")}
            value={settings.currencySymbol}
            onChange={set("currencySymbol")}
            numeric
          />
          <Field
            label={t("Seuil d'alerte par défaut", "حد التنبيه العادي")}
            hint={t(
              "En dessous de ce nombre, l'article passe en alerte de réapprovisionnement.",
              "ملي تنقص السلعة على هاد الرقم، كتبان ليك ف التنبيهات باش تكومندي قبل ما تسالي."
            )}
            value={settings.defaultAlertThreshold}
            onChange={setNumber("defaultAlertThreshold")}
            numeric
            type="number"
            wide
          />
        </Grid>
      </Section>

      {/* ========== الخدامة ========== */}
      <Section
        id="staff"
        icon={Users}
        title={t("Qui peut entrer", "شكون كيقدر يدخل")}
        explain={t(
          "Les comptes autorisés à ouvrir le système. Chacun entre avec son e-mail et son mot de passe.",
          "الكونطات اللي عندهم الحق يحلو السيستم. كل واحد كيدخل بالإيميل والباسوورد ديالو — ما تشاركش كونط واحد بيناتكم، حيت ساعتها ما تعرفش شكون دار شنو."
        )}
      >
        {me && (
          <div className="space-y-4 rounded-xl bg-blue-50/70 p-4 text-sm text-blue-950">
            <p>
              {t("Vous êtes connecté en tant que ", "نتا داخل بـ ")}
              <span dir="ltr" className="font-semibold">
                {me}
              </span>
            </p>
            <form onSubmit={saveMyProfile} className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
              <Field
                label={t("Votre nom (affiché en haut)", "السمية ديالك (كتبان ف الهيدر)")}
                value={myFullName}
                onChange={setMyFullName}
                placeholder={t("Ex: Hamza Ben Alla", "مثلا: Hamza Ben Alla")}
              />
              <Field
                label={t("Nom sur le ticket", "السمية ف التشيكي")}
                value={myShortName}
                onChange={setMyShortName}
                placeholder={t("Ex: Hamza", "مثلا: Hamza")}
              />
              <Button
                type="submit"
                disabled={savingProfile}
                className="h-11 rounded-xl bg-[#155DFC] text-white hover:bg-[#1249CC]"
              >
                {savingProfile
                  ? t("Enregistrement...", "كيتسجّل...")
                  : t("Enregistrer mon nom", "حفظ السمية")}
              </Button>
            </form>
          </div>
        )}

        {staffError ? (
          <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900">
            {t(
              "Impossible de lire la liste des comptes : ",
              "ما قدرناش نقراو ليستة الكونطات: "
            )}
            <span dir="ltr">{staffError}</span>
          </p>
        ) : staff === null ? (
          <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
        ) : staff.length === 0 ? (
          <p className="py-4 text-sm text-slate-500">
            {t("Aucun compte.", "ما كاين حتى كونط.")}
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {staff.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p dir="auto" className="truncate font-medium text-slate-800">
                    {p.full_name || p.short_name || "—"}
                  </p>
                  {p.short_name && p.full_name && (
                    <p className="text-xs text-slate-500">
                      {t("Sur le ticket : ", "ف التشيكي: ")}
                      <span dir="auto">{p.short_name}</span>
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    {roleLabel(p.role)}
                  </span>
                  {p.is_active === false && (
                    <span className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
                      {t("Désactivé", "موقّف")}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="border-t border-slate-100 pt-4">
          <p className="mb-3 text-sm leading-relaxed text-slate-600">
            {t(
              "Pour ajouter un caissier ou un technicien, créez-lui un compte depuis le tableau de bord Supabase. L'ajout depuis cette page arrive avec la suite.",
              "باش تزيد شي كايسي ولا تكنيسيان، صاوب ليه كونط من الداشبورد ديال Supabase. الزيادة من هنا غادي تجي ف المرحلة الجاية."
            )}
          </p>

          <form action="/auth/signout" method="post">
            <Button
              type="submit"
              variant="outline"
              className="h-11 gap-2 rounded-xl border-rose-200 text-sm font-semibold text-rose-700 hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4 rtl:-scale-x-100" />
              {t("Se déconnecter", "خرج من السيستم")}
            </Button>
          </form>
        </div>
      </Section>
    </div>
  );
}
