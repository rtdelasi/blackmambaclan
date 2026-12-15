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
import { getAboutContent } from "@/lib/queries/settings";
import { getLeaders } from "@/lib/queries/leaders";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getAboutContent();
  return {
    title: content.page.title,
    description: content.page.description,
    openGraph: {
      title: content.page.title,
      description: content.page.description,
    },
  };
}

export default async function AboutPage() {
  const [content, leaders] = await Promise.all([
    getAboutContent(),
    getLeaders(),
  ]);

  return (
    <>
      <SnakeBackground opacity={0.025} segmentCount={36} speed={0.35} />
      <PageHeader {...content.page} />

      {content.placeholderLabel && (
        <Section compact surface="raised">
          <Container>
            <Badge variant="outline">{content.placeholderLabel}</Badge>
          </Container>
        </Section>
      )}

      <Section>
        <Container>
          <SectionHeader {...content.sections.history} />
          <Timeline
            label={content.sections.history.title}
            items={content.history.map((item) => ({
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
            {[content.origin, content.purpose].map((item) => (
              <Card key={item.title} className="h-full">
                <CardHeader>
                  <CardTitle>{item.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm leading-relaxed text-silver">
                  {item.body}
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <SectionHeader {...content.sections.direction} />
          <div className="grid gap-4 md:grid-cols-2">
            {[content.mission, content.vision].map((item, index) => (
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
            ))}
          </div>
        </Container>
      </Section>

      <Section surface="raised">
        <Container>
          <SectionHeader {...content.sections.values} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {content.values.items.map((item, index) => (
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
            {[content.competitivePhilosophy, content.culture].map((item) => (
              <Card key={item.title} className="h-full">
                <CardHeader>
                  <CardTitle>{item.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm leading-relaxed text-silver">
                  {item.body}
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      <Section surface="raised">
        <Container>
          <SectionHeader
            {...content.sections.organization}
            description={content.structure.description}
          />
          <LeadershipHierarchy leaders={leaders} />
        </Container>
      </Section>

      <Section>
        <Container>
          <SectionHeader {...content.sections.differentiators} />
          <ul className="grid gap-3 md:grid-cols-3">
            {content.differentiators.items.map((item, index) => (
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
