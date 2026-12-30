import type { Metadata } from "next";
import { SetupForm } from "./setup-form";

export const metadata: Metadata = {
  title: "التنصيب | Ben Alla Info",
  description: "صواب أول كونط ديال مول المحل.",
};

/**
 * هاد الصفحة مفتوحة للكل، ولكن /api/setup كيرفض إلا كان ديجا شي كونط.
 * الحماية ف الراوت ماشي ف الصفحة — الصفحة كيقدر أي واحد يحلّها، الراوت لا.
 */
export default function SetupPage() {
  return (
    <div dir="rtl" className="flex min-h-screen flex-1 items-center justify-center px-6 py-12">
      <SetupForm />
    </div>
  );
}
