import type { Metadata } from "next";
import { LeadershipHierarchy } from "@/components/site/LeadershipHierarchy";
import { LeaderCard } from "@/components/site/LeaderCard";
import { PageHeader } from "@/components/site/PageHeader";
import { Container, EmptyState, Section, SectionHeader } from "@/components/ui";
import { getLeaders } from "@/lib/queries/leaders";

export const metadata: Metadata = {
  title: "Leadership",
  description:
    "Meet the leaders directing Black Mamba Clan's competitive, tactical, and community operations.",
};

export default async function LeadershipPage() {
  const leaders = await getLeaders();
  const [spotlight, ...team] = leaders;

  return (
    <>
      <PageHeader
        eyebrow="COMMAND STRUCTURE"
        title="Clan Leadership"
        description="A clear chain of command keeps competition, recruitment, and operations moving with purpose."
      />

      <Section>
        <Container>
          {spotlight ? (
            <>
              <SectionHeader
                index="01"
                eyebrow="COMMAND"
                title="Leadership"
                description="The top-ranked leader sets direction; specialists carry it across the clan."
              />
              <LeaderCard leader={spotlight} spotlight />

              {team.length > 0 && (
                <section aria-labelledby="leadership-team" className="mt-12">
                  <h2
                    id="leadership-team"
                    className="mb-5 font-display text-2xl font-bold uppercase tracking-wide text-white"
                  >
                    Leadership team
                  </h2>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {team.map((leader) => (
                      <LeaderCard key={leader.id} leader={leader} />
                    ))}
                  </div>
                </section>
              )}

              <section
                aria-label="How the clan is run"
                className="mt-14 border-t border-border pt-10"
              >
                <SectionHeader
                  eyebrow="STRUCTURE"
                  title="How the clan is run"
                  description="A ranked command lead coordinates the active leadership team."
                  className="mb-6"
                />
                <LeadershipHierarchy leaders={leaders} />
              </section>
            </>
          ) : (
            <EmptyState
              title="Leadership roster unavailable"
              description="There are no active leaders to display right now."
            />
          )}
        </Container>
      </Section>
    </>
  );
}
