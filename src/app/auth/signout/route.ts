import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** خروج. POST ماشي GET، باش ما يخرجكش شي رابط ف صفحة أخرى. */
export async function POST(request: Request) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL("/login", request.url), {
    status: 303,
  });
}
