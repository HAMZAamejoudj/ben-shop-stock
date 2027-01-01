import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { QueryProvider } from "@/providers/query-provider";
import { ThemeProvider } from "@/providers/theme-provider";
import { PwaRegister } from "@/components/shared/pwa-register";
import "./globals.css";
import { SHOP } from "@/lib/shop";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#081A3B",
};

export const metadata: Metadata = {
  title: `${SHOP.name} - Système de Gestion Retail`,
  description:
    `Application SaaS de gestion commerciale, stocks, caisse POS et SAV informatique pour ${SHOP.name}${SHOP.domain ? ` (${SHOP.domain})` : ""}.`,
  applicationName: SHOP.name,
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: SHOP.name,
  },
  icons: SHOP.custom ? { icon: SHOP.logo, apple: SHOP.logo } : {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans bg-[#F6F8FC] text-[#111B35] dark:bg-[#070D19] dark:text-slate-100">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <QueryProvider>
            <PwaRegister />
            {children}
            <Toaster position="top-right" richColors closeButton />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
