import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Trophy } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import { Timeline } from "@/components/site/Timeline";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  EmptyState,
  Section,
  SectionHeader,
  Select,
  Skeleton,
} from "@/components/ui";
import {
  getAchievements,
  getMilestonesTimeline,
} from "@/lib/queries/achievements";
import type { AchievementCategory, AchievementWithMembers } from "@/lib/queries/types";
import { formatShortDate } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Hall of Fame",
  description:
    "Championships, individual honors, and milestones earned by Black Mamba Clan.",
  openGraph: {
    title: "Hall of Fame | Black Mamba Clan",
    description:
      "Championships, individual honors, and milestones earned by Black Mamba Clan.",
    images: [
      {
        url: "/brand/og-image.png",
        width: 1200,
        height: 630,
        alt: "BLACK MAMBA CLAN official crest",
      },
    ],
  },
};

const CATEGORIES = [
  "clan",
  "individual",
  "award",
  "milestone",
] as const satisfies readonly AchievementCategory[];

const CATEGORY_LABELS: Record<AchievementCategory, string> = {
  clan: "Clan",
  individual: "Individual",
  award: "Award",
  milestone: "Milestone",
};

type HallOfFamePageProps = {
  searchParams: Promise<{
    category?: string | string[];
    year?: string | string[];
  }>;
};

function firstValue(value?: string | string[]): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseCategory(value?: string): AchievementCategory | undefined {
  return CATEGORIES.find((category) => category === value);
}

function parseYear(value?: string): string | undefined {
  return value && /^\d{4}$/.test(value) ? value : undefined;
}

