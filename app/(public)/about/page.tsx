import type { Metadata } from "next";
import { PageHeader } from "@/components/site/PageHeader";
import { LeadershipHierarchy } from "@/components/site/LeadershipHierarchy";
import { SnakeBackground } from "@/components/site/SnakeBackground";
import { Timeline } from "@/components/site/Timeline";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Reveal,
  Section,
  SectionHeader,
} from "@/components/ui";
import { DEMO_ABOUT_CONTENT } from "@/lib/demo/about";
import { getLeaders } from "@/lib/queries/leaders";

export const metadata: Metadata = {
  title: DEMO_ABOUT_CONTENT.page.title,
  description: DEMO_ABOUT_CONTENT.page.description,
  openGraph: {
    title: DEMO_ABOUT_CONTENT.page.title,
    description: DEMO_ABOUT_CONTENT.page.description,
  },
};

export default async function AboutPage() {
  const leaders = await getLeaders();

  return (
    <>
      <SnakeBackground opacity={0.025} segmentCount={36} speed={0.35} />
      <PageHeader {...DEMO_ABOUT_CONTENT.page} />

      <Section compact surface="raised">
        <Container>
          <Badge variant="outline">{DEMO_ABOUT_CONTENT.placeholderLabel}</Badge>
        </Container>
      </Section>

      <Section>
        <Container>
          <SectionHeader
            {...DEMO_ABOUT_CONTENT.sections.history}
          />
          <Timeline
            label={DEMO_ABOUT_CONTENT.sections.history.title}
            items={DEMO_ABOUT_CONTENT.history.map((item) => ({
              id: `${item.date}-${item.title}`,
              date: item.date,
              title: item.title,
              description: item.description,
            }))}
          />
        </Container>
      </Section>

      <Section surface="raised">
        <Container>
          <div className="grid gap-4 md:grid-cols-2">
            {[DEMO_ABOUT_CONTENT.origin, DEMO_ABOUT_CONTENT.purpose].map(
              (item) => (
                <Card key={item.title} className="h-full">
                  <CardHeader>
                    <CardTitle>{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm leading-relaxed text-silver">
                    {item.body}
                  </CardContent>
                </Card>
              ),
            )}
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <SectionHeader
            {...DEMO_ABOUT_CONTENT.sections.direction}
          />
          <div className="grid gap-4 md:grid-cols-2">
            {[DEMO_ABOUT_CONTENT.mission, DEMO_ABOUT_CONTENT.vision].map(
              (item, index) => (
                <Reveal key={item.title} delay={index * 0.06}>
                  <Card
                    variant={index === 0 ? "featured" : "default"}
                    className="h-full"
                  >
                    <CardHeader>
                      <CardTitle>{item.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="text-sm leading-relaxed text-silver">
                      {item.body}
                    </CardContent>
                  </Card>
                </Reveal>
              ),
            )}
          </div>
        </Container>
      </Section>

      <Section surface="raised">
        <Container>
          <SectionHeader
            {...DEMO_ABOUT_CONTENT.sections.values}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DEMO_ABOUT_CONTENT.values.items.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.05}>
                <Card className="h-full">
                  <CardHeader>
                    <CardTitle className="text-lg">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm leading-relaxed text-silver">
                    {item.description}
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <div className="grid gap-4 md:grid-cols-2">
            {[DEMO_ABOUT_CONTENT.competitivePhilosophy, DEMO_ABOUT_CONTENT.culture].map(
              (item) => (
                <Card key={item.title} className="h-full">
                  <CardHeader>
                    <CardTitle>{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm leading-relaxed text-silver">
                    {item.body}
                  </CardContent>
                </Card>
              ),
            )}
          </div>
        </Container>
      </Section>

      <Section surface="raised">
        <Container>
          <SectionHeader
            {...DEMO_ABOUT_CONTENT.sections.organization}
            description={DEMO_ABOUT_CONTENT.structure.description}
          />
          <LeadershipHierarchy leaders={leaders} />
        </Container>
      </Section>

      <Section>
        <Container>
          <SectionHeader
            {...DEMO_ABOUT_CONTENT.sections.differentiators}
          />
          <ul className="grid gap-3 md:grid-cols-3">
            {DEMO_ABOUT_CONTENT.differentiators.items.map((item, index) => (
              <li key={item} className="h-full">
                <Reveal delay={index * 0.06} className="h-full">
                  <div className="h-full rounded-lg border border-border bg-surface-2 p-5 text-sm leading-relaxed text-silver">
                    <span className="mb-3 block font-mono text-xs text-muted">
                      0{index + 1}
                    </span>
                    {item}
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
    </>
  );
}
