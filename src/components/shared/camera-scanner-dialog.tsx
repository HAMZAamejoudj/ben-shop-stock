"use client";

import * as React from "react";
import { Camera, CameraOff, Loader2, ShieldAlert, Keyboard } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCameraScanner } from "@/hooks/use-camera-scanner";
import { cn } from "@/lib/utils";

interface CameraScannerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called with each code read. Return false to keep scanning. */
  onScan: (code: string) => boolean | void;
  title?: string;
  description?: string;
}

/**
 * Point the camera at a barcode.
 *
 * Shared by the till, the stockroom and the product form, so there is one
 * place that knows how to ask for the camera and what to say when the
 * answer is no.
 */
export function CameraScannerDialog({
  open,
  onOpenChange,
  onScan,
  title = "Scanner un code-barres",
  description = "Placez le code-barres du carton bien à plat dans le cadre.",
}: CameraScannerDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-[#155DFC]" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {/* Remounted per opening, so the camera starts and stops cleanly. */}
        {open && <ScannerBody onScan={onScan} onClose={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}

function ScannerBody({
  onScan,
  onClose,
}: {
  onScan: (code: string) => boolean | void;
  onClose: () => void;
}) {
  const [lastCode, setLastCode] = React.useState("");
  const [manual, setManual] = React.useState("");
  const [showManual, setShowManual] = React.useState(false);

  const handle = React.useCallback(
    (code: string) => {
      setLastCode(code);
      // Treat an explicit false as "not the right code, keep looking".
      const handled = onScan(code);
      if (handled !== false) onClose();
    },
    [onScan, onClose]
  );

  const { videoRef, status, errorMessage, resume } = useCameraScanner({
    active: !showManual,
    onResult: handle,
  });

  // When the caller rejects a code, start looking again after a beat.
  React.useEffect(() => {
    if (!lastCode) return;
    const timer = setTimeout(resume, 1200);
    return () => clearTimeout(timer);
  }, [lastCode, resume]);

  const cannotUseCamera =
    status === "denied" || status === "unsupported" || status === "error";

  return (
    <div className="space-y-4">
      {!showManual && (
        <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl bg-slate-900">
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            muted
            playsInline
          />

          {/* Aiming frame */}
          {status === "scanning" && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="relative h-44 w-[90%] rounded-xl border-2 border-white/85 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]">
                <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-rose-500/80" />
              </div>
            </div>
          )}

          {status === "starting" && (
            <Overlay>
              <Loader2 className="h-7 w-7 animate-spin" />
              <p className="text-base font-semibold">Ouverture de la caméra…</p>
            </Overlay>
          )}

          {status === "denied" && (
            <Overlay>
              <ShieldAlert className="h-7 w-7 text-amber-400" />
              <p className="text-base font-semibold">Caméra refusée</p>
              <p className="max-w-xs text-sm text-white/80">
                Autorisez la caméra pour ce site dans les réglages du navigateur,
                puis rouvrez le scanner.
              </p>
            </Overlay>
          )}

          {(status === "unsupported" || status === "error") && (
            <Overlay>
              <CameraOff className="h-7 w-7 text-white/70" />
              <p className="text-base font-semibold">Caméra indisponible</p>
              <p className="max-w-xs text-sm text-white/80">
                {errorMessage ||
                  "Ce navigateur ne donne pas accès à la caméra. Saisissez le code à la main."}
              </p>
            </Overlay>
          )}
        </div>
      )}

      {lastCode && (
        <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700">
          Dernier code lu :{" "}
          <span className="font-mono font-bold text-[#111B35]">{lastCode}</span>
        </p>
      )}

      {showManual ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (manual.trim()) handle(manual.trim());
          }}
          className="space-y-3"
        >
          <Input
            value={manual}
            onChange={(e) => setManual(e.target.value)}
            placeholder="Tapez ou scannez le code avec la douchette USB"
            className="h-12 font-mono"
            autoFocus
          />
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-11 flex-1 gap-2 rounded-xl"
              onClick={() => setShowManual(false)}
            >
              <Camera className="h-4 w-4" />
              Revenir à la caméra
            </Button>
            <Button
              type="submit"
              className="h-11 flex-1 rounded-xl bg-[#155DFC] text-white hover:bg-[#1150DC]"
            >
              Valider le code
            </Button>
          </div>
        </form>
      ) : (
        <Button
          type="button"
          variant="outline"
          className={cn(
            "h-11 w-full gap-2 rounded-xl text-sm font-semibold",
            cannotUseCamera && "border-[#155DFC] text-[#155DFC]"
          )}
          onClick={() => setShowManual(true)}
        >
          <Keyboard className="h-4 w-4" />
          Saisir le code à la main
        </Button>
      )}
    </div>
  );
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-900/90 p-6 text-center text-white">
      {children}
    </div>
  );
}