function AchievementCard({
  achievement,
  index,
}: {
  achievement: AchievementWithMembers;
  index: number;
}) {
  return (
    <Link
      href={`/hall-of-fame/${achievement.slug}`}
      className="block h-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Card
        interactive
        angled={index === 0}
        variant={index === 0 ? "featured" : "default"}
        className="flex h-full flex-col"
      >
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <Badge>{CATEGORY_LABELS[achievement.category]}</Badge>
            <Trophy className="h-4 w-4 text-silver" aria-hidden="true" />
          </div>
          <CardTitle className="mt-4">{achievement.title}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col justify-between gap-4">
          {achievement.description && (
            <p className="line-clamp-3 text-sm leading-relaxed text-silver">
              {achievement.description}
            </p>
          )}
          <p className="font-mono text-xs text-muted">
            {achievement.tournamentName ?? "Clan honor"}
            {achievement.achievedOn
              ? ` · ${formatShortDate(achievement.achievedOn)}`
              : ""}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function HallOfFamePage({
  searchParams,
}: HallOfFamePageProps) {
  return (
    <>
      <PageHeader
        eyebrow="SILVERWARE & HONORS"
        title="Hall of Fame"
        description="Championships, individual honors, and milestones earned by Black Mamba Clan."
      />
      <Suspense fallback={<HallOfFameSkeleton />}>
        <HallOfFameContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function HallOfFameSkeleton() {
  return (
    <Section compact surface="raised">
      <Container>
        <div role="status" aria-label="Loading Hall of Fame" className="space-y-4">
          <Skeleton className="h-20 w-full" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-64 w-full" />
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}

async function HallOfFameContent({
  searchParams,
}: HallOfFamePageProps) {
  const params = await searchParams;
  const category = parseCategory(firstValue(params.category));
  const year = parseYear(firstValue(params.year));
  const [allAchievements, filteredAchievements, featuredAchievements, milestones] =
    await Promise.all([
      getAchievements(),
      getAchievements({ category, year }),
      getAchievements({ featured: true }),
      getMilestonesTimeline(),
    ]);

  const years = Array.from(
    new Set(
      allAchievements.flatMap((achievement) =>
        achievement.achievedOn ? [achievement.achievedOn.slice(0, 4)] : [],
      ),
    ),
  ).sort((a, b) => b.localeCompare(a));
  const spotlight = featuredAchievements[0];
  const champions = Array.from(
    new Map(
      allAchievements
        .flatMap((achievement) => achievement.members)
        .map((member) => [member.slug, member]),
    ).values(),
  );

  return (
    <>
      <Section compact surface="raised">
        <Container>
          <Card variant="featured" className="flex items-center gap-4 p-5 sm:p-6">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-md border border-border-strong bg-surface-3">
              <Trophy className="h-5 w-5 text-white" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-muted">
                Trophies & honors recorded
              </p>
              <p className="mt-1 font-display text-3xl font-bold text-white">
                {allAchievements.length}
              </p>
            </div>
          </Card>
        </Container>
      </Section>

      {spotlight && (
        <Section>
          <Container>
            <SectionHeader
              index="01"
              eyebrow="CHAMPION SPOTLIGHT"
              title="The defining moment"
              description="A featured achievement from the clan's competitive record."
            />
            <Link
              href={`/hall-of-fame/${spotlight.slug}`}
              className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <Card
                interactive
                variant="featured"
                className="grid overflow-hidden md:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)]"
              >
                <div className="relative flex aspect-[16/10] items-center justify-center bg-surface-3 md:aspect-auto md:min-h-80">
                  {spotlight.imageUrl ? (
                    <Image
                      src={spotlight.imageUrl}
                      alt={`${spotlight.title} artwork`}
                      fill
                      sizes="(max-width: 768px) 100vw, 55vw"
                      className="object-cover"
                    />
                  ) : (
                    <Trophy
                      className="h-14 w-14 text-silver"
                      aria-hidden="true"
                    />
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-bg/70 to-transparent" />
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-8">
                  <Badge variant="accent" className="w-fit">
                    {CATEGORY_LABELS[spotlight.category]}
                  </Badge>
                  <h2 className="type-h2 mt-4 text-white">{spotlight.title}</h2>
                  {spotlight.description && (
                    <p className="mt-3 text-sm leading-relaxed text-silver sm:text-base">
                      {spotlight.description}
                    </p>
                  )}
                  <p className="mt-5 font-mono text-xs uppercase tracking-wider text-muted">
                    {spotlight.tournamentName ?? "Clan honor"}
                    {spotlight.achievedOn
                      ? ` · ${formatShortDate(spotlight.achievedOn)}`
                      : ""}
                  </p>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white">
                    View achievement
                    <Trophy className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
              </Card>
            </Link>
          </Container>
        </Section>
      )}

      <Section surface="raised">
        <Container>
          <SectionHeader
            index="02"
            eyebrow="THE ARCHIVE"
            title="Trophy Cabinet"
            description="Browse clan titles, individual honors, awards, and milestones."
          />

          {allAchievements.length > 0 && (
            <form
              method="get"
              className="mb-6 grid gap-3 rounded-lg border border-border bg-surface-2 p-4 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end"
            >
              <Select
                name="category"
                label="Category"
                defaultValue={category ?? ""}
                options={[
                  { value: "", label: "All categories" },
                  ...CATEGORIES.map((item) => ({
                    value: item,
                    label: CATEGORY_LABELS[item],
                  })),
                ]}
              />
              <Select
                name="year"
                label="Year"
                defaultValue={year ?? ""}
                options={[
                  { value: "", label: "All years" },
                  ...years.map((item) => ({ value: item, label: item })),
                ]}
              />
              <Button type="submit" variant="secondary" size="sm">
                Apply filters
              </Button>
              {(category || year) && (
                <Button href="/hall-of-fame" variant="ghost" size="sm">
                  Clear filters
                </Button>
              )}
            </form>
          )}

          <p aria-live="polite" className="mb-4 text-sm text-muted">
            {filteredAchievements.length}{" "}
            {filteredAchievements.length === 1 ? "honor" : "honors"}
            {category || year ? " match these filters." : " in the cabinet."}
          </p>

          {filteredAchievements.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredAchievements.map((achievement, index) => (
                <AchievementCard
                  key={achievement.id}
                  achievement={achievement}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title={
                allAchievements.length === 0
                  ? "No honors recorded yet"
                  : "No honors match these filters"
              }
              description={
                allAchievements.length === 0
                  ? "The clan's achievements will appear here as they are recorded."
                  : "Try another category or year to explore the archive."
              }
              action={
                category || year ? (
                  <Button href="/hall-of-fame" variant="secondary" size="sm">
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          )}
        </Container>
      </Section>

      {milestones.length > 0 && (
        <Section>
          <Container>
            <SectionHeader
              index="03"
              eyebrow="MILESTONES"
              title="The long game"
              description="Moments that mark the clan's progress beyond a single tournament."
            />
            <Timeline
              label="Clan milestones"
              items={milestones.map((item) => ({
                id: item.id,
                date: item.achievedOn
                  ? formatShortDate(item.achievedOn)
                  : "Date not recorded",
                title: item.title,
                description: item.description,
                href: `/hall-of-fame/${item.slug}`,
              }))}
            />
          </Container>
        </Section>
      )}

      {champions.length > 0 && (
        <Section surface="raised">
          <Container>
            <SectionHeader
              index="04"
              eyebrow="THE ROSTER"
              title="Champions"
              description="Players whose performances are part of the clan's honors."
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {champions.map((member) => (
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
    </>
  );
}
