"use client";

import * as React from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { usePwaStore } from "./pwa-register";

interface SidebarInstallCardProps {
  collapsed?: boolean;
}

function subscribeStandalone(cb: () => void) {
  const mql = window.matchMedia("(display-mode: standalone)");
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}

function getStandaloneSnapshot() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function SidebarInstallCard({ collapsed = false }: SidebarInstallCardProps) {
  const { t, isDarija } = useLocale();
  const deferredPrompt = usePwaStore((s) => s.deferredPrompt);
  const installApp = usePwaStore((s) => s.installApp);
  const isStandalone = React.useSyncExternalStore(
    subscribeStandalone,
    getStandaloneSnapshot,
    () => false
  );

  if (isStandalone) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await installApp();
      return;
    }

    const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    toast.info(
      isIos
        ? t(
            "Appuyez sur Partager puis « Sur l'écran d'accueil » pour installer Ben Alla Info.",
            "كليكي على زر المشاركة ومن بعد « إضافة إلى الشاشة الرئيسية » باش تيليشارجي التطبيق."
          )
        : t(
            "Ouvrez le menu du navigateur (⋮) puis cliquez sur « Installer Ben Alla Info ».",
            "حل المينو ديال البراوزر (⋮) وكليكي على « Installer Ben Alla Info »."
          )
    );
  };

  if (collapsed) {
    return (
      <div className="px-2 pb-2 shrink-0 flex justify-center">
        <button
          type="button"
          onClick={() => void handleInstallClick()}
          title={t("Installer l'application Ben Alla Info", "تيليشارجي تطبيق Ben Alla Info")}
          aria-label={t("Installer l'application Ben Alla Info", "تيليشارجي تطبيق Ben Alla Info")}
          className="h-9 w-9 rounded-xl border border-[#1E4486] bg-[#0B2046] text-blue-300 hover:bg-[#155DFC] hover:text-white flex items-center justify-center transition-colors shadow-xs cursor-pointer"
        >
          <Download className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div dir={isDarija ? "rtl" : "ltr"} className="px-3 pb-2.5 shrink-0">
      <div className="relative overflow-hidden rounded-2xl border border-[#1C3D7A] bg-gradient-to-br from-[#0D234D] via-[#0A1D42] to-[#0E2B5E] p-3 shadow-sm">
        {/* Subtle pixel/dot pattern matching reference */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(rgba(96, 165, 250, 0.75) 1px, transparent 1px)",
            backgroundSize: "10px 10px",
          }}
        />

        <div className="relative space-y-2.5">
          <div className="flex items-start gap-2.5">
            <div className="h-9 w-9 shrink-0 rounded-xl border border-[#254E96] bg-[#081A3B] p-1 flex items-center justify-center shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/icons/icon-192.png"
                alt="Ben Alla Info"
                className="h-full w-full rounded-lg object-contain"
              />
            </div>

            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-bold text-white leading-snug">
                {t("Installer l'application Ben Alla Info", "تيليشارجي تطبيق Ben Alla Info")}
              </p>
              <p className="text-[11px] text-slate-300/85 leading-snug">
                {t(
                  "Accédez plus rapidement à Ben Alla Info depuis votre bureau.",
                  "فتح المحل دغيا من البيرو ديالك ولا من التليفون."
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleInstallClick()}
            className={cn(
              "group w-full flex items-center justify-center gap-2 rounded-xl border border-[#2B59A8] bg-white/95 hover:bg-white py-2 px-3 text-xs font-bold shadow-xs transition-all duration-200 hover:shadow-md cursor-pointer"
            )}
          >
            <Download className="h-3.5 w-3.5 text-[#155DFC] transition-transform duration-200 group-hover:translate-y-0.5" />
            <span className="bg-gradient-to-r from-[#081A3B] via-[#155DFC] to-[#10B981] bg-clip-text text-transparent">
              {t("Installer l'application", "تيليشارجي التطبيق")}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
