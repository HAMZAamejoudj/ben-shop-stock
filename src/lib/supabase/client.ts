import { createBrowserClient } from "@supabase/ssr";

/**
 * الكليان ديال البراوزر. كيخدم غير بالمفتاح العمومي — داكشي اللي كيمشي
 * ف الصفحة، وكل واحد كيقدر يشوفو. اللي كيحمي الداطا هو RLS ف الباز،
 * ماشي خبيان المفتاح.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}
