import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import {
  Badge,
  Button,
  Container,
  Section,
  Skeleton,
  StatTile,
} from "@/components/ui";
import { Avatar } from "@/components/ui/Avatar";
import { FormationPitch } from "@/components/site/FormationPitch";
import { getMemberAchievements, getMemberBySlug, getMemberSlugs, getAdjacentMembers } from "@/lib/queries/members";
import type { AchievementRecord, SocialLinks } from "@/lib/queries/types";
import { formatDivision, formatPlaystyle, formatShortDate } from "@/lib/utils/format";
import { notFound } from "next/navigation";

type PlayerProfileProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await getMemberSlugs();
  if (slugs.length === 0) {
    return [{ slug: "__placeholder__" }];
  }
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PlayerProfileProps): Promise<Metadata> {
  const { slug } = await params;
  if (slug === "__placeholder__") notFound();
  const member = await getMemberBySlug(slug);
  if (!member) {
    return {
      title: "Player not found",
      description: "This player profile is not available.",
    };
  }

  const description =
    member.bio ??
    `${member.username} represents Black Mamba Clan as a ${member.clanRole ?? "clan member"}.`;
  const title = `${member.username} | Black Mamba Clan`;

  return {
    title: member.username,
    description,
    openGraph: { title, description },
  };
}

function safeSocialUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

const SOCIAL_LABELS: Record<keyof SocialLinks, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
  whatsapp: "WhatsApp",
  discord: "Discord",
};
const SOCIAL_PLATFORMS = [
  "instagram",
  "tiktok",
  "youtube",
  "whatsapp",
  "discord",
] as const;

function AchievementLink({ achievement }: { achievement: AchievementRecord }) {
  return (
    <li>
      <Link
        href={`/hall-of-fame/${achievement.slug}`}
        className="group flex flex-col gap-1 rounded-md border border-border bg-surface-2 p-4 transition-colors hover:border-silver/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:flex-row sm:items-center sm:justify-between"
      >
        <span>
          <span className="block font-display text-lg font-bold uppercase tracking-wide text-white group-hover:text-silver">
            {achievement.title}
          </span>
          <span className="mt-1 block text-sm text-silver">
            {achievement.tournamentName ??
              (achievement.achievedOn
                ? formatShortDate(achievement.achievedOn)
                : "Clan honor")}
          </span>
        </span>
        <Badge>{achievement.category}</Badge>
      </Link>
    </li>
  );
}

export default function PlayerProfilePage({
  params,
}: PlayerProfileProps) {
  return (
    <Suspense fallback={<PlayerProfileFallback />}>
      <PlayerProfileContent params={params} />
    </Suspense>
  );
}

function PlayerProfileFallback() {
  return (
    <Section surface="raised" className="border-b border-border">
      <Container>
        <Skeleton className="mb-6 h-9 w-36" />
        <div className="grid gap-8 md:grid-cols-[14rem_1fr]">
          <Skeleton className="aspect-[4/5] w-full rounded-lg" />
          <div className="space-y-4">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </Container>
    </Section>
  );
}

