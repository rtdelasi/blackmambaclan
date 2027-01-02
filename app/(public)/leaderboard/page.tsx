import type { Metadata } from "next";
import { PageHeader } from "@/components/site/PageHeader";
import { Button, Container, EmptyState, Section } from "@/components/ui";

export const metadata: Metadata = {
  title: "Clan Leaderboard",
  description: "Internal match standings and player rankings.",
};

export default function LeaderboardPage() {
  return (
    <>
      <PageHeader
        eyebrow="RANKINGS"
        title="Clan Leaderboard"
        description="Live standings based on official clan matches, goals, and win rate."
      />
      <Section compact>
        <Container>
          <EmptyState
            title="Clan Leaderboard"
            description="No official match standings have been recorded yet."
            action={
              <Button href="/" variant="secondary" size="sm">
                Back to Home
              </Button>
            }
          />
        </Container>
      </Section>
    </>
  );
}
