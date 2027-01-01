import { NextRequest, NextResponse } from "next/server";
import type { ProductType } from "@/types/product";

export interface BarcodeLookupResult {
  found: boolean;
  name?: string;
  brand?: string;
  productType?: ProductType;
  subCategory?: string;
  source?: "upcitemdb" | "openproductsfacts" | "serper" | "google";
  googleConfigured: boolean;
}

const KNOWN_BRANDS = [
  "HP", "Lenovo", "Dell", "Asus", "Acer", "Apple", "Samsung", "Xiaomi",
  "Logitech", "Razer", "HyperX", "Corsair", "SteelSeries", "JBL", "Sony",
  "Microsoft", "Nintendo", "MSI", "Gigabyte", "TP-Link", "Anker", "Baseus",
  "Ugreen", "Aukey", "Redragon", "Havit", "Yilima", "Huawei", "Oppo", "Realme",
];

function inferClassification(
  title: string,
  snippet = "",
  existingBrand?: string
): { productType?: ProductType; subCategory?: string; brand?: string } {
  const haystack = `${title} ${snippet}`.toLowerCase();

  let brand = existingBrand;
  if (!brand) {
    brand = KNOWN_BRANDS.find((b) =>
      new RegExp(`\\b${b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(haystack)
    );
  }

  if (/\b(headset|headphone|earphone|earbuds|airpods|casque|écouteur|écouteurs)\b/.test(haystack)) {
    return { productType: "accessory", subCategory: "Casques audio", brand };
  }
  if (/\b(mouse|souris)\b/.test(haystack)) {
    return { productType: "accessory", subCategory: "Souris", brand };
  }
  if (/\b(keyboard|clavier)\b/.test(haystack)) {
    return { productType: "accessory", subCategory: "Claviers", brand };
  }
  if (/\b(cable|câble|charger|chargeur|adapter|adaptateur|hub|webcam|speaker|microphone)\b/.test(haystack)) {
    return { productType: "accessory", subCategory: "Câbles & Chargeurs", brand };
  }
  if (/\b(laptop|notebook|macbook|thinkpad|probook|elitebook|ideapad|vivobook|zenbook|pavilion)\b/.test(haystack)) {
    return { productType: "laptop", brand };
  }
  if (/\b(iphone|galaxy\s*[sa]|redmi|poco|smartphone|téléphone)\b/.test(haystack)) {
    return { productType: "smartphone", brand };
  }
  if (/\b(ipad|tablet|tablette|galaxy\s*tab)\b/.test(haystack)) {
    return { productType: "tablet", brand };
  }
  if (/\b(playstation|ps4|ps5|xbox|nintendo|switch|manette|console)\b/.test(haystack)) {
    return { productType: "console", brand };
  }
  if (/\b(gpu|rtx|gtx|ssd|nvme|ram|ddr4|ddr5|motherboard|carte mère|ryzen|alimentation)\b/.test(haystack)) {
    return { productType: "component", brand };
  }
  if (/\b(scooter|trottinette)\b/.test(haystack)) {
    return { productType: "scooter", brand };
  }

  return { brand };
}

const cache = new Map<string, BarcodeLookupResult>();

function remember(code: string, result: BarcodeLookupResult) {
  if (cache.size >= 200) {
    const firstKey = cache.keys().next().value;
    if (firstKey) cache.delete(firstKey);
  }
  cache.set(code, result);
}

/**
 * ينظف عنوان نتيجة البحث من اسم الموقع والكود بار باش تبقى غير سمية السلعة.
 */
function cleanProductTitle(raw: string, code: string): string {
  return raw
    .replace(new RegExp(`\\b${code}\\b`, "gi"), "")
    .replace(/\s*[-|–—•:]\s*(Amazon|eBay|AliExpress|Cdiscount|Fnac|Jumia|Walmart|Best Buy|Ubuy|Newegg|iShine|bnext|vector)[^-|–—]*$/i, "")
    .replace(/\s*[-|–—]\s*[^-|–—]{2,28}\.(com|ma|fr|net|org|co\.[a-z]{2}|ba|il)\s*$/i, "")
    .replace(/^[\s\-|–—:•]+|[\s\-|–—:•]+$/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

async function lookupUpcItemDb(code: string): Promise<{ name?: string; brand?: string } | null> {
  try {
    const res = await fetch(
      `https://api.upcitemdb.com/prod/trial/lookup?upc=${encodeURIComponent(code)}`,
      { signal: AbortSignal.timeout(2500) }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      items?: Array<{ title?: string; brand?: string }>;
    };
    const item = data.items?.[0];
    if (!item?.title) return null;
    return { name: item.title.trim(), brand: item.brand?.trim() || undefined };
  } catch {
    return null;
  }
}

async function lookupOpenProductsFacts(code: string): Promise<{ name?: string; brand?: string } | null> {
  try {
    const res = await fetch(
      `https://world.openproductsfacts.org/api/v2/product/${encodeURIComponent(code)}.json`,
      { signal: AbortSignal.timeout(2500) }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      status?: number;
      product?: { product_name?: string; brands?: string };
    };
    if (data.status !== 1 || !data.product?.product_name) return null;
    return {
      name: data.product.product_name.trim(),
      brand: data.product.brands?.split(",")[0]?.trim() || undefined,
    };
  } catch {
    return null;
  }
}

async function lookupSerperSearch(
  code: string,
  apiKey: string
): Promise<{ name?: string; snippet?: string } | null> {
  try {
    const res = await fetch("https://google.serper.dev/search", {
      method: "POST",
      headers: {
        "X-API-KEY": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ q: code, num: 3 }),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      organic?: Array<{ title?: string; snippet?: string }>;
    };
    for (const item of data.organic ?? []) {
      const cleaned = item.title ? cleanProductTitle(item.title, code) : "";
      if (cleaned.length >= 3) {
        return { name: cleaned, snippet: item.snippet };
      }
    }
    return null;
  } catch {
    return null;
  }
}

async function lookupGoogleSearch(
  code: string,
  apiKey: string,
  cx: string
): Promise<{ name?: string } | null> {
  try {
    const url = `https://www.googleapis.com/customsearch/v1?key=${encodeURIComponent(
      apiKey
    )}&cx=${encodeURIComponent(cx)}&q=${encodeURIComponent(code)}&num=3`;
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      items?: Array<{ title?: string; snippet?: string }>;
    };
    for (const item of data.items ?? []) {
      const cleaned = item.title ? cleanProductTitle(item.title, code) : "";
      if (cleaned.length >= 3) {
        return { name: cleaned };
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code")?.trim() ?? "";
  if (!/^[A-Za-z0-9\-_]{6,32}$/.test(code)) {
    return NextResponse.json(
      { found: false, googleConfigured: false } satisfies BarcodeLookupResult,
      { status: 400 }
    );
  }

  const serperKey = process.env.SERPER_API_KEY?.trim() || "";
  const googleKey = process.env.GOOGLE_SEARCH_API_KEY?.trim() || "";
  const googleCx = process.env.GOOGLE_SEARCH_CX?.trim() || "";
  const googleConfigured = Boolean(serperKey || (googleKey && googleCx));

  const cached = cache.get(code);
  if (cached && (cached.found || cached.googleConfigured === googleConfigured)) {
    return NextResponse.json(cached);
  }

  // 1. Free barcode databases (parallel, no API key needed)
  const [upc, opf] = await Promise.all([
    lookupUpcItemDb(code),
    lookupOpenProductsFacts(code),
  ]);

  if (upc?.name) {
    const meta = inferClassification(upc.name, "", upc.brand);
    const res: BarcodeLookupResult = {
      found: true,
      name: upc.name,
      brand: meta.brand,
      productType: meta.productType,
      subCategory: meta.subCategory,
      source: "upcitemdb",
      googleConfigured,
    };
    remember(code, res);
    return NextResponse.json(res);
  }

  if (opf?.name) {
    const meta = inferClassification(opf.name, "", opf.brand);
    const res: BarcodeLookupResult = {
      found: true,
      name: opf.name,
      brand: meta.brand,
      productType: meta.productType,
      subCategory: meta.subCategory,
      source: "openproductsfacts",
      googleConfigured,
    };
    remember(code, res);
    return NextResponse.json(res);
  }

  // 2. Google Search fallback (Serper.dev or Google Custom Search)
  if (serperKey) {
    const serper = await lookupSerperSearch(code, serperKey);
    if (serper?.name) {
      const meta = inferClassification(serper.name, serper.snippet);
      const res: BarcodeLookupResult = {
        found: true,
        name: serper.name,
        brand: meta.brand,
        productType: meta.productType,
        subCategory: meta.subCategory,
        source: "serper",
        googleConfigured,
      };
      remember(code, res);
      return NextResponse.json(res);
    }
  }

  if (googleKey && googleCx) {
    const google = await lookupGoogleSearch(code, googleKey, googleCx);
    if (google?.name) {
      const res: BarcodeLookupResult = {
        found: true,
        name: google.name,
        source: "google",
        googleConfigured,
      };
      remember(code, res);
      return NextResponse.json(res);
    }
  }

  const notFound: BarcodeLookupResult = { found: false, googleConfigured };
  remember(code, notFound);
  return NextResponse.json(notFound);
}
