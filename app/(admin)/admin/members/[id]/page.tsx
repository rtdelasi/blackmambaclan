import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { AdminPageSkeleton } from "@/components/admin";
import { requireStaff } from "@/lib/auth";
import { MemberForm, type MemberFormInitialData } from "../MemberForm";

export const metadata: Metadata = {
  title: "Edit Member",
  robots: { index: false, follow: false },
};

function readSocial(
  links: unknown,
  key: "instagram" | "tiktok" | "youtube" | "whatsapp",
) {
  if (!links || typeof links !== "object" || Array.isArray(links)) return "";
  const val = (links as Record<string, unknown>)[key];
  return typeof val === "string" ? val : "";
}

export default function EditMemberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <EditMemberContent params={params} />
    </Suspense>
  );
}

async function EditMemberContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await io();
  const [{ profile, supabase }, { id }] = await Promise.all([
    requireStaff(),
    params,
  ]);

  const [{ data: member }, { data: links }, { data: achievements }] =
    await Promise.all([
      supabase.from("members").select("*").eq("id", id).maybeSingle(),
      supabase
        .from("member_achievements")
        .select("achievement_id")
        .eq("member_id", id),
      supabase
        .from("achievements")
        .select("id,title,achieved_on")
        .order("achieved_on", { ascending: false })
        .order("title", { ascending: true }),
    ]);

  if (!member) {
    notFound();
  }

  const initial: MemberFormInitialData = {
    id: member.id,
    username: member.username,
    slug: member.slug,
    fullName: member.full_name ?? "",
    avatarUrl: member.avatar_url,
    clanRole: member.clan_role ?? "",
    bio: member.bio ?? "",
    playstyle: member.playstyle ?? "",
    favoriteFormation: member.favorite_formation ?? "",
    efootballId: member.efootball_id ?? "",
    showGameId: member.show_game_id,
    device: member.device ?? "",
    teamStrength:
      member.team_strength !== null ? String(member.team_strength) : "",
    division: member.division ?? "",
    socialInstagram: readSocial(member.social_links, "instagram"),
    socialTiktok: readSocial(member.social_links, "tiktok"),
    socialYoutube: readSocial(member.social_links, "youtube"),
    socialWhatsapp: readSocial(member.social_links, "whatsapp"),
    status: member.status,
    isFeatured: member.is_featured,
    isVerified: member.is_verified,
    isGamerOfMonth: member.is_gamer_of_month,
    joinedAt: member.joined_at ?? "",
    sortOrder: member.sort_order,
    achievementIds: (links ?? []).map((item) => item.achievement_id),
  };

  const canDelete =
    profile.role === "admin" || profile.role === "super_admin";

  return (
    <div className="space-y-6">
      <div>
        <p className="type-mono-label text-silver">ROSTER</p>
        <h1 className="type-h2 mt-1 text-white">Edit {member.username}</h1>
      </div>

      <MemberForm
        initial={initial}
        achievements={achievements ?? []}
        canDelete={canDelete}
      />
    </div>
  );
}
