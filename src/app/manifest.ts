import type { MetadataRoute } from "next";
import { SHOP } from "@/lib/shop";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SHOP.name} — Gestion Retail`,
    short_name: SHOP.name,
    description:
      `Application de gestion commerciale, stocks, caisse POS et SAV informatique pour ${SHOP.name}.`,
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#F6F8FC",
    theme_color: "#081A3B",
    icons: SHOP.custom ? [{ src: SHOP.logo, sizes: "640x640", type: "image/webp", purpose: "any" }] : [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
