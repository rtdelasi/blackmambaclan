import type { ClanStats, SiteSettings } from "@/lib/queries/types";

export const DEMO_SITE_SETTINGS: SiteSettings = {
  clanName: "BLACK MAMBA CLAN",
  slogan: "STRIKE FIRST. STRIKE CLEAN.",
  motto: "Venomously Dominant",
  foundedYear: 2023,
  heroIntro:
    "An organized, competitive eFootball Mobile clan built on tactical discipline, individual mastery, and relentless execution.",
  aboutSummary:
    "Established in 2023, Black Mamba Clan brings together high-ranking mobile tacticians for clan wars, regional invitationals, and structured player development.",
  socialLinks: {
    whatsapp: "https://whatsapp.com",
    discord: "https://discord.com",
    youtube: "https://youtube.com",
    tiktok: "https://tiktok.com",
    instagram: "https://instagram.com",
  },
  isDemo: true,
};

export const DEMO_CLAN_STATS: ClanStats = {
  activeMembers: 12,
  totalAchievements: 6,
  tournamentsEntered: 14,
  wins: 112,
  matchesPlayed: 142,
  winRate: 79,
  isDemo: true,
};
