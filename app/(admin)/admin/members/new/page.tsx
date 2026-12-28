import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { AdminPageSkeleton } from "@/components/admin";
import { requireStaff } from "@/lib/auth";
import { MemberForm, type MemberFormInitialData } from "../MemberForm";

export const metadata: Metadata = {
  title: "New Member",
  robots: { index: false, follow: false },
};

function slugifyUsername(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function NewMemberPage({
  searchParams,
}: {
  searchParams: Promise<{ fromApplication?: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <NewMemberContent searchParams={searchParams} />
    </Suspense>
  );
}

async function NewMemberContent({
  searchParams,
}: {
  searchParams: Promise<{ fromApplication?: string }>;
}) {
  await io();
  const [{ profile, supabase }, params] = await Promise.all([
    requireStaff(),
    searchParams,
  ]);

  const { data: achievements } = await supabase
    .from("achievements")
    .select("id,title,achieved_on")
    .order("achieved_on", { ascending: false })
    .order("title", { ascending: true });

  const initial: MemberFormInitialData = {
    username: "",
    slug: "",
    fullName: "",
    avatarUrl: null,
    clanRole: "",
    bio: "",
    playstyle: "",
    favoriteFormation: "",
    efootballId: "",
    showGameId: false,
    device: "",
    teamStrength: "",
    division: "",
    socialInstagram: "",
    socialTiktok: "",
    socialYoutube: "",
    socialWhatsapp: "",
    status: "active",
    isFeatured: false,
    isVerified: false,
    isGamerOfMonth: false,
    joinedAt: new Date().toISOString().slice(0, 10),
    sortOrder: 0,
    achievementIds: [],
  };

  let sourceApplicationId: string | null = null;
  if (
    params.fromApplication &&
    (profile.role === "admin" || profile.role === "super_admin")
  ) {
    const { data: app } = await supabase
      .from("applications")
      .select(
        "id,gaming_username,efootball_id,contact_whatsapp,division,team_strength,preferred_playstyle,preferred_formation,experience",
      )
      .eq("id", params.fromApplication)
      .maybeSingle();

    if (app) {
      sourceApplicationId = app.id;
      initial.username = app.gaming_username;
      initial.slug = slugifyUsername(app.gaming_username);
      initial.efootballId = app.efootball_id ?? "";
      initial.division = app.division ?? "";
      initial.teamStrength =
        app.team_strength !== null ? String(app.team_strength) : "";
      initial.playstyle = app.preferred_playstyle ?? "";
      initial.favoriteFormation = app.preferred_formation ?? "";
      initial.bio = app.experience ?? "";
      initial.socialWhatsapp = app.contact_whatsapp;
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="type-mono-label text-silver">ROSTER</p>
        <h1 className="type-h2 mt-1 text-white">Add Member</h1>
      </div>

      {sourceApplicationId && (
        <p
          role="status"
          className="rounded-md border border-border bg-surface-2 p-3 text-sm text-silver"
        >
          Pre-filled from recruitment application. Saving will create the
          member and mark the application as accepted.
        </p>
      )}

      <MemberForm
        initial={initial}
        achievements={achievements ?? []}
        canDelete={false}
        sourceApplicationId={sourceApplicationId}
      />
    </div>
  );
}
