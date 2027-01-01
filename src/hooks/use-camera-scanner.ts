"use client";

import * as React from "react";

/** The formats worth looking for on a carton or a repair ticket. */
const FORMATS = [
  "ean_13",
  "ean_8",
  "upc_a",
  "upc_e",
  "code_128",
  "code_39",
  "itf",
  "qr_code",
] as const;

type DetectedBarcode = { rawValue: string };

interface BarcodeDetectorLike {
  detect: (source: CanvasImageSource) => Promise<DetectedBarcode[]>;
}

interface BarcodeDetectorCtor {
  new (options?: { formats?: readonly string[] }): BarcodeDetectorLike;
  getSupportedFormats?: () => Promise<string[]>;
}

export type ScannerStatus =
  | "idle"
  | "starting"
  | "scanning"
  | "denied"
  | "unsupported"
  | "error";

interface UseCameraScannerOptions {
  /** Only runs the camera while this is true. */
  active: boolean;
  /** Called once per code read. The hook pauses itself until resume(). */
  onResult: (value: string) => void;
}

/**
 * Reads barcodes from the device camera.
 *
 * Two decoders, because no single one covers the shop's devices:
 * the browser's own `BarcodeDetector` where it exists — an Android phone,
 * which is what gets carried around the stockroom, decodes in native code
 * and barely warms up — and ZXing in JavaScript everywhere else, which is
 * what an iPhone and a Windows desktop fall back to.
 *
 * The camera is released on every exit path. A scanner left holding the
 * lens is a phone with its torch stuck on and a browser that will not
 * hand the camera to anything else.
 */
export function useCameraScanner({ active, onResult }: UseCameraScannerOptions) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const [rawStatus, setStatus] = React.useState<ScannerStatus>("idle");
  const [errorMessage, setErrorMessage] = React.useState<string>("");

  const pausedRef = React.useRef(false);

  /*
   * The callback lives in a ref, written after each render rather than
   * during it: the scan loop must not be torn down and the camera
   * reopened just because the parent passed a new closure.
   */
  const onResultRef = React.useRef(onResult);
  React.useEffect(() => {
    onResultRef.current = onResult;
  });

  const resume = React.useCallback(() => {
    pausedRef.current = false;
  }, []);

  React.useEffect(() => {
    if (!active) return;

    let stopped = false;
    let stream: MediaStream | null = null;
    let frame = 0;
    let zxingControls: { stop: () => void } | null = null;
    let attached: HTMLVideoElement | null = null;

    pausedRef.current = false;

    /** One decoded code; ignored while paused so one scan fires once. */
    const emit = (value: string) => {
      const clean = value.trim();
      if (!clean || pausedRef.current || stopped) return;
      pausedRef.current = true;
      onResultRef.current(clean);
    };

    const fail = (error: unknown) => {
      if (stopped) return;
      const name = error instanceof Error ? error.name : "";
      if (name === "NotAllowedError" || name === "SecurityError") {
        setStatus("denied");
      } else if (name === "NotFoundError" || name === "OverconstrainedError") {
        setStatus("error");
        setErrorMessage("Aucune caméra disponible sur cet appareil.");
      } else {
        setStatus("error");
        setErrorMessage(
          error instanceof Error ? error.message : "La caméra n'a pas pu démarrer."
        );
      }
    };

    const start = async () => {
      setStatus("starting");
      setErrorMessage("");

      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        setStatus("unsupported");
        return;
      }

      const openStream = async (): Promise<MediaStream> => {
        const attempts: MediaStreamConstraints[] = [
          {
            video: {
              facingMode: { ideal: "environment" },
              width: { ideal: 1920 },
              height: { ideal: 1080 },
            },
            audio: false,
          },
          { video: { facingMode: { ideal: "environment" } }, audio: false },
          { video: true, audio: false },
        ];

        let lastError: unknown;
        for (let i = 0; i < attempts.length; i++) {
          if (stopped) throw new Error("aborted");
          try {
            return await navigator.mediaDevices.getUserMedia(attempts[i]);
          } catch (err) {
            lastError = err;
            const name = err instanceof Error ? err.name : "";
            if (name === "NotAllowedError" || name === "SecurityError") {
              throw err;
            }
            // Wait briefly in case a previous camera stream is still releasing
            if (i < attempts.length - 1) {
              await new Promise((r) => setTimeout(r, 250));
            }
          }
        }
        throw lastError;
      };

      try {
        stream = await openStream();
      } catch (error) {
        fail(error);
        return;
      }

      if (stopped) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      // Radix Dialog mounts video inside a portal; wait one frame if not yet attached
      if (!videoRef.current) {
        await new Promise((r) => requestAnimationFrame(r));
      }
      const video = videoRef.current;
      if (!video || stopped) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      attached = video;

      video.srcObject = stream;
      video.setAttribute("playsinline", "true");
      try {
        await video.play();
      } catch {
        // Autoplay refusals are not fatal: the frames still arrive.
      }

      if (stopped) return;
      setStatus("scanning");

      const Detector = (
        globalThis as unknown as { BarcodeDetector?: BarcodeDetectorCtor }
      ).BarcodeDetector;

      if (Detector) {
        let detector: BarcodeDetectorLike;
        try {
          detector = new Detector({ formats: FORMATS });
        } catch {
          detector = new Detector();
        }

        const tick = async () => {
          if (stopped) return;
          if (!pausedRef.current && video.readyState >= 2) {
            try {
              const codes = await detector.detect(video);
              if (codes.length > 0) emit(codes[0].rawValue);
            } catch {
              // A dropped frame is normal; keep looking.
            }
          }
          frame = requestAnimationFrame(() => void tick());
        };
        void tick();
        return;
      }

      // No native decoder: fall back to ZXing, loaded only when needed.
      try {
        const [{ BrowserMultiFormatReader }, { DecodeHintType, BarcodeFormat }] =
          await Promise.all([import("@zxing/browser"), import("@zxing/library")]);

        if (stopped) return;

        const hints = new Map();
        hints.set(DecodeHintType.TRY_HARDER, true);
        hints.set(DecodeHintType.POSSIBLE_FORMATS, [
          BarcodeFormat.EAN_13,
          BarcodeFormat.EAN_8,
          BarcodeFormat.UPC_A,
          BarcodeFormat.UPC_E,
          BarcodeFormat.CODE_128,
          BarcodeFormat.CODE_39,
          BarcodeFormat.ITF,
          BarcodeFormat.QR_CODE,
        ]);

        const reader = new BrowserMultiFormatReader(hints, { delayBetweenScanAttempts: 150 });
        zxingControls = await reader.decodeFromVideoElement(video, (result) => {
          if (result) emit(result.getText());
        });

        if (stopped) zxingControls.stop();
      } catch (error) {
        fail(error);
      }
    };

    void start();

    return () => {
      stopped = true;
      if (frame) cancelAnimationFrame(frame);
      zxingControls?.stop();
      stream?.getTracks().forEach((track) => track.stop());
      if (attached) attached.srcObject = null;
    };
  }, [active]);

  // While inactive the hook holds no camera, whatever the last run left.
  const status: ScannerStatus = active ? rawStatus : "idle";

  return { videoRef, status, errorMessage, resume };
}
