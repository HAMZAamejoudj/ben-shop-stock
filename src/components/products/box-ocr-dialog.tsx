"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Upload,
  Sparkles,
  Loader2,
  CheckCircle2,
  RotateCcw,
  AlertCircle,
  ScanBarcode,
  PackageSearch,
  Info,
  ArrowLeft,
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
import { parseBoxOcrText, type BoxNote, type ParsedBoxInfo } from "@/lib/box-ocr-parser";
import { decodeBarcodeFromImage, type DecodedBarcode } from "@/lib/barcode-image";
import { useProductsStore } from "@/stores/products-store";
import type { Product } from "@/types/product";

interface BoxOcrDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (info: ParsedBoxInfo) => void;
}

/** تحت هاد الثقة، الكلمة ديال OCR غالبا خربقة من الرسومات ولا الخطوط. */
const MIN_WORD_CONFIDENCE = 60;

interface OcrData {
  text?: string;
  blocks?: Array<{
    paragraphs: Array<{
      lines: Array<{ words: Array<{ text: string; confidence: number }> }>;
    }>;
  }> | null;
}

/** النص من جديد، سطر بسطر، بالكلمات اللي OCR متأكد منهم. */
function confidentText(data: OcrData): string {
  if (!data.blocks) return data.text || "";
  return data.blocks
    .flatMap((b) => b.paragraphs)
    .flatMap((p) => p.lines)
    .map((l) =>
      l.words
        .filter((w) => w.confidence >= MIN_WORD_CONFIDENCE)
        .map((w) => w.text)
        .join(" ")
    )
    .filter(Boolean)
    .join("\n");
}

type Stage = "idle" | "barcode" | "ocr" | "done";

