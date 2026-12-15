export type Playstyle =
  | "possession"
  | "quick_counter"
  | "long_ball_counter"
  | "out_wide"
  | "long_ball";

export type MemberStatus = "active" | "inactive" | "alumni";

export type AchievementCategory = "clan" | "individual" | "milestone" | "award";

export type MediaKind = "image" | "video";

export interface SocialLinks {
  instagram?: string;
  tiktok?: string;
  youtube?: string;
  whatsapp?: string;
  discord?: string;
}

export interface MemberRecord {
  id: string;
  slug: string;
  username: string;
  avatarUrl: string | null;
  clanRole: string | null;
  bio: string | null;
  playstyle: Playstyle | null;
  favoriteFormation: string | null;
  efootballId: string | null;
  showGameId: boolean;
  device: string | null;
  teamStrength: number | null;
  division: string | null;
  socialLinks: SocialLinks;
  status: MemberStatus;
  isFeatured: boolean;
  isVerified: boolean;
  isGamerOfMonth: boolean;
  joinedAt: string | null;
  sortOrder: number;
  isDemo: boolean;
}

export interface LeaderRecord {
  id: string;
  slug: string;
  alias: string;
  avatarUrl: string | null;
  position: string;
  bio: string | null;
  responsibilities: string[];
  experience: string | null;
  statement: string | null;
  memberId: string | null;
  sortOrder: number;
  isActive: boolean;
  isDemo: boolean;
}

export interface TournamentRecord {
  id: string;
  slug: string;
  name: string;
  organizer: string | null;
  startsOn: string | null;
  endsOn: string | null;
  result: string | null;
  description: string | null;
  coverUrl: string | null;
  isPublished: boolean;
  isDemo: boolean;
}

export interface AchievementRecord {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  achievedOn: string | null;
  category: AchievementCategory;
  tournamentId: string | null;
  tournamentName?: string | null;
  imageUrl: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  memberSlugs: string[];
  isDemo: boolean;
}

export type AchievementMemberRecord = Pick<
  MemberRecord,
  "id" | "slug" | "username" | "avatarUrl"
>;

export interface AchievementWithMembers extends AchievementRecord {
  members: AchievementMemberRecord[];
}

export interface MediaRecord {
  id: string;
  kind: MediaKind;
  title: string;
  caption: string | null;
  url: string;
  thumbnailUrl: string | null;
  tournamentId: string | null;
  memberId: string | null;
  tags: string[];
  isPublished: boolean;
  createdAt: string;
  isDemo: boolean;
  embedUrl?: string | null;
  relatedTournament?: Pick<TournamentRecord, "id" | "slug" | "name"> | null;
  relatedMember?: Pick<MemberRecord, "slug" | "username"> | null;
}

export interface AnnouncementRecord {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string;
  coverUrl: string | null;
  isPinned: boolean;
  isPublished: boolean;
  publishAt: string | null;
  createdAt: string;
  isDemo: boolean;
}

export interface ClanStats {
  activeMembers: number;
  totalAchievements: number;
  tournamentsEntered: number;
  wins: number;
  matchesPlayed: number;
  winRate: number;
  isDemo: boolean;
}

export interface SiteSettings {
  clanName: string;
  slogan: string;
  motto: string;
  foundedYear: number;
  heroIntro: string;
  aboutSummary: string;
  socialLinks: SocialLinks;
  isDemo: boolean;
}
