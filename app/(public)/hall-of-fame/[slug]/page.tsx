import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Trophy } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Section,
  SectionHeader,
} from "@/components/ui";
import {
  getAchievementBySlug,
  getAchievementSlugs,
  getAchievements,
  getTournamentBySlug,
  getTournamentSlugs,
  getTournaments,
} from "@/lib/queries/achievements";
import { getMedia } from "@/lib/queries/media";
import type {
  AchievementMemberRecord,
  AchievementWithMembers,
  MediaRecord,
  TournamentRecord,
} from "@/lib/queries/types";
import { formatShortDate } from "@/lib/utils/format";
import { notFound } from "next/navigation";

type HallOfFameDetailProps = {
  params: Promise<{ slug: string }>;
};

type HallOfFameEntry =
  | { kind: "achievement"; record: AchievementWithMembers }
  | { kind: "tournament"; record: TournamentRecord };

async function getEntry(slug: string): Promise<HallOfFameEntry | null> {
  const achievement = await getAchievementBySlug(slug);
  if (achievement) return { kind: "achievement", record: achievement };

  const tournament = await getTournamentBySlug(slug);
  return tournament ? { kind: "tournament", record: tournament } : null;
}

function getEntryTitle(entry: HallOfFameEntry): string {
  return entry.kind === "achievement" ? entry.record.title : entry.record.name;
}

function getEntryDescription(entry: HallOfFameEntry): string | null {
  return entry.record.description;
}

function getEntryImage(entry: HallOfFameEntry): string | null {
  return entry.kind === "achievement"
    ? entry.record.imageUrl
    : entry.record.coverUrl;
}

function getEntryDate(entry: HallOfFameEntry): string | null {
  return entry.kind === "achievement"
    ? entry.record.achievedOn
    : (entry.record.startsOn ?? entry.record.endsOn);
}

export async function generateStaticParams() {
  const [achievementSlugs, tournamentSlugs] = await Promise.all([
    getAchievementSlugs(),
    getTournamentSlugs(),
  ]);
  const slugs = Array.from(new Set([...achievementSlugs, ...tournamentSlugs]));
  if (slugs.length === 0) {
    return [{ slug: "__placeholder__" }];
  }
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: HallOfFameDetailProps): Promise<Metadata> {
  const { slug } = await params;
  if (slug === "__placeholder__") notFound();
  const entry = await getEntry(slug);
  if (!entry) {
    return {
      title: "Honor not found",
      description: "This Hall of Fame entry is not available.",
    };
  }

  const title = getEntryTitle(entry);
  const description =
    getEntryDescription(entry) ??
    `${title} is part of the Black Mamba Clan competitive record.`;
  const image = getEntryImage(entry);

  return {
    title,
    description,
    openGraph: {
      title: `${title} | Black Mamba Clan`,
      description,
      images: image ? [{ url: image }] : undefined,
    },
  };
}

function uniqueMembers(
  achievements: AchievementWithMembers[],
): AchievementMemberRecord[] {
  return Array.from(
    new Map(
      achievements
        .flatMap((achievement) => achievement.members)
        .map((member) => [member.slug, member]),
    ).values(),
  );
}

async function getRelatedMedia(
  tournamentId: string | null,
  members: AchievementMemberRecord[],
): Promise<MediaRecord[]> {
  const groups = tournamentId
    ? [await getMedia({ tournamentId, pageSize: 4 })]
    : await Promise.all(
        members.map((member) => getMedia({ memberId: member.id, pageSize: 4 })),
      );

  return Array.from(
    new Map(
      groups
        .flatMap((group) => group.items)
        .map((item) => [item.id, item]),
    ).values(),
  ).slice(0, 4);
}

