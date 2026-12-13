import { AboutTeaser } from "@/components/site/AboutTeaser";
import { FeaturedPlayers } from "@/components/site/FeaturedPlayers";
import { HallOfFamePreview } from "@/components/site/HallOfFamePreview";
import { Hero } from "@/components/site/Hero";
import { LeadershipStrip } from "@/components/site/LeadershipStrip";
import { MediaPreview } from "@/components/site/MediaPreview";
import { NewsPreview } from "@/components/site/NewsPreview";
import { RecruitBanner } from "@/components/site/RecruitBanner";
import { StatsStrip } from "@/components/site/StatsStrip";
import { getAchievements } from "@/lib/queries/achievements";
import { getLeaders } from "@/lib/queries/leaders";
import { getFeaturedMedia } from "@/lib/queries/media";
import { getFeaturedMembers } from "@/lib/queries/members";
import { getAnnouncements } from "@/lib/queries/news";
import { getClanStats, getSiteSettings } from "@/lib/queries/site";

export default async function HomePage() {
  const [
    settings,
    stats,
    featuredMembers,
    leaders,
    achievements,
    announcements,
    media,
  ] = await Promise.all([
    getSiteSettings(),
    getClanStats(),
    getFeaturedMembers(),
    getLeaders(),
    getAchievements({ featured: true }),
    getAnnouncements(3),
    getFeaturedMedia(4),
  ]);

  return (
    <>
      <Hero settings={settings} />
      <StatsStrip stats={stats} />
      <AboutTeaser settings={settings} />
      <FeaturedPlayers members={featuredMembers} />
      <LeadershipStrip leaders={leaders} />
      <HallOfFamePreview achievements={achievements} />
      <NewsPreview announcements={announcements} />
      <MediaPreview items={media} />
      <RecruitBanner />
    </>
  );
}
