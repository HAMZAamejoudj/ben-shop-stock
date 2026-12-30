import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * صواب أول كونط — ديال مول المحل.
 *
 * كيخدم غير مرة وحدة: إلا كان ديجا شي واحد مسجّل، كيرفض. هكا هاد الراوت
 * ما كيبقاش باب مفتوح من بعد ما تسالي التنصيب.
 *
 * الباسوورد كيجي نيشان من الفورم ديال مول المحل ل Supabase. ما كيتسجّلش
 * عندنا، وما كيدخلش ف حتى لوݣ.
 */
export async function POST(request: Request) {
  const admin = createAdminClient();

  const { count, error: countError } = await admin
    .from("profiles")
    .select("id", { count: "exact", head: true });

  if (countError) {
    return NextResponse.json(
      { error: "ما قدرناش نوصلو للباز." },
      { status: 500 }
    );
  }

  if ((count ?? 0) > 0) {
    return NextResponse.json(
      { error: "كاين ديجا كونط. سير لصفحة الدخول." },
      { status: 409 }
    );
  }

  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim();
  const password = String(body?.password ?? "");
  const fullName = String(body?.fullName ?? "").trim();
  const shortName = String(body?.shortName ?? "").trim() || fullName;

  if (!email || !password || !fullName) {
    return NextResponse.json({ error: "عمّر كاع الخانات." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: "الباسوورد خاصو يكون 8 حروف ولا كثر." },
      { status: 400 }
    );
  }

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // مول المحل راه حدانا، ما خاصوش يأكّد بالإيميل
  });

  if (error || !data.user) {
    return NextResponse.json(
      { error: error?.message ?? "ما قدرناش نصاوبو الكونط." },
      { status: 400 }
    );
  }

  const { error: profileError } = await admin.from("profiles").insert({
    id: data.user.id,
    full_name: fullName,
    short_name: shortName,
    role: "owner",
  });

  if (profileError) {
    // الكونط تصاوب والدوسي لا — كنحيّدو الكونط باش ما يبقاش نص خدمة
    await admin.auth.admin.deleteUser(data.user.id);
    return NextResponse.json(
      { error: "ما قدرناش نصاوبو الدوسي ديالك. عاود جرّب." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
