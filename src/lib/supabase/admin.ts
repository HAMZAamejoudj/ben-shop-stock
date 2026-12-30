import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * الكليان بالمفتاح السري. كيتجاوز RLS كاملة.
 *
 * ⚠️ هادا خاصو يبقى غير ف السيرفر. "server-only" اللي فوق كيخلّي البيلد
 * يطيح إلا حاول شي ملف ديال البراوزر يجيبو.
 *
 * كنستعملوه غير ف حاجة وحدة: صواب أول كونط ديال مول المحل.
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
