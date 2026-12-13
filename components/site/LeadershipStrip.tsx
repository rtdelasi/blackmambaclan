import { ArrowRight } from "lucide-react";
import {
  Button,
  Container,
  Reveal,
  Section,
  SectionHeader,
} from "@/components/ui";
import { LeaderCard } from "@/components/site/LeaderCard";
import type { LeaderRecord } from "@/lib/queries/types";

export function LeadershipStrip({ leaders }: { leaders: LeaderRecord[] }) {
  if (leaders.length === 0) return null;

  return (
    <Section>
      <Container>
        <SectionHeader
          index="03"
          eyebrow="COMMAND"
          title="Clan Leadership"
          description="Structured command across tactics, recruitment, match-day selection, and operations."
          action={
            <Button href="/leadership" variant="secondary" size="sm">
              Meet Leadership
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {leaders.slice(0, 5).map((leader, idx) => (
            <Reveal key={leader.id} delay={idx * 0.05}>
              <LeaderCard leader={leader} spotlight={idx === 0} />
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
