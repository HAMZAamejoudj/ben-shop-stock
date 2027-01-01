import { toast } from "sonner";
import { SHOP } from "@/lib/shop";

/**
 * كتابة طاحت ف الباز.
 *
 * الشاشة كتبدّل دغيا وكتصيفط للباز من بعد. ملي كتطيح ديك الكتابة،
 * كنرجعو الحالة القديمة — ولكن مول المحل خاصو يعرف، وإلا غادي يمشي
 * على ود أنه سجّل شي حاجة وهي ما تسجلاتش.
 *
 * التوست ما كيمشيش بوحدو: خاص المستعمل يسدّو بيدو.
 */
export function reportSaveFailure(
  what: string,
  subject: string,
  error: unknown
) {
  const detail = error instanceof Error ? error.message : String(error);

  toast.error(what, {
    description: `${subject} — رجعنا كلشي لور. ${detail}`,
    duration: Infinity,
    closeButton: true,
  });

  // باش يبان ف الكونسول حتى هو ملي كيعيط مول المحل على شي واحد يشوف
  console.error(`[${SHOP.name}] ${what}: ${subject}`, error);
}
