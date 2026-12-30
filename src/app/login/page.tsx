import { Suspense } from "react";
import type { Metadata } from "next";
import { ShieldCheck, Smartphone, Wrench } from "lucide-react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "دخول | Ben Alla Info",
  description: "دخل للسيستم ديال تسيير المحل.",
};

export default function LoginPage() {
  return (
    <div dir="rtl" className="flex min-h-screen flex-1">
      {/* الفورم */}
      <div className="flex flex-1 items-center justify-center px-6 py-12">
        {/* useSearchParams كيقرا الريكويست، فخاصو Suspense */}
        <Suspense fallback={<div className="h-96 w-full max-w-sm" />}>
          <LoginForm />
        </Suspense>
      </div>

      {/* اللوحة ديال الجنب — كتبان غير ف الإيكران الكبير */}
      <div className="hidden w-[46%] flex-col justify-center gap-8 bg-[#111B35] px-14 text-white lg:flex">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-300">
            Ben Alla Info
          </p>
          <h2 className="mt-3 text-3xl font-bold leading-snug">
            المحل ديالك كامل ف بلاصة وحدة
          </h2>
        </div>

        <ul className="space-y-5">
          <Feature
            icon={<Smartphone className="h-5 w-5" />}
            title="الكيس والستوك"
            body="ملي كتبيع شي حاجة كتنقص من الستوك وحدها، وكيتقيّد شكون باعها وإمتا."
          />
          <Feature
            icon={<Wrench className="h-5 w-5" />}
            title="الريباراسيون"
            body="كل جهاز عندو دوسي بتصاورو وتشيكي بكود بار كتسكانيه ملي يرجع الكليان."
          />
          <Feature
            icon={<ShieldCheck className="h-5 w-5" />}
            title="الداطا محفوظة"
            body="كلشي كيتسجّل ف السحابة. حتى إلا طفا الجهاز، ما كيضيع والو."
          />
        </ul>
      </div>
    </div>
  );
}

function Feature({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <li className="flex gap-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-blue-300">
        {icon}
      </span>
      <span>
        <span className="block font-semibold">{title}</span>
        <span className="mt-0.5 block text-sm leading-relaxed text-slate-300">
          {body}
        </span>
      </span>
    </li>
  );
}
