"use server";

import { redirect } from "next/navigation";
import { getAdminProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

function safeNextPath(value: FormDataEntryValue | string | null) {
  const path = typeof value === "string" ? value : "";
  return path.startsWith("/") && !path.startsWith("//") ? path : "/admin";
}

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nextPath = safeNextPath(formData.get("next"));
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    redirect("/login?error=credentials");
  }

  const profile = await getAdminProfile(supabase, data.user.id);
  if (!profile) {
    await supabase.auth.signOut();
    redirect("/login?error=unauthorized");
  }

  redirect(nextPath);
}

export async function signInWithGoogle(formData: FormData) {
  if (process.env.NEXT_PUBLIC_SUPABASE_GOOGLE_ENABLED !== "true") {
    redirect("/login?error=generic");
  }

  const nextPath = safeNextPath(formData.get("next"));
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://blackmambaclan.vercel.app";
  const callbackUrl = new URL("/auth/callback", siteUrl);
  callbackUrl.searchParams.set("next", nextPath);

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: callbackUrl.toString() },
  });
  if (error || !data.url) {
    redirect("/login?error=generic");
  }
  redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error("Could not sign out.", { code: error.code });
    throw new Error("Could not sign out.");
  }
  redirect("/login");
}
