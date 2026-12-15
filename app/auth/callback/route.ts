import { NextResponse, type NextRequest } from "next/server";
import { getAdminProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

function safeNextPath(value: string | null) {
  return value?.startsWith("/") && !value.startsWith("//")
    ? value
    : "/admin";
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const nextPath = safeNextPath(request.nextUrl.searchParams.get("next"));
  const supabase = await createClient();

  if (!code) {
    return NextResponse.redirect(new URL("/login?error=generic", request.url));
  }

  const { error: exchangeError } =
    await supabase.auth.exchangeCodeForSession(code);
  if (exchangeError) {
    return NextResponse.redirect(new URL("/login?error=generic", request.url));
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !(await getAdminProfile(supabase, user.id))) {
    await supabase.auth.signOut();
    return NextResponse.redirect(
      new URL("/login?error=unauthorized", request.url),
    );
  }

  return NextResponse.redirect(new URL(nextPath, request.url));
}
