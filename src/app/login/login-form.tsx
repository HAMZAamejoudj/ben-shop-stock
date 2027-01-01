"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { Eye, EyeOff, Loader2, LogIn, Mail, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { SHOP } from "@/lib/shop";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { locale, setLocale, t } = useLocale();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState<string | null>(
    // DataBoot كيصيفطنا هنا ملي يلقى سيسيون بلا دوسي ف الخدامة
    params.get("reason") === "no-profile"
      ? t(
          "Votre compte n'a plus accès à ce magasin. Demandez au propriétaire de vous réactiver.",
          "الكونط ديالك ما بقاش عندو الحق ف هاد المحل. قول لمول المحل يعاود يفعّلو ليك."
        )
      : null
  );
  const [busy, setBusy] = React.useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setBusy(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setError(
        error.message === "Invalid login credentials"
          ? t(
              "Email ou mot de passe incorrect.",
              "الإيميل ولا الباسوورد ماشي صحاح."
            )
          : t(
              "Connexion impossible pour le moment. Réessayez.",
              "ما قدرناش ندخّلوك دابا. عاود جرّب من بعد شوية."
            )
      );
      setBusy(false);
      return;
    }

    router.replace(params.get("next") || "/");
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="w-full space-y-5">
      {/* Language Switcher Pill */}
      <div className="flex justify-end">
        <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => setLocale("fr")}
            className={cn(
              "rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer",
              locale === "fr"
                ? "bg-white text-[#155DFC] shadow-xs"
                : "text-slate-500 hover:text-slate-800"
            )}
          >
            FR
          </button>
          <button
            type="button"
            onClick={() => setLocale("darija")}
            className={cn(
              "rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer",
              locale === "darija"
                ? "bg-white text-[#155DFC] shadow-xs"
                : "text-slate-500 hover:text-slate-800"
            )}
          >
            الدارجة
          </button>
        </div>
      </div>

      {/* Logo & Heading */}
      <div className="space-y-2 text-center">
        <Image
          src={SHOP.logo}
          alt={SHOP.name}
          width={190}
          height={21}
          priority
          className={SHOP.custom ? "mx-auto h-32 w-32 rounded-full object-contain" : "mx-auto h-auto w-48 object-contain"}
        />
        <h1 className="pt-3 text-2xl font-extrabold tracking-tight text-[#111B35]">
          {t("Bienvenue au magasin", "مرحبا بيك ف المحل")}
        </h1>
        <p className="text-sm text-slate-500">
          {t(
            "Connectez-vous pour accéder à votre espace de gestion.",
            "دخّل الإيميل والباسوورد ديالك باش تبدا الخدمة."
          )}
        </p>
      </div>

      {/* Inputs */}
      <div className="space-y-4 pt-1">
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-xs font-semibold text-slate-700">
            {t("Adresse email", "الإيميل")}
          </Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="email"
              type="email"
              dir="ltr"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={`nom@${SHOP.domain || "exemple.ma"}`}
              className="h-11 rounded-xl pl-10 text-sm"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-xs font-semibold text-slate-700">
            {t("Mot de passe", "الباسوورد")}
          </Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              dir="ltr"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 rounded-xl pl-10 pr-11 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={
                showPassword
                  ? t("Masquer le mot de passe", "خبّي الباسوورد")
                  : t("Afficher le mot de passe", "وري الباسوورد")
              }
              className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          {error}
        </p>
      )}

      <Button
        type="submit"
        disabled={busy}
        className="h-11 w-full gap-2 rounded-xl bg-[#155DFC] text-sm font-semibold text-white shadow-sm hover:bg-[#1150DC] cursor-pointer"
      >
        {busy ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {t("Connexion...", "كنتحقّقو…")}
          </>
        ) : (
          <>
            <LogIn className="h-4 w-4" />
            {t("Se connecter", "دخول")}
          </>
        )}
      </Button>

      <p className="text-center text-xs text-slate-500">
        {t(
          "Mot de passe oublié ? Contactez l'administrateur du magasin.",
          "نسيتي الباسوورد؟ عيّط لمول المحل باش يبدّلو ليك."
        )}
      </p>
    </form>
  );
}
