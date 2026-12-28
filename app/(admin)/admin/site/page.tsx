import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { AdminPageSkeleton } from "@/components/admin";
import { requireAdmin } from "@/lib/auth";
import {
  SiteSettingsForm,
  type SiteSettingsFormInitialData,
} from "./SiteSettingsForm";

export const metadata: Metadata = {
  title: "Site Settings",
  robots: { index: false, follow: false },
};

function asObj(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asStr(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumStr(value: unknown): string {
  return typeof value === "number" && Number.isFinite(value)
    ? String(value)
    : "";
}

function asLines(value: unknown): string {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string").join("\n")
    : "";
}

export default function AdminSiteSettingsPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AdminSiteSettingsContent />
    </Suspense>
  );
}

async function AdminSiteSettingsContent() {
  await io();
  const { supabase } = await requireAdmin();

  const { data: rows } = await supabase
    .from("site_settings")
    .select("key,value")
    .in("key", [
      "site",
      "social_links",
      "about",
      "recruitment",
      "stats_overrides",
    ]);

  const byKey = new Map((rows ?? []).map((row) => [row.key, row.value]));

  const site = asObj(byKey.get("site"));
  const social = asObj(byKey.get("social_links"));
  const about = asObj(byKey.get("about"));
  const recruitment = asObj(byKey.get("recruitment"));
  const overrides = asObj(byKey.get("stats_overrides"));

  const initial: SiteSettingsFormInitialData = {
    clanName: asStr(site.clanName, "BLACK MAMBA CLAN"),
    slogan: asStr(site.slogan, ""),
    motto: asStr(site.motto, ""),
    foundedYear:
      typeof site.foundedYear === "number" ? site.foundedYear : 2023,
    heroIntro: asStr(site.heroIntro, "The official home of the clan."),
    aboutSummary: asStr(
      site.aboutSummary,
      "Clan information is being updated.",
    ),
    socialInstagram: asStr(social.instagram),
    socialTiktok: asStr(social.tiktok),
    socialYoutube: asStr(social.youtube),
    socialWhatsapp: asStr(social.whatsapp),
    socialDiscord: asStr(social.discord),
    aboutOrigin: asStr(asObj(about.origin).body),
    aboutPurpose: asStr(asObj(about.purpose).body),
    aboutMission: asStr(asObj(about.mission).body),
    aboutVision: asStr(asObj(about.vision).body),
    aboutPhilosophy: asStr(asObj(about.competitivePhilosophy).body),
    aboutCulture: asStr(asObj(about.culture).body),
    aboutStructure: asStr(asObj(about.structure).description),
    aboutDifferentiators: asLines(asObj(about.differentiators).items),
    requirements: asLines(recruitment.requirements),
    expectations: asLines(recruitment.expectations),
    eligibilityChecklist: asLines(recruitment.eligibilityChecklist),
    overrideActiveMembers: asNumStr(overrides.activeMembers),
    overrideTotalAchievements: asNumStr(overrides.totalAchievements),
    overrideTournamentsEntered: asNumStr(overrides.tournamentsEntered),
    overrideWins: asNumStr(overrides.wins),
    overrideMatchesPlayed: asNumStr(overrides.matchesPlayed),
    overrideWinRate: asNumStr(overrides.winRate),
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="type-mono-label text-silver">CONFIGURATION</p>
        <h1 className="type-h2 mt-1 text-white">Site Settings</h1>
      </div>

      <SiteSettingsForm initial={initial} />
    </div>
  );
}
