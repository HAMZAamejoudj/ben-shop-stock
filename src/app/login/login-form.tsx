"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * الباسوورد ما كيدوزش من السيرفر ديالنا: Supabase كيستقبلو نيشان من
 * البراوزر عبر HTTPS، وكيرجّع كوكي. حنا ما كنشوفوهش وما كنسجّلوهش.
 */
export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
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
      // Supabase كيرجّع نفس الرسالة إلا الإيميل غالط ولا الباسوورد غالط،
      // وهادشي مقصود: ما نخلّيوش شي واحد يعرف واش الإيميل مسجّل.
      setError(
        error.message === "Invalid login credentials"
          ? "الإيميل ولا الباسوورد ماشي صحاح."
          : "ما قدرناش ندخّلوك دابا. عاود جرّب من بعد شوية."
      );
      setBusy(false);
      return;
    }

    // refresh باش proxy.ts يعاود يقرا الكوكي الجديد
    router.replace(params.get("next") || "/");
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="w-full max-w-sm space-y-6">
      <div className="space-y-2 text-center">
        <Image
          src="/images/logo-benalla.png"
          alt="Ben Alla Info"
          width={200}
          height={54}
          priority
          className="mx-auto h-12 w-auto"
        />
        <h1 className="pt-4 text-2xl font-bold text-[#111B35]">
          مرحبا بيك ف المحل
        </h1>
        <p className="text-base text-slate-600">
          دخّل الإيميل والباسوورد ديالك باش تبدا الخدمة.
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">الإيميل</Label>
          <Input
            id="email"
            type="email"
            dir="ltr"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nom@benallainfo.ma"
            className="h-12 text-start"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">الباسوورد</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              dir="ltr"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 pe-11 text-start"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "خبّي الباسوورد" : "وري الباسوورد"}
              className="absolute end-0 top-0 flex h-12 w-11 items-center justify-center text-slate-400 hover:text-slate-600"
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
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {error}
        </p>
      )}

      <Button
        type="submit"
        disabled={busy}
        className="h-12 w-full gap-2 rounded-xl bg-[#155DFC] text-base font-semibold text-white hover:bg-[#1150DC]"
      >
        {busy ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            كنتحقّقو…
          </>
        ) : (
          <>
            <LogIn className="h-4 w-4 rtl:-scale-x-100" />
            دخول
          </>
        )}
      </Button>

      <p className="text-center text-sm text-slate-500">
        نسيتي الباسوورد؟ عيّط لمول المحل باش يبدّلو ليك.
      </p>
    </form>
  );
}
