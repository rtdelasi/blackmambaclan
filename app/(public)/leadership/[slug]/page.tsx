import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Container,
  Section,
} from "@/components/ui";
import {
  getAdjacentLeaders,
  getLeaderBySlug,
  getLeaderSlugs,
} from "@/lib/queries/leaders";
import { getMemberAchievements, getMemberById } from "@/lib/queries/members";
import { formatShortDate } from "@/lib/utils/format";
import { notFound } from "next/navigation";

type LeaderProfileProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = await getLeaderSlugs();
  if (slugs.length === 0) {
    return [{ slug: "__placeholder__" }];
  }
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: LeaderProfileProps): Promise<Metadata> {
  const { slug } = await params;
  if (slug === "__placeholder__") notFound();
  const leader = await getLeaderBySlug(slug);
  if (!leader) {
    return {
      title: "Leader not found",
      description: "This leadership profile is not available.",
    };
  }

  const description =
    leader.bio ??
    `${leader.alias} serves Black Mamba Clan as ${leader.position}.`;

  return {
    title: leader.alias,
    description,
    openGraph: {
      title: `${leader.alias} | Black Mamba Clan Leadership`,
      description,
    },
  };
}

export default async function LeaderProfilePage({
  params,
}: LeaderProfileProps) {
  const { slug } = await params;
  if (slug === "__placeholder__") notFound();
  const leader = await getLeaderBySlug(slug);
  if (!leader) notFound();

  const [adjacent, member] = await Promise.all([
    getAdjacentLeaders(leader.slug),
    leader.memberId ? getMemberById(leader.memberId) : Promise.resolve(null),
  ]);
  const achievements = member ? await getMemberAchievements(member.slug) : [];
  const biography = leader.bio?.trim();
  const responsibilities = leader.responsibilities.filter((item) =>
    item.trim(),
  );
  const experience = leader.experience?.trim();
  const statement = leader.statement?.trim();
  const hasProfileDetails = Boolean(
    biography ||
    responsibilities.length ||
    experience ||
    achievements.length ||
    statement ||
    adjacent.prev ||
    adjacent.next,
  );

  return (
    <>
      <Section surface="raised" className="border-b border-border">
        <Container>
          <Button href="/leadership" variant="ghost" size="sm" className="mb-6">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to leadership
          </Button>

          <div className="grid items-center gap-8 md:grid-cols-[minmax(12rem,18rem)_1fr] lg:gap-12">
            <div className="mx-auto w-full max-w-64 md:max-w-none">
              <Avatar
                src={leader.avatarUrl}
                alt={`${leader.alias} portrait`}
                name={leader.alias}
                shape="portrait"
                size="full"
                featured
              />
            </div>
            <div>
              <p className="type-mono-label text-silver">LEADERSHIP DOSSIER</p>
              <h1 className="type-h1 mt-2 break-words text-white">
                {leader.alias}
              </h1>
              <Badge variant="accent" className="mt-4">
                {leader.position}
              </Badge>
              {member && (
                <div className="mt-6">
                  <Button
                    href={`/players/${member.slug}`}
                    variant="secondary"
                    size="sm"
                  >
                    Player profile
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </Container>
      </Section>

      {hasProfileDetails && (
        <Section compact>
          <Container className="space-y-10">
            {biography && (
              <section aria-labelledby="leader-biography">
                <h2
                  id="leader-biography"
                  className="font-display text-2xl font-bold uppercase tracking-wide text-white"
                >
                  Biography
                </h2>
                <p className="mt-3 max-w-3xl leading-relaxed text-silver">
                  {biography}
                </p>
              </section>
            )}

            {responsibilities.length > 0 && (
              <section aria-labelledby="leader-responsibilities">
                <h2
                  id="leader-responsibilities"
                  className="font-display text-2xl font-bold uppercase tracking-wide text-white"
                >
                  Responsibilities
                </h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {responsibilities.map((responsibility) => (
                    <li
                      key={responsibility}
                      className="rounded-md border border-border bg-surface-2 p-4 text-silver"
                    >
                      {responsibility}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {experience && (
              <section aria-labelledby="leader-experience">
                <h2
                  id="leader-experience"
                  className="font-display text-2xl font-bold uppercase tracking-wide text-white"
                >
                  Gaming experience
                </h2>
                <p className="mt-3 max-w-3xl leading-relaxed text-silver">
                  {experience}
                </p>
              </section>
            )}

            {achievements.length > 0 && (
              <section aria-labelledby="leader-achievements">
                <h2
                  id="leader-achievements"
                  className="font-display text-2xl font-bold uppercase tracking-wide text-white"
                >
                  Achievements
                </h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {achievements.map((achievement) => (
                    <li key={achievement.id}>
                      <Link
                        href={`/hall-of-fame/${achievement.slug}`}
                        className="block h-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        <Card
                          interactive
                          className="h-full p-4 transition-colors hover:border-silver/50"
                        >
                          <h3 className="font-display text-lg font-bold uppercase tracking-wide text-white">
                            {achievement.title}
                          </h3>
                          <p className="mt-1 text-sm text-silver">
                            {achievement.tournamentName ??
                              (achievement.achievedOn
                                ? formatShortDate(achievement.achievedOn)
                                : "Clan honor")}
                          </p>
                        </Card>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {statement && (
              <blockquote className="border-l-4 border-silver bg-surface-1 px-5 py-5 sm:px-7">
                <p className="type-mono-label text-muted">PERSONAL STATEMENT</p>
                <p className="mt-3 font-display text-2xl font-bold leading-snug text-white sm:text-3xl">
                  “{statement}”
                </p>
              </blockquote>
            )}

            {(adjacent.prev || adjacent.next) && (
              <nav
                aria-label="Leadership profiles"
                className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between"
              >
                {adjacent.prev ? (
                  <Link
                    href={`/leadership/${adjacent.prev.slug}`}
                    className="inline-flex min-h-11 items-center gap-2 text-sm text-silver hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Previous: {adjacent.prev.alias}
                  </Link>
                ) : (
                  <span />
                )}
                {adjacent.next && (
                  <Link
                    href={`/leadership/${adjacent.next.slug}`}
                    className="inline-flex min-h-11 items-center justify-end gap-2 text-sm text-silver hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                  >
                    Next: {adjacent.next.alias}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </nav>
            )}
          </Container>
        </Section>
      )}
    </>
  );
}
