import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * البوابة ديال الأبليكاسيون.
 *
 * ف Next 16 هاد الملف كان كيتسمى middleware.ts وولّا proxy.ts.
 * كيدوز قبل أي صفحة، فهو اللي كيحبس اللي ما سيناش.
 *
 * علاش هنا وماشي ف كل صفحة: cacheComponents مشعول، وقراية الكوكي داخل
 * شي صفحة كتخرجها من الپريرندرينݣ. هنا كنقراوها مرة وحدة برا، والصفحات
 * كيبقاو كيف ما هوما.
 */

// /api/setup عندو الحارس ديالو جواه (كيرفض إلا كان ديجا شي كونط)
const PUBLIC_PATHS = ["/login", "/setup", "/auth", "/api/setup"];

export async function proxy(request: NextRequest) {
  // خاصنا نجاوبو بهاد الريسپونس حيت Supabase كيكتب فيه الكوكي المجدّد
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          for (const { name, value } of list) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of list) {
            response.cookies.set(name, value, options);
          }
        },
      },
    }
  );

  // getClaims كيتحقق من التوقيع ديال التوكن، ماشي غير كيقراه
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);

  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );

  if (!signedIn && !isPublic) {
    // الـ API خاصها ترجّع 401، ماشي صفحة HTML ديال الدخول — اللي كيعيّط
    // ليها كيتسنى JSON وما غاديش يفهم شي <!DOCTYPE html>
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "خاصك تسيني." },
        { status: 401 }
      );
    }

    const url = request.nextUrl.clone();
    url.pathname = "/login";
    // باش من بعد ما يسيني يرجع لفين كان غادي
    if (pathname !== "/") url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  // سينا وباقي ف صفحة الدخول؟ ديه للداشبورد
  if (signedIn && (pathname === "/login" || pathname === "/setup")) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  // بلا matcher كيدوز حتى على الصور والـ CSS، وكيحبسهم
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|icons/|images/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
