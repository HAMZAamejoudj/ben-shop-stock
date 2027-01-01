import { Suspense } from "react";
import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { LoginForm } from "./login-form";
import { SHOP } from "@/lib/shop";

export const metadata: Metadata = {
  title: `Connexion | ${SHOP.name}`,
  description: `Accédez au système de gestion commerciale et SAV de ${SHOP.name}.`,
};

export default function LoginPage() {
  return (
    <div dir="ltr" className="flex min-h-screen flex-1 bg-[#F6F8FC]">
      {/* Left Showcase Panel (Desktop) */}
      <div className="relative hidden w-[50%] overflow-hidden bg-[#06132B] px-10 py-9 text-white lg:flex lg:flex-col lg:justify-between">
        {/* Background repair workshop image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/login-hero.jpg"
          alt={`Atelier de réparation informatique et smartphone ${SHOP.name}`}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Subtle edge-only gradient so the center of the photo stays clear */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#06132B]/70 via-transparent to-[#06132B]/85"
        />

        {/* Top Brand Header */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <BrandLogo width={175} variant="plate" priority />
        </div>

        {/* Bottom Caption Strip */}
        <div className="relative z-10 space-y-3">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-[#06132B]/70 px-3 py-1 text-xs font-semibold text-blue-200 backdrop-blur-md">
              <CheckCircle2 className="h-3.5 w-3.5 text-blue-300" />
              Gestion Retail & Atelier SAV
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-white drop-shadow-sm">
              المحل ديالك كامل ف بلاصة وحدة
            </h2>
          </div>

          <div className="flex items-center justify-between border-t border-white/15 pt-4 text-xs text-blue-100/85">
            <span>{SHOP.domain || SHOP.name}</span>
            <div className="flex items-center gap-3">
              <span>POS Rapide</span>
              <span>•</span>
              <span>Stock</span>
              <span>•</span>
              <span>Suivi SAV</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Login Card */}
      <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md rounded-3xl border border-slate-200/80 bg-white p-7 sm:p-9 shadow-xl shadow-slate-200/50">
          <Suspense fallback={<div className="h-96 w-full" />}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
