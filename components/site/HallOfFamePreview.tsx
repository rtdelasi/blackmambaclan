import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Reveal,
  Section,
  SectionHeader,
} from "@/components/ui";
import type { AchievementRecord } from "@/lib/queries/types";
import { formatShortDate } from "@/lib/utils/format";

export function HallOfFamePreview({
  achievements,
}: {
  achievements: AchievementRecord[];
}) {
  if (achievements.length === 0) return null;

  return (
    <Section surface="raised">
      <Container>
        <SectionHeader
          index="04"
          eyebrow="SILVERWARE"
          title="Hall of Fame Highlights"
          description="Championship titles, individual honors, and competitive milestones."
          action={
            <Button href="/hall-of-fame" variant="secondary" size="sm">
              Hall of Fame
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          }
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {achievements.slice(0, 3).map((item, idx) => (
            <Reveal key={item.id} delay={idx * 0.06}>
              <Link
                href={`/hall-of-fame/${item.slug}`}
                className="block h-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Card
                  interactive
                  angled={idx === 0}
                  variant={idx === 0 ? "featured" : "default"}
                  className="flex h-full flex-col justify-between"
                >
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={idx === 0 ? "accent" : "outline"}>
                        {item.category}
                      </Badge>
                      <Trophy
                        className="h-4 w-4 text-silver"
                        aria-hidden="true"
                      />
                    </div>
                    <CardTitle className="mt-4">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {item.description && (
                      <p className="line-clamp-3 text-sm text-silver">
                        {item.description}
                      </p>
                    )}
                    <p className="font-mono text-xs text-muted">
                      {item.tournamentName ?? "Clan Milestone"}
                      {item.achievedOn
                        ? ` · ${formatShortDate(item.achievedOn)}`
                        : ""}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
