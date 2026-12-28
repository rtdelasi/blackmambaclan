"use server";

import { z } from "zod";
import type { AdminFormState } from "@/components/admin";
import { writeAuditEntry } from "@/lib/admin/audit";
import { revalidateAdminEntity } from "@/lib/admin/revalidate";
import { requireAdmin } from "@/lib/auth";
import type { Json } from "@/lib/supabase/types";
import {
  parseSiteSettingsFormData,
  siteSettingsFormSchema,
} from "@/lib/validation/settings";

function mapZodFieldErrors(error: z.ZodError): Record<string, string[]> {
  const flat = error.flatten().fieldErrors as Record<
    string,
    string[] | undefined
  >;
  const result: Record<string, string[]> = {};
  for (const [key, messages] of Object.entries(flat)) {
    if (Array.isArray(messages) && messages.length > 0) {
      result[key] = messages;
    }
  }
  return result;
}

export async function saveSiteSettingsAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const { supabase, userId } = await requireAdmin();

  const parsed = siteSettingsFormSchema.safeParse(
    parseSiteSettingsFormData(formData),
  );
  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: mapZodFieldErrors(parsed.error),
      message: "Please fix the highlighted fields.",
    };
  }

  const data = parsed.data;

  const { data: existingAboutRow } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "about")
    .maybeSingle();

  const existingAbout =
    existingAboutRow?.value &&
    typeof existingAboutRow.value === "object" &&
    !Array.isArray(existingAboutRow.value)
      ? (existingAboutRow.value as Record<string, unknown>)
      : {};

  const siteValue = {
    clanName: data.clanName,
    slogan: data.slogan,
    motto: data.motto,
    foundedYear: data.foundedYear,
    heroIntro: data.heroIntro,
    aboutSummary: data.aboutSummary,
    isDemo: false,
  };

  const socialLinksValue: Record<string, string> = {};
  if (data.socialInstagram) socialLinksValue.instagram = data.socialInstagram;
  if (data.socialTiktok) socialLinksValue.tiktok = data.socialTiktok;
  if (data.socialYoutube) socialLinksValue.youtube = data.socialYoutube;
  if (data.socialWhatsapp) socialLinksValue.whatsapp = data.socialWhatsapp;
  if (data.socialDiscord) socialLinksValue.discord = data.socialDiscord;

  const aboutValue = {
    ...existingAbout,
    status: "published",
    isDemo: false,
    origin: { title: "Our origin", body: data.aboutOrigin },
    purpose: { title: "Our purpose", body: data.aboutPurpose },
    mission: { title: "Our mission", body: data.aboutMission },
    vision: { title: "Our vision", body: data.aboutVision },
    competitivePhilosophy: {
      title: "Competitive philosophy",
      body: data.aboutPhilosophy,
    },
    culture: { title: "Our culture", body: data.aboutCulture },
    structure: {
      title: "How the clan is organized",
      description: data.aboutStructure,
    },
    differentiators: {
      title: "What makes us different",
      items: data.aboutDifferentiators,
    },
  };

  const recruitmentValue = {
    isPlaceholder: false,
    isDemo: false,
    requirements: data.requirements,
    expectations: data.expectations,
    eligibilityChecklist: data.eligibilityChecklist,
  };

  const statsOverridesValue: Record<string, number | boolean> = {
    isDemo: false,
  };
  if (data.overrideActiveMembers !== undefined) {
    statsOverridesValue.activeMembers = data.overrideActiveMembers;
  }
  if (data.overrideTotalAchievements !== undefined) {
    statsOverridesValue.totalAchievements = data.overrideTotalAchievements;
  }
  if (data.overrideTournamentsEntered !== undefined) {
    statsOverridesValue.tournamentsEntered = data.overrideTournamentsEntered;
  }
  if (data.overrideWins !== undefined) {
    statsOverridesValue.wins = data.overrideWins;
  }
  if (data.overrideMatchesPlayed !== undefined) {
    statsOverridesValue.matchesPlayed = data.overrideMatchesPlayed;
  }
  if (data.overrideWinRate !== undefined) {
    statsOverridesValue.winRate = data.overrideWinRate;
  }

  const now = new Date().toISOString();
  const rows: Array<{
    key: string;
    value: Json;
    updated_at: string;
  }> = [
    {
      key: "site",
      value: siteValue as Json,
      updated_at: now,
    },
    {
      key: "social_links",
      value: socialLinksValue as Json,
      updated_at: now,
    },
    {
      key: "about",
      value: aboutValue as Json,
      updated_at: now,
    },
    {
      key: "recruitment",
      value: recruitmentValue as Json,
      updated_at: now,
    },
    {
      key: "stats_overrides",
      value: statsOverridesValue as Json,
      updated_at: now,
    },
  ];

  const { error } = await supabase
    .from("site_settings")
    .upsert(rows, { onConflict: "key" });

  if (error) {
    return {
      status: "error",
      fieldErrors: {},
      message: "Could not save site settings.",
    };
  }

  await writeAuditEntry(supabase, {
    actorId: userId,
    action: "update",
    entity: "site_settings",
    details: { keys: rows.map((row) => row.key) },
  });

  revalidateAdminEntity("settings");
  return {
    status: "success",
    fieldErrors: {},
    message: "Site settings saved and public pages revalidated.",
  };
}