async function PlayerProfileContent({
  params,
}: PlayerProfileProps) {
  const { slug } = await params;
  if (slug === "__placeholder__") notFound();
  const member = await getMemberBySlug(slug);
  if (!member) notFound();

  const [achievements, adjacent] = await Promise.all([
    getMemberAchievements(member.slug),
    getAdjacentMembers(member.slug),
  ]);
  const trophies = achievements.filter(
    (achievement) => achievement.category === "clan",
  );
  const statusVariant =
    member.status === "active"
      ? "success"
      : member.status === "inactive"
        ? "outline"
        : "default";
  const socialLinks = SOCIAL_PLATFORMS.flatMap((platform) => {
    const url = safeSocialUrl(member.socialLinks[platform]);
    if (!url) return [];
    return [{ label: SOCIAL_LABELS[platform], url }];
  });

  return (
    <>
      <Section surface="raised" className="border-b border-border">
        <Container>
          <Button href="/players" variant="ghost" size="sm" className="mb-6">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to roster
          </Button>

          <div className="grid items-center gap-8 md:grid-cols-[minmax(12rem,18rem)_1fr] lg:gap-12">
            <div className="mx-auto w-full max-w-64 md:max-w-none">
              <Avatar
                src={member.avatarUrl}
                alt={`${member.username} portrait`}
                name={member.username}
                shape="portrait"
                size="full"
                featured={member.isFeatured}
              />
            </div>
            <div>
              <p className="type-mono-label text-silver">PLAYER DOSSIER</p>
              <h1 className="type-h1 mt-2 break-words text-white">
                {member.username}
              </h1>
              <p className="mt-2 text-lg text-silver">
                {member.clanRole ?? "Black Mamba Clan"}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Badge variant={statusVariant}>{member.status}</Badge>
                {member.isFeatured && <Badge variant="accent">Featured</Badge>}
                {member.isVerified && (
                  <Badge variant="outline">Verified member</Badge>
                )}
              </div>
              <p className="mt-5 text-sm text-muted">
                Joined{" "}
                {member.joinedAt
                  ? formatShortDate(member.joinedAt)
                  : "date not listed"}
              </p>
            </div>
          </div>
        </Container>
      </Section>

      <Section compact>
        <Container className="space-y-10">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile
              label="Team strength"
              value={
                member.teamStrength
                  ? member.teamStrength.toLocaleString()
                  : "—"
              }
            />
            <StatTile
              label="Division"
              value={formatDivision(member.division) ?? "—"}
            />
            <StatTile
              label="Playstyle"
              value={formatPlaystyle(member.playstyle)}
            />
            <StatTile
              label="Favorite formation"
              value={member.favoriteFormation ?? "—"}
            />
          </div>

          {member.favoriteFormation && (
            <div className="flex flex-col items-center gap-4 rounded-lg border border-border bg-surface-1 p-5 sm:flex-row sm:justify-center sm:gap-8">
              <div className="text-center sm:text-left">
                <p className="type-mono-label text-muted">Tactical shape</p>
                <p className="mt-1 font-display text-xl font-bold uppercase text-white">
                  {member.favoriteFormation}
                </p>
              </div>
              <FormationPitch formation={member.favoriteFormation} />
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
            <section aria-labelledby="player-bio">
              <h2
                id="player-bio"
                className="font-display text-2xl font-bold uppercase tracking-wide text-white"
              >
                Player bio
              </h2>
              <p className="mt-3 max-w-3xl leading-relaxed text-silver">
                {member.bio ?? "This player has not added a bio yet."}
              </p>
              {member.showGameId && member.efootballId && (
                <p className="mt-4 text-sm text-muted">
                  eFootball ID{" "}
                  <span className="font-mono text-silver">
                    {member.efootballId}
                  </span>
                </p>
              )}
            </section>

            {socialLinks.length > 0 && (
              <section aria-labelledby="player-socials">
                <h2
                  id="player-socials"
                  className="font-display text-2xl font-bold uppercase tracking-wide text-white"
                >
                  Find the player
                </h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {socialLinks.map(({ label, url }) => (
                    <li key={label}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border-strong bg-surface-2 px-4 text-sm text-white transition-colors hover:border-silver focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        {label}
                        <ExternalLink
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <section aria-labelledby="player-trophies">
            <h2
              id="player-trophies"
              className="font-display text-2xl font-bold uppercase tracking-wide text-white"
            >
              Trophies
            </h2>
            {trophies.length > 0 ? (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {trophies.map((achievement) => (
                  <AchievementLink
                    key={achievement.id}
                    achievement={achievement}
                  />
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted">
                No trophies have been recorded for this player yet.
              </p>
            )}
          </section>

          <section aria-labelledby="player-achievements">
            <h2
              id="player-achievements"
              className="font-display text-2xl font-bold uppercase tracking-wide text-white"
            >
              Achievements & honors
            </h2>
            {achievements.length > 0 ? (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {achievements.map((achievement) => (
                  <AchievementLink
                    key={achievement.id}
                    achievement={achievement}
                  />
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted">
                No published achievements have been linked to this player yet.
              </p>
            )}
          </section>

          {(adjacent.prev || adjacent.next) && (
            <nav
              aria-label="Player profiles"
              className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between"
            >
              {adjacent.prev ? (
                <Link
                  href={`/players/${adjacent.prev.slug}`}
                  className="inline-flex min-h-11 items-center gap-2 text-sm text-silver hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Previous: {adjacent.prev.username}
                </Link>
              ) : (
                <span />
              )}
              {adjacent.next && (
                <Link
                  href={`/players/${adjacent.next.slug}`}
                  className="inline-flex min-h-11 items-center justify-end gap-2 text-sm text-silver hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  Next: {adjacent.next.username}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </nav>
          )}
        </Container>
      </Section>
    </>
  );
}
