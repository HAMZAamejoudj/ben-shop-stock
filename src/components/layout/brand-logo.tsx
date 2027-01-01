"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { SHOP } from "@/lib/shop";

/**
 * Official Ben Alla Info wordmark.
 *
 * The source asset is a transparent PNG (414 x 45) with dark-blue + red
 * lettering, so it is unreadable straight on the dark navy sidebar.
 * `plate` renders it on a white rounded plate so it keeps its brand colours
 * on any background; `bare` is for light surfaces (receipts, print, login).
 */

export const BRAND = {
  blue: "#1446C8",
  red: "#EF3340",
  navy: "#081A3B",
} as const;

interface BrandLogoProps {
  /** Rendered width of the wordmark in px. Height follows the 414:45 ratio. */
  width?: number;
  /** `plate` = white rounded background (dark surfaces). `bare` = transparent. */
  variant?: "plate" | "bare";
  className?: string;
  priority?: boolean;
}

export function BrandLogo({
  width = 150,
  variant = "plate",
  className,
  priority = false,
}: BrandLogoProps) {
  if (SHOP.custom) {
    return (
      <span
        dir="ltr"
        className={cn(
          "inline-flex items-center gap-2 font-extrabold text-[#111B35]",
          variant === "plate" && "rounded-lg bg-white px-2.5 py-1.5 shadow-sm",
          className
        )}
      >
        <SquareLogo size={40} />
        <span className="truncate text-base">{SHOP.name}</span>
      </span>
    );
  }

  const height = Math.round((width * 45) / 414);

  const image = (
    <Image
      src="/images/logo-benalla.png"
      alt={SHOP.name}
      width={width}
      height={height}
      className="h-auto max-w-full object-contain"
      priority={priority}
    />
  );

  if (variant === "bare") {
    return <span className={cn("inline-flex items-center", className)}>{image}</span>;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-lg bg-white px-2.5 py-1.5 shadow-sm",
        className
      )}
    >
      {image}
    </span>
  );
}

/**
 * Square monogram used where the full wordmark does not fit
 * (collapsed sidebar, favicon-like slots, avatars).
 */
export function BrandMark({
  size = 36,
  className,
}: {
  size?: number;
  className?: string;
}) {
  if (SHOP.custom) return <SquareLogo size={size} />;

  return (
    <span
      aria-label={SHOP.name}
      className={cn(
        "inline-flex items-center justify-center rounded-xl bg-white font-extrabold leading-none shadow-sm shrink-0",
        className
      )}
      style={{ height: size, width: size, fontSize: size * 0.4 }}
    >
      <span style={{ color: BRAND.blue }}>B</span>
      <span style={{ color: BRAND.red }}>A</span>
    </span>
  );
}

/**
 * Wordmark for printed documents (tickets, bons de dépôt, factures).
 *
 * Uses a plain <img> on purpose: next/image goes through the optimizer and
 * lazy-loads, which can leave a blank space on a thermal print. A static
 * <img> is already decoded when window.print() fires.
 */
export function ReceiptLogo({
  width = 180,
  className,
}: {
  width?: number;
  className?: string;
}) {
  if (SHOP.custom) return <MonoWordmark className={className} />;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/logo-benalla.png"
      alt={SHOP.name}
      width={width}
      height={Math.round((width * 45) / 414)}
      className={cn("object-contain", className)}
      style={{ width, height: "auto" }}
    />
  );
}

/** لوغو مربع ديال محل آخر */
function SquareLogo({ size }: { size: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={SHOP.logo} alt={SHOP.name} width={size} height={size} className="shrink-0 rounded-full" />
  );
}

/**
 * الطابعة الحرارية ما عندها غير الكحل: التصويرة بالألوان كتخرج لطخة.
 * فالتيكي فيه السمية كتابة، بنفس الشكل ديال اللوغو.
 */
function MonoWordmark({ className }: { className?: string }) {
  return (
    <span
      dir="ltr"
      className={cn("inline-flex items-center gap-1 whitespace-nowrap text-lg font-black text-black", className)}
    >
      {SHOP.name.split(" ").map((word, i) =>
        word === SHOP.accent ? (
          <span key={i} className="rounded bg-black px-1.5 text-white [-webkit-print-color-adjust:exact] [print-color-adjust:exact]">
            {word}
          </span>
        ) : (
          <span key={i}>{word}</span>
        )
      )}
    </span>
  );
}
