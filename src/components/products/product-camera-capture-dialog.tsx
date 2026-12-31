"use client";

import * as React from "react";
import { Camera, RefreshCw, Check, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n";

interface ProductCameraCaptureDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCapture: (photo: Blob) => void;
}

export function ProductCameraCaptureDialog({
  open,
  onOpenChange,
  onCapture,
}: ProductCameraCaptureDialogProps) {
  const { t } = useLocale();
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);

  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [snapped, setSnapped] = React.useState<Blob | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const stopCamera = React.useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = React.useCallback(async () => {
    setError(null);
    setPreviewUrl(null);
    stopCamera();

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError(
        t(
          "La caméra n'est pas disponible sur ce navigateur.",
          "الكاميرا ما خداماش ف هاد المتصفح."
        )
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setError(
        t(
          "Impossible d'accéder à la caméra. Vérifiez les permissions.",
          "ما قدرناش نحلو الكاميرا. تأكد من الإذن ديال المتصفح."
        )
      );
    }
  }, [stopCamera, t]);

  React.useEffect(() => {
    if (open) {
      startCamera();
    } else {
      stopCamera();
      setPreviewUrl((old) => {
        if (old) URL.revokeObjectURL(old);
        return null;
      });
      setSnapped(null);
    }
    return () => stopCamera();
  }, [open, startCamera, stopCamera]);

  const handleSnap = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    // Blob ماشي data URL: اللي كيخرج من هنا كيتضغط وكيطلع
    // للستوراج. base64 كان كيدخل التصويرة كاملة للباز.
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        setSnapped(blob);
        setPreviewUrl(URL.createObjectURL(blob));
        stopCamera();
      },
      "image/jpeg",
      0.92
    );
  };

  const handleConfirm = () => {
    if (!snapped) return;
    onCapture(snapped);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-left">
          <DialogTitle className="flex items-center gap-2 text-base font-bold text-[#111B35]">
            <Camera className="h-4 w-4 text-[#155DFC]" />
            {t("Prendre une photo", "صوّر السلعة بالكاميرا")}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            {t(
              "Capturez directement une photo du produit avec votre webcam ou téléphone.",
              "صوّر السلعة نيشان بالكاميرا وزيدها للتصاور."
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-950 aspect-video flex items-center justify-center">
          {error ? (
            <p className="px-4 text-center text-xs text-rose-300">{error}</p>
          ) : previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="Capture"
              className="h-full w-full object-contain"
            />
          ) : (
            <video
              ref={videoRef}
              playsInline
              muted
              className="h-full w-full object-cover"
            />
          )}
        </div>

        <DialogFooter className="gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl gap-1.5"
          >
            <X className="h-4 w-4" />
            {t("Annuler", "بلاتي")}
          </Button>

          {previewUrl ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={startCamera}
                className="rounded-xl gap-1.5"
              >
                <RefreshCw className="h-4 w-4" />
                {t("Reprendre", "عاود صوّر")}
              </Button>
              <Button
                type="button"
                onClick={handleConfirm}
                className="rounded-xl bg-[#155DFC] hover:bg-[#1150DC] text-white gap-1.5"
              >
                <Check className="h-4 w-4" />
                {t("Utiliser cette photo", "اعتمد التصويرة")}
              </Button>
            </>
          ) : (
            <Button
              type="button"
              onClick={handleSnap}
              disabled={Boolean(error)}
              className="rounded-xl bg-[#155DFC] hover:bg-[#1150DC] text-white gap-1.5"
            >
              <Camera className="h-4 w-4" />
              {t("Capturer", "صوّر")}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
