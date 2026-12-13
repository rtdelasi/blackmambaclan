import { DEMO_CLAN_STATS, DEMO_SITE_SETTINGS } from "@/lib/demo/site";
import type { ClanStats, SiteSettings } from "@/lib/queries/types";

export async function getSiteSettings(): Promise<SiteSettings> {
  return DEMO_SITE_SETTINGS;
}

export async function getClanStats(): Promise<ClanStats> {
  return DEMO_CLAN_STATS;
}
