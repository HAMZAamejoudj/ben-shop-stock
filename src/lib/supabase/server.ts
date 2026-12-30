import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

/**
 * الكليان ديال السيرفر، كيقرا السيسيون من الكوكي.
 *
 * مهم: cacheComponents مشعول ف هاد المشروع، يعني قراية cookies() خاصها
 * تكون داخل <Suspense>. فهاد الفونكسيون ما تعيّطش ليها ف layout ولا ف
 * جزء كيتپريرندا — غير ف كومبوزون كيسترييمي.
 */
export async function createClient() {
  const store = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => store.getAll(),
        setAll: (list) => {
          try {
            for (const { name, value, options } of list) {
              store.set(name, value, options);
            }
          } catch {
            // ف Server Component ما يمكنش تكتب كوكي — proxy.ts هو اللي
            // كيجدّد السيسيون، فما كاين مشكل.
          }
        },
      },
    }
  );
}
