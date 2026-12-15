export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type TableDefinition<Row, Required extends keyof Row> = {
  Row: Row;
  Insert: Pick<Row, Required> & Partial<Omit<Row, Required>>;
  Update: Partial<Row>;
  Relationships: [];
};

type AdminRole = "editor" | "admin" | "super_admin";
type MemberStatus = "active" | "inactive" | "alumni";
type ApplicationStatus =
  | "new"
  | "reviewing"
  | "accepted"
  | "rejected"
  | "waitlisted";
type MediaKind = "image" | "video";
type Playstyle =
  | "possession"
  | "quick_counter"
  | "long_ball_counter"
  | "out_wide"
  | "long_ball";

type AdminProfileRow = {
  user_id: string;
  display_name: string;
  role: AdminRole;
  created_at: string;
};

type MemberRow = {
  id: string;
  slug: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  clan_role: string | null;
  bio: string | null;
  playstyle: Playstyle | null;
  favorite_formation: string | null;
  efootball_id: string | null;
  show_game_id: boolean;
  device: string | null;
  team_strength: number | null;
  division: string | null;
  social_links: Json;
  status: MemberStatus;
  is_featured: boolean;
  is_verified: boolean;
  is_gamer_of_month: boolean;
  joined_at: string | null;
  sort_order: number;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
};

type LeaderRow = {
  id: string;
  slug: string;
  alias: string;
  full_name: string | null;
  avatar_url: string | null;
  position: string;
  bio: string | null;
  responsibilities: string[];
  experience: string | null;
  statement: string | null;
  member_id: string | null;
  sort_order: number;
  is_active: boolean;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
};

type TournamentRow = {
  id: string;
  slug: string;
  name: string;
  organizer: string | null;
  starts_on: string | null;
  ends_on: string | null;
  result: string | null;
  description: string | null;
  cover_url: string | null;
  is_published: boolean;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
};

type AchievementRow = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  achieved_on: string | null;
  category: string;
  tournament_id: string | null;
  image_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
};

type MemberAchievementRow = {
  member_id: string;
  achievement_id: string;
};

type MatchRow = {
  id: string;
  tournament_id: string | null;
  member_id: string | null;
  opponent: string;
  our_score: number;
  their_score: number;
  played_on: string;
  notes: string | null;
  is_demo: boolean;
  created_at: string;
};

type MediaRow = {
  id: string;
  kind: MediaKind;
  title: string;
  caption: string | null;
  url: string;
  thumbnail_url: string | null;
  tournament_id: string | null;
  member_id: string | null;
  tags: string[];
  is_published: boolean;
  is_demo: boolean;
  created_at: string;
};

type AnnouncementRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string;
  cover_url: string | null;
  is_pinned: boolean;
  is_published: boolean;
  publish_at: string | null;
  author_id: string | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
};

type ApplicationRow = {
  id: string;
  gaming_username: string;
  efootball_id: string | null;
  contact_whatsapp: string;
  contact_email: string | null;
  country: string | null;
  competitive_level: string;
  division: string | null;
  team_strength: number | null;
  preferred_playstyle: Playstyle | null;
  preferred_formation: string | null;
  experience: string | null;
  why_join: string | null;
  extra_info: string | null;
  status: ApplicationStatus;
  reviewer_notes: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  ip_hash: string | null;
  is_demo: boolean;
  created_at: string;
};

type SiteSettingRow = {
  key: string;
  value: Json;
  updated_at: string;
};

type AuditLogRow = {
  id: number;
  actor_id: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  details: Json | null;
  created_at: string;
};

export interface Database {
  public: {
    Tables: {
      admin_profiles: TableDefinition<AdminProfileRow, "user_id" | "display_name">;
      members: TableDefinition<MemberRow, "slug" | "username">;
      leaders: TableDefinition<LeaderRow, "slug" | "alias" | "position">;
      tournaments: TableDefinition<TournamentRow, "slug" | "name">;
      achievements: TableDefinition<AchievementRow, "slug" | "title">;
      member_achievements: TableDefinition<
        MemberAchievementRow,
        "member_id" | "achievement_id"
      >;
      matches: TableDefinition<
        MatchRow,
        "opponent" | "our_score" | "their_score" | "played_on"
      >;
      media: TableDefinition<MediaRow, "kind" | "title" | "url">;
      announcements: TableDefinition<
        AnnouncementRow,
        "slug" | "title" | "body"
      >;
      applications: TableDefinition<
        ApplicationRow,
        "gaming_username" | "contact_whatsapp" | "competitive_level"
      >;
      site_settings: TableDefinition<SiteSettingRow, "key" | "value">;
      audit_log: TableDefinition<AuditLogRow, "action" | "entity">;
    };
    Views: {
      clan_stats: {
        Row: {
          active_members: number | null;
          total_achievements: number | null;
          tournaments_entered: number | null;
          wins: number | null;
          matches_played: number | null;
        };
        Relationships: [];
      };
      member_leaderboard: {
        Row: {
          member_id: string | null;
          slug: string | null;
          username: string | null;
          avatar_url: string | null;
          played: number | null;
          wins: number | null;
          draws: number | null;
          losses: number | null;
          goals_for: number | null;
          goals_against: number | null;
        };
        Relationships: [];
      };
    };
    Functions: Record<string, never>;
    Enums: {
      admin_role: AdminRole;
      member_status: MemberStatus;
      app_status: ApplicationStatus;
      media_kind: MediaKind;
      playstyle: Playstyle;
    };
    CompositeTypes: Record<string, never>;
  };
}

export type TableRow<Name extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][Name]["Row"];
