"use client";

import { Check, X } from "lucide-react";
import { type RepairStatus } from "@/types/repairs";
import { STATUS_PRESENTATION, getStatusLabel } from "@/lib/repair-display";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** The happy path, in the order the shop walks it. */
const FLOW: RepairStatus[] = [
  "received",
  "diagnosis",
  "pending_quote",
  "waiting_parts",
  "in_progress",
  "ready",
  "delivered",
];

/**
 * Where this repair stands, as a row of steps.
 *
 * Someone who never read the status list should still see at a glance how
 * far the device has got and what is left.
 */
export function RepairProgressSteps({ status }: { status: RepairStatus }) {
  const { t, locale } = useLocale();

  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3.5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-200 text-rose-800">
          <X className="h-5 w-5" />
        </span>
        <div>
          <p className="text-base font-bold text-rose-900">
            {t("Dossier annulé", "الدوسي تلغا")}
          </p>
          <p className="text-sm text-rose-700">
            {t(
              "Aucune intervention n'est prévue sur cet appareil.",
              "ما كاينة حتى خدمة على هاد الجهاز."
            )}
          </p>
        </div>
      </div>
    );
  }

  const currentIndex = FLOW.indexOf(status);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
      <ol className="flex items-start gap-1 overflow-x-auto pb-1">
        {FLOW.map((step, index) => {
          const done = index < currentIndex;
          const current = index === currentIndex;
          const presentation = STATUS_PRESENTATION[step];
          const Icon = presentation.icon;

          return (
            <li
              key={step}
              className="flex min-w-[76px] flex-1 flex-col items-center gap-1.5 text-center sm:min-w-[92px]"
            >
              {/* Connector + bubble */}
              <div className="flex w-full items-center">
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-1 flex-1 rounded-full",
                    index === 0
                      ? "bg-transparent"
                      : done || current
                        ? "bg-[#155DFC]"
                        : "bg-slate-200"
                  )}
                />
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                    done && "border-[#155DFC] bg-[#155DFC] text-white",
                    current && "border-[#155DFC] bg-white text-[#155DFC] ring-4 ring-blue-100",
                    !done && !current && "border-slate-200 bg-slate-50 text-slate-400"
                  )}
                >
                  {done ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-1 flex-1 rounded-full",
                    index === FLOW.length - 1
                      ? "bg-transparent"
                      : done
                        ? "bg-[#155DFC]"
                        : "bg-slate-200"
                  )}
                />
              </div>

              <span
                className={cn(
                  "text-xs leading-tight",
                  current ? "font-bold text-[#155DFC]" : done ? "font-medium text-slate-700" : "text-slate-400"
                )}
              >
                {getStatusLabel(step, locale)}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
