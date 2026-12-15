import "server-only";

import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

type AdminRole = Database["public"]["Enums"]["admin_role"];
type StaffProfile = {
  display_name: string;
  role: AdminRole;
};

type AuthenticatedStaff = {
  profile: StaffProfile;
  supabase: SupabaseClient<Database>;
  userId: string;
};

export async function getAdminProfile(
  supabase: SupabaseClient<Database>,
  userId: string,
) {
  const { data, error } = await supabase
    .from("admin_profiles")
    .select("display_name,role")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Could not verify admin profile.", { code: error.code });
    throw new Error("Could not verify the staff profile.");
  }
  return data;
}

export async function requireStaff(): Promise<AuthenticatedStaff> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login?next=%2Fadmin");
  }

  const profile = await getAdminProfile(supabase, user.id);
  if (!profile) {
    await supabase.auth.signOut();
    redirect("/login?error=unauthorized");
  }

  return { profile, supabase, userId: user.id };
}

export async function requireAdmin(): Promise<AuthenticatedStaff> {
  const staff = await requireStaff();
  if (staff.profile.role !== "admin" && staff.profile.role !== "super_admin") {
    redirect("/admin?error=forbidden");
  }
  return staff;
}

export async function requireSuper(): Promise<AuthenticatedStaff> {
  const staff = await requireStaff();
  if (staff.profile.role !== "super_admin") {
    redirect("/admin?error=forbidden");
  }
  return staff;
}