export default async function HallOfFameDetailPage({
  params,
}: HallOfFameDetailProps) {
  const { slug } = await params;
  if (slug === "__placeholder__") notFound();
  const entry = await getEntry(slug);
  if (!entry) notFound();

  const [allAchievements, tournaments] = await Promise.all([
    getAchievements(),
    getTournaments(),
  ]);
  const relatedAchievements =
    entry.kind === "tournament"
      ? allAchievements.filter(
          (achievement) => achievement.tournamentId === entry.record.id,
        )
      : [];
  const members =
    entry.kind === "achievement"
      ? entry.record.members
      : uniqueMembers(relatedAchievements);
  const tournament =
    entry.kind === "tournament"
      ? entry.record
      : tournaments.find(
          (item) => item.id === entry.record.tournamentId,
        ) ?? null;
  const media = await getRelatedMedia(
    entry.kind === "tournament" ? entry.record.id : entry.record.tournamentId,
    members,
  );
  const title = getEntryTitle(entry);
  const description = getEntryDescription(entry);
  const image = getEntryImage(entry);
  const date = getEntryDate(entry);
  const eyebrow =
    entry.kind === "achievement"
      ? `${entry.record.category} honor`
      : "Tournament record";

  return (
    <>
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description ?? undefined}
      />

      <Section surface="raised" className="border-b border-border">
        <Container>
          <Button
            href="/hall-of-fame"
            variant="ghost"
            size="sm"
            className="mb-6"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Hall of Fame
          </Button>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)] lg:items-start lg:gap-12">
            <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-lg border border-border-strong bg-surface-3">
              {image ? (
                <Image
                  src={image}
                  alt={`${title} artwork`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover"
                />
              ) : (
                <Trophy className="h-14 w-14 text-silver" aria-hidden="true" />
              )}
            </div>

            <div className="space-y-6">
              {entry.kind === "achievement" ? (
                <Badge variant="accent">{entry.record.category}</Badge>
              ) : (
                entry.record.result && (
                  <Badge variant="accent">{entry.record.result}</Badge>
                )
              )}

              {date && (
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-muted">
                    {entry.kind === "tournament" && entry.record.startsOn
                      ? "Tournament date"
                      : "Achieved"}
                  </p>
                  <p className="mt-1 text-sm text-silver">
                    {formatShortDate(date)}
                    {entry.kind === "tournament" &&
                      entry.record.startsOn &&
                      entry.record.endsOn &&
                      entry.record.startsOn !== entry.record.endsOn &&
                      ` – ${formatShortDate(entry.record.endsOn)}`}
                  </p>
                </div>
              )}

              {entry.kind === "tournament" && entry.record.organizer && (
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-muted">
                    Organizer
                  </p>
                  <p className="mt-1 text-sm text-silver">
                    {entry.record.organizer}
                  </p>
                </div>
              )}

              {tournament && entry.kind === "achievement" && (
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-muted">
                    Tournament
                  </p>
                  <Link
                    href={`/hall-of-fame/${tournament.slug}`}
                    className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-white underline decoration-border-strong underline-offset-4 hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                  >
                    {tournament.name}
                  </Link>
                </div>
              )}
              {!tournament &&
                entry.kind === "achievement" &&
                entry.record.tournamentName && (
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-muted">
                      Tournament
                    </p>
                    <p className="mt-1 text-sm text-silver">
                      {entry.record.tournamentName}
                    </p>
                  </div>
                )}

              {entry.kind === "tournament" && relatedAchievements.length > 0 && (
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-muted">
                    Honors from this tournament
                  </p>
                  <ul className="mt-2 space-y-2">
                    {relatedAchievements.map((achievement) => (
                      <li key={achievement.id}>
                        <Link
                          href={`/hall-of-fame/${achievement.slug}`}
                          className="text-sm text-silver underline decoration-border-strong underline-offset-4 hover:text-white hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                          {achievement.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </Container>
      </Section>

      {members.length > 0 && (
        <Section>
          <Container>
            <SectionHeader
              index="01"
              eyebrow="THE SQUAD"
              title="Members involved"
              description="Players linked to this achievement in the clan record."
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {members.map((member) => (
                <Link
                  key={member.slug}
                  href={`/players/${member.slug}`}
                  className="flex min-w-0 items-center gap-3 rounded-lg border border-border bg-surface-2 p-3 transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-4"
                >
                  <Avatar
                    src={member.avatarUrl}
                    alt={`${member.username} portrait`}
                    name={member.username}
                    size="sm"
                  />
                  <span className="truncate text-sm font-semibold text-white">
                    {member.username}
                  </span>
                </Link>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {media.length > 0 && (
        <Section surface="raised">
          <Container>
            <SectionHeader
              index="02"
              eyebrow="MATCHDAY MEDIA"
              title="Related media"
              description="Clips and images associated with this honor."
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {media.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block h-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Card interactive className="h-full overflow-hidden">
                    <div className="relative flex aspect-video items-center justify-center bg-surface-3">
                      {item.thumbnailUrl ? (
                        <Image
                          src={item.thumbnailUrl}
                          alt=""
                          fill
                          sizes="(max-width: 640px) 100vw, 25vw"
                          className="object-cover"
                        />
                      ) : (
                        <Trophy
                          className="h-8 w-8 text-silver"
                          aria-hidden="true"
                        />
                      )}
                      {item.kind === "video" && (
                        <span className="absolute rounded-full border border-white/60 bg-bg/70 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-white">
                          Video
                        </span>
                      )}
                    </div>
                    <CardHeader>
                      <CardTitle className="text-base">{item.title}</CardTitle>
                    </CardHeader>
                    {item.caption && (
                      <CardContent className="line-clamp-3 text-sm text-silver">
                        {item.caption}
                      </CardContent>
                    )}
                    <span className="sr-only">Opens in a new tab</span>
                  </Card>
                </a>
              ))}
            </div>
          </Container>
        </Section>
      )}

    </>
  );
}
