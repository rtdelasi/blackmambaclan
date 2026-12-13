import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Container,
  Reveal,
  Section,
  SectionHeader,
} from "@/components/ui";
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
              <Link
                href={`/leadership/${leader.slug}`}
                className="block h-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Card
                  interactive
                  variant={idx === 0 ? "featured" : "default"}
                  className="flex h-full flex-col justify-between p-5"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={leader.avatarUrl}
                        alt={leader.alias}
                        name={leader.alias}
                        size="md"
                        featured={idx === 0}
                      />
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-lg font-bold tracking-wide text-white uppercase">
                          {leader.alias}
                        </h3>
                        <Badge
                          variant={idx === 0 ? "accent" : "default"}
                          className="mt-1"
                        >
                          {leader.position}
                        </Badge>
                      </div>
                    </div>
                    {leader.statement && (
                      <p className="mt-4 line-clamp-3 text-xs leading-relaxed text-silver">
                        “{leader.statement}”
                      </p>
                    )}
                  </div>
                </Card>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
