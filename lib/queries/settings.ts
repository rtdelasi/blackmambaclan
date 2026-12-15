import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { DEMO_ABOUT_CONTENT } from "@/lib/demo/about";
import { DEMO_SITE_SETTINGS, DEMO_CLAN_STATS } from "@/lib/demo/site";
import { recruitmentContent } from "@/lib/demo/recruitment";
import { PUBLIC_CACHE_TAGS } from "@/lib/queries/cacheTags";
import { selectDataSource, throwQueryError } from "@/lib/queries/dataSource";
import type {
  AboutContent,
  ClanStats,
  RecruitmentContent,
  SiteSettings,
} from "@/lib/queries/types";
import { createPublicClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/types";

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  clanName: "BLACK MAMBA CLAN",
  slogan: "",
  motto: "",
  foundedYear: 2023,
  heroIntro: "The official home of the clan.",
  aboutSummary: "Clan information is being updated.",
  socialLinks: {},
  isDemo: false,
};

const DEFAULT_ABOUT_CONTENT: AboutContent = {
  status: "unavailable",
  isDemo: false,
  page: {
    eyebrow: "ABOUT",
    title: "About Black Mamba Clan",
    description: "Clan information is being updated.",
  },
  placeholderLabel: "",
  sections: {
    history: { index: "01", eyebrow: "OUR STORY", title: "Our history" },
    direction: { index: "02", eyebrow: "DIRECTION", title: "Mission & vision" },
    values: { index: "03", eyebrow: "THE STANDARD", title: "Our values" },
    organization: {
      index: "04",
      eyebrow: "ORGANIZATION",
      title: "How the clan is organized",
    },
    differentiators: {
      index: "05",
      eyebrow: "OUR EDGE",
      title: "What makes us different",
    },
  },
  history: [],
  origin: { title: "Our origin", body: "Information is being updated." },
  purpose: { title: "Our purpose", body: "Information is being updated." },
  mission: { title: "Our mission", body: "Information is being updated." },
  vision: { title: "Our vision", body: "Information is being updated." },
  values: { title: "Our values", items: [] },
  competitivePhilosophy: {
    title: "Competitive philosophy",
    body: "Information is being updated.",
  },
  culture: { title: "Our culture", body: "Information is being updated." },
  structure: {
    title: "How the clan is organized",
    description: "Information is being updated.",
  },
  differentiators: { title: "What makes us different", items: [] },
};

const DEFAULT_RECRUITMENT_CONTENT: RecruitmentContent = {
  isPlaceholder: false,
  isDemo: false,
  requirements: ["Recruitment requirements are being updated."],
  expectations: ["Recruitment expectations are being updated."],
  eligibilityChecklist: ["Review the application details before submitting."],
};

const siteSchema = z.object({
  clanName: z.string().default(DEFAULT_SITE_SETTINGS.clanName),
  slogan: z.string().default(DEFAULT_SITE_SETTINGS.slogan),
  motto: z.string().default(DEFAULT_SITE_SETTINGS.motto),
  foundedYear: z.number().int().default(DEFAULT_SITE_SETTINGS.foundedYear),
  heroIntro: z.string().default(DEFAULT_SITE_SETTINGS.heroIntro),
  aboutSummary: z.string().default(DEFAULT_SITE_SETTINGS.aboutSummary),
  isDemo: z.boolean().default(false),
});

const socialLinksSchema = z
  .object({
    instagram: z.string().optional(),
    tiktok: z.string().optional(),
    youtube: z.string().optional(),
    whatsapp: z.string().optional(),
    discord: z.string().optional(),
  })
  .default({});

const timelineItemSchema = z.object({
  date: z.string(),
  title: z.string(),
  description: z.string(),
});

const valueItemSchema = z.object({
  title: z.string(),
  description: z.string(),
});

const sectionSchema = (
  defaults: AboutContent["sections"]["history"],
) =>
  z.object({
    index: z.string().default(defaults.index),
    eyebrow: z.string().default(defaults.eyebrow),
    title: z.string().default(defaults.title),
  });

