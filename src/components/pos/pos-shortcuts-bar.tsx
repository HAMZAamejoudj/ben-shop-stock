"use client";

import { ScanLine } from "lucide-react";

export function PosShortcutsBar() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-600">
        {/* Left advice */}
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600">
            <ScanLine className="h-3.5 w-3.5" />
          </span>
          <span className="text-[11px]">
            <strong className="text-slate-800">نصيحة:</strong> حط الكورسور ف الخانة (F4) ولا سكاني نيشان بالدوشيت ديال USB.
          </span>
        </div>

        {/* Right shortcuts */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
          <div className="flex items-center gap-1">
            <kbd className="rounded bg-slate-100 border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
              F3
            </kbd>
            <span>قلّب</span>
          </div>

          <div className="flex items-center gap-1">
            <kbd className="rounded bg-blue-100 border border-blue-200 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-blue-800">
              F4
            </kbd>
            <span>سكاني</span>
          </div>

          <div className="flex items-center gap-1">
            <kbd className="rounded bg-slate-100 border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
              F7
            </kbd>
            <span>التشيكي</span>
          </div>

          <div className="flex items-center gap-1">
            <kbd className="rounded bg-slate-100 border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
              F12
            </kbd>
            <span>سالي</span>
          </div>
        </div>
      </div>
    </div>
  );
}
