import { Suspense } from "react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/site/PageHeader";
import { PlayerCard } from "@/components/site/PlayerCard";
import { PlayerFilters } from "@/components/site/PlayerFilters";
import { PlayersSkeleton } from "@/components/site/PlayersSkeleton";
import { Button, Container, EmptyState, Section } from "@/components/ui";
import { getMemberRoles, getMembers } from "@/lib/queries/members";
import { buildMemberQueryString, parseMemberSearchParams } from "@/lib/utils/playerFilters";

export const metadata: Metadata = {
  title: "Roster",
  description: "Explore Black Mamba Clan players by username, role, and playstyle.",
};

type PlayersPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function PlayersPage({ searchParams }: PlayersPageProps) {
  return (
    <>
      <PageHeader
        eyebrow="FIRST TEAM & ACADEMY"
        title="Clan Roster"
        description="Meet the players representing Black Mamba Clan. Find your role model, scout a playstyle, and explore the squad."
      />
      <Suspense fallback={<PlayersSkeleton />}>
        <PlayersContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function PlayersContent({ searchParams }: PlayersPageProps) {
  const filters = parseMemberSearchParams(await searchParams);
  const [{ items, total }, roles] = await Promise.all([
    getMembers({ ...filters, pageSize: 12 }),
    getMemberRoles(),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / 12));
  const currentPage = Math.min(filters.page, pageCount);
  const firstResult = total === 0 ? 0 : (currentPage - 1) * 12 + 1;
  const lastResult = Math.min(currentPage * 12, total);

  return (
    <>
      <PlayerFilters roles={roles} />
      <Section compact>
        <Container>
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm text-silver" aria-live="polite">
              Showing {firstResult}–{lastResult} of {total}{" "}
              {total === 1 ? "player" : "players"}
            </p>
            <p className="type-mono-label text-muted">
              Page {currentPage} of {pageCount}
            </p>
          </div>

          {items.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                {items.map((member) => (
                  <PlayerCard key={member.id} member={member} />
                ))}
              </div>

              {pageCount > 1 && (
                <nav
                  aria-label="Roster pages"
                  className="mt-8 flex items-center justify-between gap-4"
                >
                  {currentPage > 1 ? (
                    <Button
                      href={`/players${buildMemberQueryString({
                        ...filters,
                        page: currentPage - 1,
                      })}`}
                      variant="secondary"
                    >
                      Previous
                    </Button>
                  ) : (
                    <span />
                  )}
                  {currentPage < pageCount && (
                    <Button
                      href={`/players${buildMemberQueryString({
                        ...filters,
                        page: currentPage + 1,
                      })}`}
                      variant="secondary"
                      className="ml-auto"
                    >
                      Next
                    </Button>
                  )}
                </nav>
              )}
            </>
          ) : (
            <EmptyState
              title="No players found"
              description="No players match those filters. Try another search or clear the filters to see the full roster."
              action={
                <Button href="/players" variant="secondary">
                  Clear filters
                </Button>
              }
            />
          )}
        </Container>
      </Section>
    </>
  );
}
