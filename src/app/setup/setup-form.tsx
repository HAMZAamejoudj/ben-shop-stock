"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SHOP } from "@/lib/shop";

export function SetupForm() {
  const router = useRouter();

  const [fullName, setFullName] = React.useState("");
  const [shortName, setShortName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [show, setShow] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const tooShort = password.length > 0 && password.length < 8;
  const mismatch = confirm.length > 0 && confirm !== password;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("الباسوورد خاصو يكون 8 حروف ولا كثر.");
      return;
    }
    if (password !== confirm) {
      setError("الباسوورد ماشي بحال بحال ف الخانتين.");
      return;
    }

    setBusy(true);
    const res = await fetch("/api/setup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: email.trim(), password, fullName, shortName }),
    });
    const body = await res.json().catch(() => ({}));

    if (!res.ok) {
      setError(body.error ?? "ما قدرناش نصاوبو الكونط.");
      setBusy(false);
      return;
    }

    // الكونط تصاوب — كندخّلوه نيشان بلا ما يعاود يكتب
    const { error } = await createClient().auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      router.replace("/login");
      return;
    }
    router.replace("/");
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="w-full max-w-md space-y-6">
      <div className="space-y-2 text-center">
        <Image
          src={SHOP.logo}
          alt={SHOP.name}
          width={200}
          height={54}
          priority
          className={SHOP.custom ? "mx-auto h-32 w-32 rounded-full" : "mx-auto h-12 w-auto"}
        />
        <h1 className="pt-4 text-2xl font-bold text-[#111B35]">
          صاوب الكونط ديالك
        </h1>
        <p className="text-base leading-relaxed text-slate-600">
          هادي أول مرة. صاوب الكونط ديال مول المحل — هو اللي كيشوف كلشي
          وكيزيد الخدامة من بعد.
        </p>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="full-name">
              السمية الكاملة <span className="text-rose-600">*</span>
            </Label>
            <Input
              id="full-name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="مثلا: حمزة بن علا"
              className="h-12"
              autoFocus
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="short-name">السمية ف التشيكي</Label>
            <Input
              id="short-name"
              value={shortName}
              onChange={(e) => setShortName(e.target.value)}
              placeholder="مثلا: Hamza B."
              className="h-12"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="setup-email">
            الإيميل <span className="text-rose-600">*</span>
          </Label>
          <Input
            id="setup-email"
            type="email"
            dir="ltr"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={`nom@${SHOP.domain || "exemple.ma"}`}
            className="h-12 text-start"
          />
          <p className="text-sm text-slate-500">
            بهادا غادي تدخل كل مرة. خاصو يكون إيميل كتوصل ليه.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="setup-password">
            الباسوورد <span className="text-rose-600">*</span>
          </Label>
          <div className="relative">
            <Input
              id="setup-password"
              type={show ? "text" : "password"}
              dir="ltr"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 pe-11 text-start"
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? "خبّي الباسوورد" : "وري الباسوورد"}
              className="absolute end-0 top-0 flex h-12 w-11 items-center justify-center text-slate-400 hover:text-slate-600"
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <p className={tooShort ? "text-sm text-rose-600" : "text-sm text-slate-500"}>
            8 حروف على الأقل. ما تكتبوش ف شي ورقة حدا الكيس.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="setup-confirm">
            عاود الباسوورد <span className="text-rose-600">*</span>
          </Label>
          <Input
            id="setup-confirm"
            type={show ? "text" : "password"}
            dir="ltr"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="h-12 text-start"
          />
          {mismatch && (
            <p className="text-sm text-rose-600">ماشي بحال بحال.</p>
          )}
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
            كنصاوبو الكونط…
          </>
        ) : (
          <>
            <ShieldCheck className="h-4 w-4" />
            صاوب الكونط وادخل
          </>
        )}
      </Button>
    </form>
  );
}