const aboutSchema = z.object({
  status: z.string().default(DEFAULT_ABOUT_CONTENT.status),
  isDemo: z.boolean().default(false),
  page: z
    .object({
      eyebrow: z.string().default(DEFAULT_ABOUT_CONTENT.page.eyebrow),
      title: z.string().default(DEFAULT_ABOUT_CONTENT.page.title),
      description: z.string().default(DEFAULT_ABOUT_CONTENT.page.description),
    })
    .default(DEFAULT_ABOUT_CONTENT.page),
  placeholderLabel: z
    .string()
    .default(DEFAULT_ABOUT_CONTENT.placeholderLabel),
  sections: z
    .object({
      history: sectionSchema(DEFAULT_ABOUT_CONTENT.sections.history).default(
        DEFAULT_ABOUT_CONTENT.sections.history,
      ),
      direction: sectionSchema(
        DEFAULT_ABOUT_CONTENT.sections.direction,
      ).default(DEFAULT_ABOUT_CONTENT.sections.direction),
      values: sectionSchema(DEFAULT_ABOUT_CONTENT.sections.values).default(
        DEFAULT_ABOUT_CONTENT.sections.values,
      ),
      organization: sectionSchema(
        DEFAULT_ABOUT_CONTENT.sections.organization,
      ).default(DEFAULT_ABOUT_CONTENT.sections.organization),
      differentiators: sectionSchema(
        DEFAULT_ABOUT_CONTENT.sections.differentiators,
      ).default(DEFAULT_ABOUT_CONTENT.sections.differentiators),
    })
    .default(DEFAULT_ABOUT_CONTENT.sections),
  history: z.array(timelineItemSchema).default([]),
  origin: z
    .object({
      title: z.string().default(DEFAULT_ABOUT_CONTENT.origin.title),
      body: z.string().default(DEFAULT_ABOUT_CONTENT.origin.body),
    })
    .default(DEFAULT_ABOUT_CONTENT.origin),
  purpose: z
    .object({
      title: z.string().default(DEFAULT_ABOUT_CONTENT.purpose.title),
      body: z.string().default(DEFAULT_ABOUT_CONTENT.purpose.body),
    })
    .default(DEFAULT_ABOUT_CONTENT.purpose),
  mission: z
    .object({
      title: z.string().default(DEFAULT_ABOUT_CONTENT.mission.title),
      body: z.string().default(DEFAULT_ABOUT_CONTENT.mission.body),
    })
    .default(DEFAULT_ABOUT_CONTENT.mission),
  vision: z
    .object({
      title: z.string().default(DEFAULT_ABOUT_CONTENT.vision.title),
      body: z.string().default(DEFAULT_ABOUT_CONTENT.vision.body),
    })
    .default(DEFAULT_ABOUT_CONTENT.vision),
  values: z
    .object({
      title: z.string().default(DEFAULT_ABOUT_CONTENT.values.title),
      items: z.array(valueItemSchema).default([]),
    })
    .default(DEFAULT_ABOUT_CONTENT.values),
  competitivePhilosophy: z
    .object({
      title: z
        .string()
        .default(DEFAULT_ABOUT_CONTENT.competitivePhilosophy.title),
      body: z.string().default(DEFAULT_ABOUT_CONTENT.competitivePhilosophy.body),
    })
    .default(DEFAULT_ABOUT_CONTENT.competitivePhilosophy),
  culture: z
    .object({
      title: z.string().default(DEFAULT_ABOUT_CONTENT.culture.title),
      body: z.string().default(DEFAULT_ABOUT_CONTENT.culture.body),
    })
    .default(DEFAULT_ABOUT_CONTENT.culture),
  structure: z
    .object({
      title: z.string().default(DEFAULT_ABOUT_CONTENT.structure.title),
      description: z
        .string()
        .default(DEFAULT_ABOUT_CONTENT.structure.description),
    })
    .default(DEFAULT_ABOUT_CONTENT.structure),
  differentiators: z
    .object({
      title: z.string().default(DEFAULT_ABOUT_CONTENT.differentiators.title),
      items: z.array(z.string()).default([]),
    })
    .default(DEFAULT_ABOUT_CONTENT.differentiators),
});

const recruitmentSchema = z.object({
  isPlaceholder: z.boolean().default(false),
  isDemo: z.boolean().default(false),
  requirements: z.array(z.string()).default([]),
  expectations: z.array(z.string()).default([]),
  eligibilityChecklist: z.array(z.string()).default([]),
});

const statsOverridesSchema = z.object({
  activeMembers: z.number().int().nonnegative().optional(),
  totalAchievements: z.number().int().nonnegative().optional(),
  tournamentsEntered: z.number().int().nonnegative().optional(),
  wins: z.number().int().nonnegative().optional(),
  matchesPlayed: z.number().int().nonnegative().optional(),
  winRate: z.number().min(0).max(100).optional(),
  isDemo: z.boolean().optional(),
});

