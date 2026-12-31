"use client";

import * as React from "react";
import {
  Camera,
  Upload,
  Sparkles,
  Loader2,
  CheckCircle2,
  RotateCcw,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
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
import { parseBoxOcrText, type ParsedBoxInfo } from "@/lib/box-ocr-parser";

interface BoxOcrDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (info: ParsedBoxInfo) => void;
}

export function BoxOcrDialog({
  open,
  onOpenChange,
  onApply,
}: BoxOcrDialogProps) {
  const { t } = useLocale();
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = React.useState(false);
  const [cameraError, setCameraError] = React.useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [isScanning, setIsScanning] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [parsed, setParsed] = React.useState<ParsedBoxInfo | null>(null);

  const stopCamera = React.useCallback(() => {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    setCameraActive(false);
  }, []);

  React.useEffect(() => {
    if (!open) {
      stopCamera();
      setPreviewUrl(null);
      setParsed(null);
      setProgress(0);
      setIsScanning(false);
      setCameraError(null);
    }
  }, [open, stopCamera]);

  const startCamera = async () => {
    setCameraError(null);
    setParsed(null);
    setPreviewUrl(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: { ideal: 1280 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCameraError(
        t(
          "Impossible d'accéder à la caméra. Importez une photo à la place.",
          "ما قدرناش نحلو الكاميرا. تقدر تختار تصويرة من الجهاز."
        )
      );
    }
  };

  const runOcr = async (imageSource: string) => {
    setIsScanning(true);
    setProgress(5);
    setParsed(null);
    try {
      const { recognize } = await import("tesseract.js");
      const result = await recognize(imageSource, "eng+fra", {
        logger: (m) => {
          if (m.status === "recognizing text" && typeof m.progress === "number") {
            setProgress(Math.max(10, Math.round(m.progress * 100)));
          }
        },
      });
      const text = result.data.text || "";
      const info = parseBoxOcrText(text);
      setParsed(info);
      if (!info.rawText.trim()) {
        toast.error(
          t(
            "Aucun texte lisible détecté. Rapprochez la caméra de l'étiquette.",
            "ما بانش شي نص واضح ف التصويرة. قرّب الكاميرا مزيان للتيكيت."
          )
        );
      }
    } catch {
      toast.error(
        t(
          "Erreur lors de la lecture OCR.",
          "وقع شي مشكل ملي كنا كنقراو التصويرة."
        )
      );
    } finally {
      setIsScanning(false);
    }
  };

  const captureAndScan = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    stopCamera();
    setPreviewUrl(dataUrl);
    void runOcr(dataUrl);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : null;
      if (!dataUrl) return;
      stopCamera();
      setPreviewUrl(dataUrl);
      void runOcr(dataUrl);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const detectedItems = parsed
    ? [
        parsed.name ? { label: t("Nom", "السمية"), value: parsed.name } : null,
        parsed.brand ? { label: t("Marque", "الماركة"), value: parsed.brand } : null,
        parsed.type ? { label: t("Type", "النوع"), value: parsed.type } : null,
        parsed.barcode
          ? { label: t("Code-barres", "الكود بار"), value: parsed.barcode }
          : null,
        parsed.serialNumber
          ? { label: "S/N / IMEI", value: parsed.serialNumber }
          : null,
        parsed.specs.processor
          ? { label: "CPU", value: parsed.specs.processor }
          : null,
        parsed.specs.ram ? { label: "RAM", value: parsed.specs.ram } : null,
        parsed.specs.storage
          ? { label: t("Stockage", "التخزين"), value: parsed.specs.storage }
          : null,
        parsed.specs.gpu ? { label: "GPU", value: parsed.specs.gpu } : null,
        parsed.specs.screenSize
          ? { label: t("Écran", "الشاشة"), value: parsed.specs.screenSize }
          : null,
        parsed.specs.os ? { label: "OS", value: parsed.specs.os } : null,
        parsed.specs.color
          ? { label: t("Couleur", "اللون"), value: parsed.specs.color }
          : null,
      ].filter((x): x is { label: string; value: string } => Boolean(x))
    : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#155DFC]" />
            {t("Scanner la boîte (OCR gratuit)", "سكاني الكارطونة بالـ OCR")}
          </DialogTitle>
          <DialogDescription>
            {t(
              "Prenez en photo l'étiquette de la boîte : les caractéristiques sont lues localement sans clé API. Il ne vous restera qu'à saisir le prix.",
              "صوّر التيكيت ديال الكارطونة: السيسطيم غادي يقراها فالبلاصة فابور ويعمر لك السمية والمواصفات، ويبقى لك غير تعمر الثمن."
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Source controls */}
          {!cameraActive && (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Button
                type="button"
                variant="outline"
                onClick={startCamera}
                disabled={isScanning}
                className="h-11 gap-2 rounded-xl font-semibold"
              >
                <Camera className="h-4 w-4 text-[#155DFC]" />
                {t("Ouvrir la caméra", "حلّ الكاميرا")}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={isScanning}
                className="h-11 gap-2 rounded-xl font-semibold"
              >
                <Upload className="h-4 w-4 text-emerald-600" />
                {t("Importer une photo", "اختار تصويرة")}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
          )}

          {cameraError && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{cameraError}</span>
            </div>
          )}

          {/* Live camera view */}
          {cameraActive && (
            <div className="space-y-2.5">
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  onClick={captureAndScan}
                  className="h-11 flex-1 gap-2 rounded-xl bg-[#155DFC] text-white hover:bg-[#1249CC]"
                >
                  <Camera className="h-4 w-4" />
                  {t("Capturer & Lire", "صوّر وقرأ دابا")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={stopCamera}
                  className="h-11 rounded-xl"
                >
                  {t("Annuler", "لغي")}
                </Button>
              </div>
            </div>
          )}

          {/* Preview + OCR Progress */}
          {previewUrl && !cameraActive && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Boîte scannée"
                className="mx-auto max-h-40 rounded-lg object-contain"
              />
            </div>
          )}

          {isScanning && (
            <div className="space-y-2 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-blue-900">
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-[#155DFC]" />
                  {t("Lecture de l'étiquette en cours...", "كنقراو المعلومات من التصويرة...")}
                </span>
                <span className="tabular-nums">{progress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-blue-100">
                <div
                  className="h-full rounded-full bg-[#155DFC] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Detected Results */}
          {parsed && !isScanning && (
            <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  {detectedItems.length > 0
                    ? t(
                        `${detectedItems.length} information(s) détectée(s)`,
                        `لقينا ${detectedItems.length} ديال المعلومات`
                      )
                    : t("Texte lu (complétez manuellement)", "قرينا النص ولكن ما لقيناش مواصفات واضحة")}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setParsed(null);
                    setPreviewUrl(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  <RotateCcw className="h-3 w-3" />
                  {t("Recommencer", "عاود")}
                </button>
              </div>

              {detectedItems.length > 0 && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {detectedItems.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl bg-slate-50 px-3 py-2 text-xs"
                    >
                      <span className="text-[10px] font-semibold uppercase text-slate-400">
                        {item.label}
                      </span>
                      <p className="truncate font-semibold text-[#111B35]" title={item.value}>
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {t("Fermer", "سد")}
          </Button>
          {parsed && detectedItems.length > 0 && (
            <Button
              type="button"
              onClick={() => {
                onApply(parsed);
                onOpenChange(false);
              }}
              className="gap-1.5 bg-[#155DFC] text-white hover:bg-[#1249CC]"
            >
              <Sparkles className="h-4 w-4" />
              {t("Remplir le formulaire", "عمّر الفورميلير")}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
