import { ArrowRight, Shield, Target, Users } from "lucide-react";
import {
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
import type { SiteSettings } from "@/lib/queries/types";

const PILLARS = [
  {
    icon: Target,
    title: "Tactical Discipline",
    body: "Structured formations, pressing triggers, and opponent scouting before every bracket.",
  },
  {
    icon: Users,
    title: "Brotherhood",
    body: "Active co-op lobbies, internal scrims, and constructive VOD feedback across divisions.",
  },
  {
    icon: Shield,
    title: "Tournament Standard",
    body: "Verified match reporting, reliable lobby check-ins, and zero-drama leadership.",
  },
] as const;

export function AboutTeaser({ settings }: { settings: SiteSettings }) {
  return (
    <Section>
      <Container>
        <SectionHeader
          index="01"
          eyebrow="IDENTITY"
          title="Built Like a Pro Organization"
          description={settings.aboutSummary}
          action={
            <Button href="/about" variant="secondary" size="sm">
              About the Clan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          }
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <Reveal key={pillar.title} delay={idx * 0.06}>
                <Card className="h-full">
                  <CardHeader>
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border-strong bg-surface-3 text-white">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <CardTitle className="mt-4">{pillar.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-silver">
                    {pillar.body}
                  </CardContent>
                </Card>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