type SettingsRow = { key: string; value: Json };

async function getSettingsRows(
  keys: string[],
): Promise<SettingsRow[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.settings);

  const { data, error } = await createPublicClient()
    .from("site_settings")
    .select("key,value")
    .in("key", keys);
  throwQueryError(error, "fetch site settings");
  return data ?? [];
}

function getSettingValue(rows: SettingsRow[], key: string) {
  return rows.find((row) => row.key === key)?.value;
}

function parseSetting<T>(
  schema: z.ZodType<T>,
  value: Json,
  key: string,
): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    console.error("Invalid site setting value.", { key });
    throw new Error(`The "${key}" site setting has an invalid shape.`);
  }
  return result.data;
}

async function getSiteSettingsFromDatabase(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.settings);

  const rows = await getSettingsRows(["site", "social_links"]);
  const siteValue = getSettingValue(rows, "site");
  const socialValue = getSettingValue(rows, "social_links");
  const site = siteValue
    ? parseSetting(siteSchema, siteValue, "site")
    : {
        clanName: DEFAULT_SITE_SETTINGS.clanName,
        slogan: DEFAULT_SITE_SETTINGS.slogan,
        motto: DEFAULT_SITE_SETTINGS.motto,
        foundedYear: DEFAULT_SITE_SETTINGS.foundedYear,
        heroIntro: DEFAULT_SITE_SETTINGS.heroIntro,
        aboutSummary: DEFAULT_SITE_SETTINGS.aboutSummary,
        isDemo: false,
      };
  const socialLinks = socialValue
    ? parseSetting(socialLinksSchema, socialValue, "social_links")
    : DEFAULT_SITE_SETTINGS.socialLinks;

  return { ...site, socialLinks, isDemo: site.isDemo };
}

export function getSiteSettings(): Promise<SiteSettings> {
  return selectDataSource(
    () => DEMO_SITE_SETTINGS,
    getSiteSettingsFromDatabase,
  );
}

async function getClanStatsFromDatabase(): Promise<ClanStats> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.stats, PUBLIC_CACHE_TAGS.settings);

  const client = createPublicClient();
  const [statsResult, settingRows] = await Promise.all([
    client
      .from("clan_stats")
      .select(
        "active_members,total_achievements,tournaments_entered,wins,matches_played",
      )
      .maybeSingle(),
    getSettingsRows(["stats_overrides"]),
  ]);
  throwQueryError(statsResult.error, "fetch clan statistics");

  const row = statsResult.data;
  const matchesPlayed = row?.matches_played ?? 0;
  const wins = row?.wins ?? 0;
  const overrideValue = getSettingValue(settingRows, "stats_overrides");
  const overrides = overrideValue
    ? parseSetting(statsOverridesSchema, overrideValue, "stats_overrides")
    : {};

  return {
    activeMembers: row?.active_members ?? 0,
    totalAchievements: row?.total_achievements ?? 0,
    tournamentsEntered: row?.tournaments_entered ?? 0,
    wins,
    matchesPlayed,
    winRate:
      matchesPlayed > 0 ? Math.round((wins / matchesPlayed) * 100) : 0,
    isDemo: false,
    ...overrides,
  };
}

export function getClanStats(): Promise<ClanStats> {
  return selectDataSource(() => DEMO_CLAN_STATS, getClanStatsFromDatabase);
}

async function getAboutContentFromDatabase(): Promise<AboutContent> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.settings);

  const rows = await getSettingsRows(["about"]);
  const value = getSettingValue(rows, "about");
  return value
    ? parseSetting(aboutSchema, value, "about")
    : DEFAULT_ABOUT_CONTENT;
}

export function getAboutContent(): Promise<AboutContent> {
  return selectDataSource(() => DEMO_ABOUT_CONTENT, getAboutContentFromDatabase);
}

async function getRecruitmentContentFromDatabase(): Promise<RecruitmentContent> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.settings);

  const rows = await getSettingsRows(["recruitment"]);
  const value = getSettingValue(rows, "recruitment");
  return value
    ? parseSetting(recruitmentSchema, value, "recruitment")
    : DEFAULT_RECRUITMENT_CONTENT;
}

export function getRecruitmentContent(): Promise<RecruitmentContent> {
  return selectDataSource(
    () => recruitmentContent,
    getRecruitmentContentFromDatabase,
  );
}