export function BoxOcrDialog({
  open,
  onOpenChange,
  onApply,
}: BoxOcrDialogProps) {
  const { t } = useLocale();
  const router = useRouter();
  const products = useProductsStore((s) => s.products);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = React.useState(false);
  const [cameraError, setCameraError] = React.useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [stage, setStage] = React.useState<Stage>("idle");
  const [progress, setProgress] = React.useState(0);
  const [code, setCode] = React.useState<DecodedBarcode | null>(null);
  const [known, setKnown] = React.useState<Product | null>(null);
  const [parsed, setParsed] = React.useState<ParsedBoxInfo | null>(null);

  const stopCamera = React.useCallback(() => {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    setCameraActive(false);
  }, []);

  const reset = React.useCallback(() => {
    setPreviewUrl(null);
    setParsed(null);
    setCode(null);
    setKnown(null);
    setProgress(0);
    setStage("idle");
    setCameraError(null);
  }, []);

  /*
   * التنضيف كيتدار ف اللحظة اللي كتسد فيها الدياﻻگ، ماشي ف effect كيعاود
   * يقرا `open`: effect كيدير setState كيطلق رندر زايد. الكاميرا خاصها
   * تتسدّ دغيا — كاميرا مخلّية حلّة كتخلّي الضو ديال التيليفون شاعل
   * وما كيبقاش شي تطبيق آخر يقدر ياخدها.
   */
  const closeAndReset = React.useCallback(
    (next: boolean) => {
      if (!next) {
        stopCamera();
        reset();
      }
      onOpenChange(next);
    },
    [onOpenChange, reset, stopCamera]
  );

  // حتى إلا سدّ الﭙارون الدياﻻگ برّاسو، الكاميرا ما تبقاش حلّة.
  React.useEffect(() => stopCamera, [stopCamera]);

  const startCamera = async () => {
    reset();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        // الكود بار رقيق: كنطلبو أعلى ما يقدر الجهاز يعطي، وإلا الخطوط كيتخلّطو.
        video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } },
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

  /**
   * التصويرة كتدوز على جوج قرايات مختلفين:
   *
   * 1. **الكود بار** — بديكودير ديال الخطوط. هادشي هو اللي كان ناقص:
   *    القديم كان غير كيدير OCR، وOCR كيقرا الكتابة ماشي الخطوط.
   * 2. **الكتابة** — OCR على باقي الكارطونة، للسمية والمواصفات.
   *
   * الكود بار كيجي لوّل حيت هو الأسرع والأدق، وحيت إلا كانت السلعة ديجا
   * ف الكاطالوݣ ما بقا علاش نقلّبو ف الكتابة أصلا.
   */
  const runScan = async (imageSource: string) => {
    setParsed(null);
    setCode(null);
    setKnown(null);

    // ---- 1. الكود بار
    setStage("barcode");
    setProgress(0);
    let decoded: DecodedBarcode | null = null;
    try {
      decoded = await decodeBarcodeFromImage(imageSource);
    } catch {
      decoded = null;
    }
    setCode(decoded);

    let match: Product | null = null;
    if (decoded) {
      const wanted = decoded.value.trim();
      match =
        products.find((p) => (p.barcode ?? "").trim() === wanted) ?? null;
      setKnown(match);
    }

    // ---- 2. الكتابة
    setStage("ocr");
    setProgress(5);
    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng+fra", 1, {
        logger: (m) => {
          if (m.status === "recognizing text" && typeof m.progress === "number") {
            setProgress(Math.max(10, Math.round(m.progress * 100)));
          }
        },
      });
      // `blocks` هي اللي كتعطينا الثقة ديال كل كلمة.
      let result;
      try {
        result = await worker.recognize(imageSource, {}, { text: true, blocks: true });
      } finally {
        await worker.terminate();
      }
      setParsed(parseBoxOcrText(confidentText(result.data), decoded?.value));
    } catch {
      // حتى إلا طاح OCR، الكود بار بوحدو كيسوا.
      setParsed(parseBoxOcrText("", decoded?.value));
      if (!decoded) {
        toast.error(
          t(
            "Erreur lors de la lecture de l'image.",
            "وقع شي مشكل ملي كنا كنقراو التصويرة."
          )
        );
      }
    } finally {
      setStage("done");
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
    // 0.95 ماشي سرف: ضغط قاسح كيمسح الخطوط الرقاق ديال الكود بار.
    const dataUrl = canvas.toDataURL("image/jpeg", 0.95);
    stopCamera();
    setPreviewUrl(dataUrl);
    void runScan(dataUrl);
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
      void runScan(dataUrl);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const NOTE_TEXT: Record<BoxNote, string> = {
    "no-name": t(
      "Le nom du produit n'apparaît pas sur cette face de la boîte — saisissez-le.",
      "السمية ديال السلعة ما بانتش ف هاد الجهة ديال الكارطونة — عمّرها بيدك."
    ),
    "no-brand": t(
      "Aucune marque connue n'est écrite ici.",
      "ما كاينا حتى ماركة معروفة مكتوبة هنا."
    ),
    "generic-box": t(
      "Boîte générique (souvent un produit importé sans marque).",
      "كارطونة بلا ماركة — غالبا سلعة مستوردة بلا ماركة معروفة."
    ),
    "compat-not-brand": t(
      "« PS4 / PS5 / Xbox » indique la compatibilité, pas la marque.",
      "«PS4 / PS5 / Xbox» هادي التوافق — أشنو كتخدم معاه — ماشي الماركة."
    ),
    "little-text": t(
      "Très peu de texte lisible : rapprochez la caméra de l'étiquette.",
      "الكتابة المقروءة قليلة بزاف: قرّب الكاميرا مزيان للتيكيت."
    ),
  };

  const detectedItems = parsed
    ? [
        parsed.name ? { label: t("Nom", "السمية"), value: parsed.name } : null,
        parsed.brand ? { label: t("Marque", "الماركة"), value: parsed.brand } : null,
        parsed.type ? { label: t("Type", "النوع"), value: parsed.type } : null,
        parsed.specs.compatibility
          ? { label: t("Compatible avec", "كيخدم مع"), value: parsed.specs.compatibility }
          : null,
        parsed.serialNumber
          ? { label: "S/N / IMEI", value: parsed.serialNumber }
          : null,
        parsed.specs.processor ? { label: "CPU", value: parsed.specs.processor } : null,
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
        parsed.specs.connectivity
          ? { label: t("Connectivité", "الاتصال"), value: parsed.specs.connectivity }
          : null,
      ].filter((x): x is { label: string; value: string } => Boolean(x))
    : [];

  const busy = stage === "barcode" || stage === "ocr";
  const canApply = stage === "done" && !known && (detectedItems.length > 0 || Boolean(code));

  return (
    <Dialog open={open} onOpenChange={closeAndReset}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ScanBarcode className="h-5 w-5 text-[#155DFC]" />
            {t("Scanner la boîte", "سكاني الكارطونة")}
          </DialogTitle>
          <DialogDescription>
            {t(
              "Photographiez la boîte : le code-barres est décodé et cherché dans votre catalogue, et le texte de l'étiquette est lu localement. Tout se passe sur l'appareil, sans clé API.",
              "صوّر الكارطونة: كنفكّو الكود بار وكنقلّبو عليه ف الكاطالوݣ ديالك، وكنقراو الكتابة اللي ف التيكيت. كلشي كيتدار ف الجهاز، بلا أنترنيت وبلا كليما."
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {!cameraActive && (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Button
                type="button"
                variant="outline"
                onClick={startCamera}
                disabled={busy}
                className="h-11 gap-2 rounded-xl font-semibold"
              >
                <Camera className="h-4 w-4 text-[#155DFC]" />
                {t("Ouvrir la caméra", "حلّ الكاميرا")}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={busy}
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

          {cameraActive && (
            <div className="space-y-2.5">
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="h-full w-full object-cover"
                />
                {/* علامة: حطّ الكود بار هنا، عرضاني ومعمّر الإطار. */}
                <div className="pointer-events-none absolute inset-x-8 top-1/2 h-20 -translate-y-1/2 rounded-lg border-2 border-dashed border-white/70" />
              </div>
              <p className="text-center text-[11px] font-medium text-slate-500">
                {t(
                  "Cadrez le code-barres dans le rectangle, bien à plat et bien éclairé.",
                  "خلّي الكود بار داخل المستطيل، مّدود ومضوّي مزيان."
                )}
              </p>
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

          {previewUrl && !cameraActive && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt={t("Boîte scannée", "الكارطونة المصوّرة")}
                className="mx-auto max-h-40 rounded-lg object-contain"
              />
            </div>
          )}

          {stage === "barcode" && (
            <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs font-semibold text-blue-900">
              <Loader2 className="h-4 w-4 animate-spin text-[#155DFC]" />
              {t("Décodage du code-barres...", "كنفكّو الكود بار...")}
            </div>
          )}

          {stage === "ocr" && (
            <div className="space-y-2 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-blue-900">
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-[#155DFC]" />
                  {t("Lecture du texte de l'étiquette...", "كنقراو الكتابة ديال التيكيت...")}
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

          {/* ---- الكود بار ---- */}
          {stage === "done" && (
            <div
              className={
                code
                  ? "rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3.5"
                  : "rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5"
              }
            >
              <div className="flex items-start gap-2.5">
                <ScanBarcode
                  className={
                    code
                      ? "mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                      : "mt-0.5 h-5 w-5 shrink-0 text-amber-700"
                  }
                />
                <div className="min-w-0 flex-1">
                  {code ? (
                    <>
                      <p className="text-[10px] font-semibold uppercase text-emerald-700">
                        {t("Code-barres lu", "الكود بار تقرا")}
                      </p>
                      <p
                        dir="ltr"
                        className="font-mono text-lg font-bold tabular-nums text-[#111B35]"
                      >
                        {code.value}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-600">
                        <span dir="ltr">{code.format.replace(/_/g, "-")}</span>
                        {code.origin ? ` · ${t("Enregistré en", "مسجّل ف")} ${code.origin}` : ""}
                        {code.confirmed ? ` · ${t("vérifié", "محقّق")}` : ""}
                      </p>
                      {!code.confirmed && (
                        <p className="mt-1 text-[11px] font-semibold text-amber-800">
                          {t(
                            "Lu une seule fois : comparez avec les chiffres sous les barres.",
                            "تقرا مرة وحدة: قارنو مع الأرقام اللي تحت الخطوط."
                          )}
                        </p>
                      )}
                    </>
                  ) : (
                    <>
                      <p className="text-xs font-bold text-amber-900">
                        {t("Aucun code-barres lisible", "ما تفكّ حتى كود بار")}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-amber-800">
                        {t(
                          "Reprenez la photo en cadrant uniquement le code-barres, bien à plat, sans reflet ni flou.",
                          "عاود التصويرة وخلّي غير الكود بار داخل الكادر، مّدود، بلا لمعان وبلا ما تكون مهزوزة."
                        )}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ---- السلعة ديجا ف الكاطالوݣ ---- */}
          {stage === "done" && known && (
            <div className="rounded-2xl border-2 border-[#155DFC] bg-blue-50/70 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#155DFC]">
                <PackageSearch className="h-4 w-4" />
                {t(
                  "Ce produit est déjà dans votre catalogue",
                  "هاد السلعة ديجا كاينة ف الكاطالوݣ ديالك"
                )}
              </p>
              <p className="mt-1.5 font-semibold text-[#111B35]" dir="auto">
                {known.name}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-600">
                {[known.brand, known.category].filter(Boolean).join(" · ")}
                {" · "}
                <span className="tabular-nums">{known.quantity}</span>{" "}
                {t("en stock", "ف الستوك")}
                {" · "}
                <span className="tabular-nums">{known.salePrice}</span> DH
              </p>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-600">
                {t(
                  "Un code-barres ne peut appartenir qu'à un seul article. Pour un réassort, ouvrez la fiche et ajustez la quantité au lieu de créer un doublon.",
                  "الكود بار ما يقدرش يكون عند جوج سلع. إلا جاتك كمية جديدة من نفس السلعة، حلّ الفيش ديالها وزيد الكمية عوض ما تصاوب وحدة خرى بنفس الكود."
                )}
              </p>
              <Button
                type="button"
                onClick={() => {
                  closeAndReset(false);
                  router.push(`/products/${known.id}`);
                }}
                className="mt-2.5 h-10 w-full gap-1.5 rounded-xl bg-[#155DFC] text-white hover:bg-[#1249CC]"
              >
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                {t("Ouvrir cette fiche produit", "حلّ الفيش ديال هاد السلعة")}
              </Button>
            </div>
          )}

          {/* ---- اللي تقرا من الكتابة ---- */}
          {stage === "done" && parsed && !known && (
            <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3.5">
              <div className="flex items-center justify-between">
                <span
                  className={
                    detectedItems.length > 0
                      ? "flex items-center gap-1.5 text-xs font-bold text-emerald-700"
                      : "flex items-center gap-1.5 text-xs font-bold text-slate-500"
                  }
                >
                  {detectedItems.length > 0 && <CheckCircle2 className="h-4 w-4" />}
                  {detectedItems.length > 0
                    ? t(
                        `${detectedItems.length} information(s) lue(s) sur la boîte`,
                        `قرينا ${detectedItems.length} ديال المعلومات من الكارطونة`
                      )
                    : t(
                        "Rien de lisible sur l'étiquette",
                        "ما قرينا حتى معلومة واضحة من التيكيت"
                      )}
                </span>
                <button
                  type="button"
                  onClick={reset}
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
                      <p
                        dir="auto"
                        className="truncate font-semibold text-[#111B35]"
                        title={item.value}
                      >
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {parsed.notes.length > 0 && (
                <ul className="space-y-1.5 rounded-xl bg-slate-50 p-2.5">
                  {parsed.notes.map((n) => (
                    <li
                      key={n}
                      className="flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-600"
                    >
                      <Info className="mt-0.5 h-3 w-3 shrink-0 text-slate-400" />
                      <span>{NOTE_TEXT[n]}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => closeAndReset(false)}>
            {t("Fermer", "سد")}
          </Button>
          {canApply && parsed && (
            <Button
              type="button"
              onClick={() => {
                onApply(parsed);
                closeAndReset(false);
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
